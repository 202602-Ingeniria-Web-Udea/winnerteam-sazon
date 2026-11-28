import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/session";
import { handleError, jsonError } from "@/lib/http";
import { conversationJSON, messageJSON } from "@/lib/server/serialize";

const NOT_FOUND = "Conversación no encontrada.";

// Toda consulta filtra por userId: un usuario solo puede ver o modificar SUS conversaciones.
// Si la conversación no existe o es de otro usuario, respondemos 404 (no revelamos que existe).

export async function GET(_: Request, ctx: RouteContext<"/api/conversations/[id]">) {
  try {
    const { id } = await ctx.params;
    const user = await requireRole();
    if (!z.uuid().safeParse(id).success) return jsonError(404, NOT_FOUND);
    const conversation = await prisma.conversation.findFirst({
      where: { id, userId: user.id },
      include: { messages: { orderBy: { createdAt: "asc" } } },
    });
    if (!conversation) return jsonError(404, NOT_FOUND);
    return NextResponse.json({ conversation: conversationJSON(conversation), messages: conversation.messages.map(messageJSON) });
  } catch (err) {
    return handleError(err);
  }
}

const PatchSchema = z.object({ title: z.string().trim().min(1, "El título no puede estar vacío").max(120) });

export async function PATCH(req: Request, ctx: RouteContext<"/api/conversations/[id]">) {
  try {
    const { id } = await ctx.params;
    const user = await requireRole();
    if (!z.uuid().safeParse(id).success) return jsonError(404, NOT_FOUND);
    const body = PatchSchema.safeParse(await req.json().catch(() => ({})));
    if (!body.success) return jsonError(400, body.error.issues[0].message);
    const { count } = await prisma.conversation.updateMany({ where: { id, userId: user.id }, data: { title: body.data.title } });
    if (!count) return jsonError(404, NOT_FOUND);
    const row = await prisma.conversation.findUniqueOrThrow({ where: { id } });
    return NextResponse.json({ conversation: conversationJSON(row) });
  } catch (err) {
    return handleError(err);
  }
}

export async function DELETE(_: Request, ctx: RouteContext<"/api/conversations/[id]">) {
  try {
    const { id } = await ctx.params;
    const user = await requireRole();
    if (!z.uuid().safeParse(id).success) return jsonError(404, NOT_FOUND);
    // Los mensajes se eliminan en cascada (onDelete: Cascade).
    const { count } = await prisma.conversation.deleteMany({ where: { id, userId: user.id } });
    if (!count) return jsonError(404, NOT_FOUND);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleError(err);
  }
}
