import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/session";
import { handleError, jsonError } from "@/lib/http";
import { conversationJSON } from "@/lib/server/serialize";

export async function GET() {
  try {
    const user = await requireRole();
    const rows = await prisma.conversation.findMany({ where: { userId: user.id }, orderBy: { updatedAt: "desc" } });
    return NextResponse.json({ conversations: rows.map(conversationJSON) });
  } catch (err) {
    return handleError(err);
  }
}

const CreateSchema = z.object({ title: z.string().trim().min(1).max(120).optional() });

export async function POST(req: Request) {
  try {
    const user = await requireRole();
    const body = CreateSchema.safeParse(await req.json().catch(() => ({})));
    if (!body.success) return jsonError(400, "Datos inválidos.");
    const row = await prisma.conversation.create({
      data: { userId: user.id, ...(body.data.title ? { title: body.data.title } : {}) },
    });
    return NextResponse.json({ conversation: conversationJSON(row) }, { status: 201 });
  } catch (err) {
    return handleError(err);
  }
}
