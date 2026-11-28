import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/session";
import { handleError, jsonError } from "@/lib/http";

const BodySchema = z.object({ role: z.enum(["ADMIN", "USER"]) });

export async function PATCH(req: Request, ctx: RouteContext<"/api/admin/users/[id]">) {
  try {
    const { id } = await ctx.params;
    const admin = await requireRole("ADMIN");
    if (!z.uuid().safeParse(id).success) return jsonError(404, "Usuario no encontrado.");
    const body = BodySchema.safeParse(await req.json().catch(() => ({})));
    if (!body.success) return jsonError(400, "Rol inválido (ADMIN o USER).");
    // Evita que la aplicación quede sin administradores.
    if (id === admin.id && body.data.role !== "ADMIN")
      return jsonError(400, "No puedes quitarte tu propio rol de administrador.");

    const { count } = await prisma.user.updateMany({ where: { id }, data: { role: body.data.role } });
    if (!count) return jsonError(404, "Usuario no encontrado.");
    return NextResponse.json({ ok: true, id, role: body.data.role });
  } catch (err) {
    return handleError(err);
  }
}
