// Sesión del usuario en el servidor: lectura de la cookie, carga del usuario y
// guardas de autorización para páginas (redirigen) y para la API (lanzan 401/403).
import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { assertRole } from "@/lib/roles";
import { HttpError } from "@/lib/http";
import type { CurrentUser, Preferences, Role } from "@/lib/types";
import { SESSION_COOKIE, SESSION_MAX_AGE, verifySessionToken } from "@/lib/session-token";

/**
 * Usuario de la sesión actual o null. El rol se lee de la base de datos y no del
 * token, así un cambio de rol aplica de inmediato.
 */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const session = await verifySessionToken(token);
  if (!session) return null;
  const user = await prisma.user.findFirst({
    where: { id: session.userId, enabled: true },
    select: { id: true, name: true, email: true, role: true, preferences: true },
  });
  if (!user) return null;
  return { ...user, preferences: (user.preferences ?? {}) as Preferences };
}

/** Para páginas protegidas: exige sesión (y rol) o redirige. */
export async function requirePageUser(required: Role = "USER"): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) {
    // Cookie válida pero usuario inexistente/deshabilitado: limpiarla evita un bucle con proxy.ts.
    const hasCookie = (await cookies()).has(SESSION_COOKIE);
    redirect(hasCookie ? "/api/auth/logout" : "/login");
  }
  if (required === "ADMIN" && user.role !== "ADMIN") redirect("/chat");
  return user;
}

/** Para route handlers: devuelve el usuario o lanza HttpError 401/403. */
export async function requireRole(required: Role = "USER"): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) throw new HttpError(401, "Debes iniciar sesión.");
  assertRole(user, required);
  return user;
}

/** Guarda el token de sesión en una cookie httpOnly (inaccesible desde JavaScript). */
export async function setSessionCookie(token: string) {
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
}

export async function clearSessionCookie() {
  (await cookies()).delete(SESSION_COOKIE);
}
