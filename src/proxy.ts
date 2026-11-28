import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/session-token";

const PROTECTED = ["/chat", "/planner", "/admin"];
const AUTH_PAGES = ["/login", "/register"];

/**
 * Comprobación optimista de sesión antes de renderizar (Next 16: "proxy", antes "middleware").
 * Solo valida el JWT para redirigir rápido; la autorización real (usuario habilitado, rol
 * leído de la base de datos) se hace en cada página y endpoint con requirePageUser/requireRole.
 */
export async function proxy(request: NextRequest) {
  const session = await verifySessionToken(request.cookies.get(SESSION_COOKIE)?.value);
  const path = request.nextUrl.pathname;

  if (!session && PROTECTED.some((p) => path.startsWith(p))) {
    const url = new URL("/login", request.url);
    url.searchParams.set("next", path);
    return NextResponse.redirect(url);
  }
  if (session && AUTH_PAGES.some((p) => path.startsWith(p))) return NextResponse.redirect(new URL("/chat", request.url));
  if (session && path.startsWith("/admin") && session.role !== "ADMIN") return NextResponse.redirect(new URL("/chat", request.url));
  return NextResponse.next();
}

export const config = {
  matcher: ["/chat/:path*", "/planner/:path*", "/admin/:path*", "/login", "/register"],
};
