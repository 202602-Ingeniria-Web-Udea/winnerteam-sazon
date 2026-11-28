import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/session";
import { handleError, jsonError } from "@/lib/http";
import { PreferencesSchema } from "@/lib/preferences-schema";

export async function GET() {
  try {
    const user = await requireRole();
    return NextResponse.json({ profile: user });
  } catch (err) {
    return handleError(err);
  }
}

const BodySchema = z.object({
  full_name: z.string().trim().min(2).max(80).optional(),
  preferences: PreferencesSchema,
});

export async function PUT(req: Request) {
  try {
    const user = await requireRole();
    const body = BodySchema.safeParse(await req.json().catch(() => ({})));
    if (!body.success) return jsonError(400, "Preferencias inválidas: " + body.error.issues[0].message);
    // Solo se pueden editar nombre y preferencias; el rol nunca se toma del cliente.
    const updated = await prisma.user.update({
      where: { id: user.id },
      data: { preferences: body.data.preferences, ...(body.data.full_name ? { name: body.data.full_name } : {}) },
      select: { id: true, name: true, email: true, role: true, preferences: true },
    });
    return NextResponse.json({ profile: updated });
  } catch (err) {
    return handleError(err);
  }
}
