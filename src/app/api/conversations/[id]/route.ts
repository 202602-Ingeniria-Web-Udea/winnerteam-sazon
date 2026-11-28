import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRole } from "@/lib/auth";
import { handleError, jsonError } from "@/lib/http";

const IdSchema = z.uuid();

export async function GET(_: Request, ctx: RouteContext<"/api/conversations/[id]">) {
  try {
    const { id } = await ctx.params;
    if (!IdSchema.safeParse(id).success) return jsonError(404, "Conversación no encontrada.");
    const { supabase } = await requireRole();
    const { data: conversation } = await supabase
      .from("conversations")
      .select("id, title, created_at, updated_at")
      .eq("id", id)
      .maybeSingle();
    if (!conversation) return jsonError(404, "Conversación no encontrada.");
    const { data: messages, error } = await supabase
      .from("messages")
      .select("id, role, content, created_at")
      .eq("conversation_id", id)
      .order("created_at", { ascending: true });
    if (error) throw error;
    return NextResponse.json({ conversation, messages });
  } catch (err) {
    return handleError(err);
  }
}

const PatchSchema = z.object({ title: z.string().trim().min(1, "El título no puede estar vacío").max(120) });

export async function PATCH(req: Request, ctx: RouteContext<"/api/conversations/[id]">) {
  try {
    const { id } = await ctx.params;
    if (!IdSchema.safeParse(id).success) return jsonError(404, "Conversación no encontrada.");
    const { supabase } = await requireRole();
    const body = PatchSchema.safeParse(await req.json().catch(() => ({})));
    if (!body.success) return jsonError(400, body.error.issues[0].message);
    const { data, error } = await supabase
      .from("conversations")
      .update({ title: body.data.title })
      .eq("id", id)
      .select("id, title, created_at, updated_at")
      .maybeSingle();
    if (error) throw error;
    if (!data) return jsonError(404, "Conversación no encontrada.");
    return NextResponse.json({ conversation: data });
  } catch (err) {
    return handleError(err);
  }
}

export async function DELETE(_: Request, ctx: RouteContext<"/api/conversations/[id]">) {
  try {
    const { id } = await ctx.params;
    if (!IdSchema.safeParse(id).success) return jsonError(404, "Conversación no encontrada.");
    const { supabase } = await requireRole();
    const { data, error } = await supabase.from("conversations").delete().eq("id", id).select("id");
    if (error) throw error;
    if (!data?.length) return jsonError(404, "Conversación no encontrada.");
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleError(err);
  }
}
