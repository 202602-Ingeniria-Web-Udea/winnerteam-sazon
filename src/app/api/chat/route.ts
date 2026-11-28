import { z } from "zod";
import { requireRole } from "@/lib/auth";
import { handleError, jsonError } from "@/lib/http";
import { getProvider } from "@/lib/ai/provider";
import { buildContext, buildSystemPrompt } from "@/lib/ai/prompts";
import { mapProviderError } from "@/lib/ai/errors";
import { loadAssistantConfig } from "@/lib/server/assistant";
import { titleFromMessage } from "@/lib/title";
import type { ChatMsg } from "@/lib/types";

export const maxDuration = 60;

/** Marcador que separa el texto de un error ocurrido a mitad del stream. */
const STREAM_ERROR = "\u0000ERROR:";

const BodySchema = z.object({
  conversationId: z.uuid(),
  message: z.string().trim().min(1, "Escribe una pregunta.").max(4000, "El mensaje es demasiado largo (máx. 4000 caracteres)."),
  /** true cuando se reintenta: el mensaje del usuario ya está guardado. */
  retry: z.boolean().optional(),
});

export async function POST(req: Request) {
  try {
    const { supabase, profile } = await requireRole();
    const parsed = BodySchema.safeParse(await req.json().catch(() => ({})));
    if (!parsed.success) return jsonError(400, parsed.error.issues[0].message);
    const { conversationId, message, retry } = parsed.data;

    // RLS garantiza que solo se ve la conversación propia; si no existe o es ajena → 404.
    const { data: conversation } = await supabase
      .from("conversations")
      .select("id, title")
      .eq("id", conversationId)
      .maybeSingle();
    if (!conversation) return jsonError(404, "Conversación no encontrada.");

    const { count } = await supabase
      .from("messages")
      .select("id", { count: "exact", head: true })
      .eq("conversation_id", conversationId);

    let alreadySaved = false;
    if (retry) {
      const { data: last } = await supabase
        .from("messages")
        .select("role, content")
        .eq("conversation_id", conversationId)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      alreadySaved = last?.role === "user" && last.content === message;
    }
    if (!alreadySaved) {
      const { error } = await supabase
        .from("messages")
        .insert({ conversation_id: conversationId, role: "user", content: message });
      if (error) throw error;
    }

    const isFirst = (count ?? 0) === 0;
    await supabase
      .from("conversations")
      .update({
        updated_at: new Date().toISOString(),
        ...(isFirst && conversation.title === "Nueva conversación" ? { title: titleFromMessage(message) } : {}),
      })
      .eq("id", conversationId);

    const [{ data: history }, config] = await Promise.all([
      supabase
        .from("messages")
        .select("role, content")
        .eq("conversation_id", conversationId)
        .order("created_at", { ascending: false })
        .limit(20),
      loadAssistantConfig(supabase),
    ]);

    const provider = getProvider();
    const iterator = provider
      .streamChat({
        system: buildSystemPrompt(config.system_prompt, profile.preferences),
        messages: buildContext(((history ?? []) as ChatMsg[]).reverse()),
        model: config.model,
        temperature: config.temperature,
        maxTokens: config.max_tokens,
      })
      [Symbol.asyncIterator]();

    // Leemos el primer fragmento antes de responder: si el proveedor falla de entrada,
    // devolvemos un error HTTP claro (el mensaje del usuario ya quedó guardado).
    const first = await iterator.next();

    const encoder = new TextEncoder();
    const stream = new ReadableStream<Uint8Array>({
      async start(controller) {
        let full = first.done ? "" : first.value;
        if (full) controller.enqueue(encoder.encode(full));
        try {
          if (!first.done) {
            for (let r = await iterator.next(); !r.done; r = await iterator.next()) {
              full += r.value;
              controller.enqueue(encoder.encode(r.value));
            }
          }
          if (!full.trim()) throw mapProviderError({ status: 502 });
        } catch (err) {
          const e = mapProviderError(err);
          console.error("[chat] stream error", e.code, e.cause);
          controller.enqueue(encoder.encode(`${STREAM_ERROR}${JSON.stringify({ error: e.message, code: e.code })}`));
        } finally {
          if (full.trim()) {
            await supabase.from("messages").insert({ conversation_id: conversationId, role: "assistant", content: full });
            await supabase.from("conversations").update({ updated_at: new Date().toISOString() }).eq("id", conversationId);
          }
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store",
        "X-AI-Provider": provider.name,
      },
    });
  } catch (err) {
    return handleError(err);
  }
}
