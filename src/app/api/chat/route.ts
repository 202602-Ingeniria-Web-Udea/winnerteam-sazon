import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/session";
import { handleError, jsonError } from "@/lib/http";
import { getProvider } from "@/lib/ai/provider";
import { buildContext, buildSystemPrompt, CONTEXT_LIMIT, SCOPE_REMINDER } from "@/lib/ai/prompts";
import { mapProviderError } from "@/lib/ai/errors";
import { withModelFallback } from "@/lib/ai/fallback";
import { loadAssistantConfig } from "@/lib/server/assistant";
import { titleFromMessage } from "@/lib/title";

export const maxDuration = 60;

/** Marcador que separa el texto de un error ocurrido a mitad del stream. */
const STREAM_ERROR = "\u0000ERROR:";

const BodySchema = z.object({
  conversationId: z.uuid(),
  message: z.string().trim().min(1, "Escribe una pregunta.").max(4000, "El mensaje es demasiado largo (máx. 4000 caracteres)."),
  /** true cuando se reintenta: el mensaje del usuario puede estar ya guardado. */
  retry: z.boolean().optional(),
});

export async function POST(req: Request) {
  try {
    const user = await requireRole();
    const parsed = BodySchema.safeParse(await req.json().catch(() => ({})));
    if (!parsed.success) return jsonError(400, parsed.error.issues[0].message);
    const { conversationId, message, retry } = parsed.data;

    // Solo conversaciones propias: si no existe o es de otro usuario → 404.
    const conversation = await prisma.conversation.findFirst({
      where: { id: conversationId, userId: user.id },
      select: { id: true, title: true, _count: { select: { messages: true } } },
    });
    if (!conversation) return jsonError(404, "Conversación no encontrada.");

    // En un reintento no duplicamos el mensaje si ya quedó guardado como último mensaje.
    let alreadySaved = false;
    if (retry) {
      const last = await prisma.message.findFirst({ where: { conversationId }, orderBy: { createdAt: "desc" } });
      alreadySaved = last?.role === "user" && last.content === message;
    }
    if (!alreadySaved) await prisma.message.create({ data: { conversationId, role: "user", content: message } });

    const isFirst = conversation._count.messages === 0;
    await prisma.conversation.update({
      where: { id: conversationId },
      data: {
        updatedAt: new Date(),
        ...(isFirst && conversation.title === "Nueva conversación" ? { title: titleFromMessage(message) } : {}),
      },
    });

    const [history, config] = await Promise.all([
      prisma.message.findMany({
        where: { conversationId },
        orderBy: { createdAt: "desc" },
        take: CONTEXT_LIMIT,
        select: { role: true, content: true },
      }),
      loadAssistantConfig(),
    ]);

    const provider = getProvider();
    const system = buildSystemPrompt(config.system_prompt, user.preferences);
    const messages = buildContext(history.reverse());

    // Leemos el primer fragmento antes de responder: si el proveedor falla de entrada,
    // devolvemos un error HTTP claro (el mensaje del usuario ya quedó guardado).
    // Si el modelo configurado no tiene cuota (429), se usa otro modelo de respaldo.
    const { iterator, first, model } = await withModelFallback(config.model, async (model) => {
      const it = provider
        .streamChat({ system, messages, model, temperature: config.temperature, maxTokens: config.max_tokens, reminder: SCOPE_REMINDER })
        [Symbol.asyncIterator]();
      return { iterator: it, first: await it.next(), model };
    });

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
            await prisma.$transaction([
              prisma.message.create({ data: { conversationId, role: "assistant", content: full } }),
              prisma.conversation.update({ where: { id: conversationId }, data: { updatedAt: new Date() } }),
            ]);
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
        "X-AI-Model": model,
      },
    });
  } catch (err) {
    return handleError(err);
  }
}
