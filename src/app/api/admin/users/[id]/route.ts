import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/session";
import { handleError, jsonError } from "@/lib/http";

// El ADMIN gestiona usuarios: cambia su rol y los activa o desactiva.
// Un usuario desactivado no puede iniciar sesión y su sesión actual deja de valer (getCurrentUser exige enabled).
const BodySchema = z
  .object({ role: z.enum(["ADMIN", "USER"]).optional(), enabled: z.boolean().optional() })
  .refine((b) => b.role !== undefined || b.enabled !== undefined, "Indica el rol o el estado.");

export async function PATCH(req: Request, ctx: RouteContext<"/api/admin/users/[id]">) {
  try {
    const { id } = await ctx.params;
    const admin = await requireRole("ADMIN");
    if (!z.uuid().safeParse(id).success) return jsonError(404, "Usuario no encontrado.");
    const body = BodySchema.safeParse(await req.json().catch(() => ({})));
    if (!body.success) return jsonError(400, "Datos inválidos: rol ADMIN o USER, o estado activo/inactivo.");

    // Evita que la aplicación quede sin administradores o que el admin se bloquee a sí mismo.
    if (id === admin.id && body.data.role !== undefined && body.data.role !== "ADMIN")
      return jsonError(400, "No puedes quitarte tu propio rol de administrador.");
    if (id === admin.id && body.data.enabled === false) return jsonError(400, "No puedes desactivar tu propia cuenta.");

    const { count } = await prisma.user.updateMany({ where: { id }, data: body.data });
    if (!count) return jsonError(404, "Usuario no encontrado.");
    return NextResponse.json({ ok: true, id, ...body.data });
  } catch (err) {
    return handleError(err);
  }
}
