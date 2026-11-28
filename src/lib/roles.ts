import { HttpError } from "@/lib/http";
import type { Role } from "@/lib/types";

/** Lanza 401 si no hay usuario y 403 si el rol no alcanza. ADMIN incluye los permisos de USER. */
export function assertRole(profile: { role: Role } | null | undefined, required: Role) {
  if (!profile) throw new HttpError(401, "Debes iniciar sesión.");
  if (required === "ADMIN" && profile.role !== "ADMIN")
    throw new HttpError(403, "No tienes permisos de administrador.");
}
