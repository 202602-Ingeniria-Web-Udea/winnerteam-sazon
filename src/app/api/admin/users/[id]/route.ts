import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRole } from "@/lib/auth";
import { handleError, jsonError } from "@/lib/http";

const BodySchema = z.object({ role: z.enum(["ADMIN", "USER"]) });

export async function PATCH(req: Request, ctx: RouteContext<"/api/admin/users/[id]">) {
  try {
    const { id } = await ctx.params;
    const { supabase, user } = await requireRole("ADMIN");
    if (!z.uuid().safeParse(id).success) return jsonError(404, "Usuario no encontrado.");
    const body = BodySchema.safeParse(await req.json().catch(() => ({})));
    if (!body.success) return jsonError(400, "Rol inválido (ADMIN o USER).");
    if (id === user.id && body.data.role !== "ADMIN")
      return jsonError(400, "No puedes quitarte tu propio rol de administrador.");

    const { error } = await supabase.rpc("admin_set_role", { target: id, new_role: body.data.role });
    if (error) {
      if (error.message.includes("not_found")) return jsonError(404, "Usuario no encontrado.");
      if (error.message.includes("cannot_demote_self")) return jsonError(400, "No puedes quitarte tu propio rol de administrador.");
      if (error.message.includes("forbidden")) return jsonError(403, "No tienes permisos de administrador.");
      throw error;
    }
    return NextResponse.json({ ok: true, id, role: body.data.role });
  } catch (err) {
    return handleError(err);
  }
}
