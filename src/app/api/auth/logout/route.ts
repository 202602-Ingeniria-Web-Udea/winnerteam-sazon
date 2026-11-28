import { NextResponse, type NextRequest } from "next/server";
import { clearSessionCookie } from "@/lib/session";

// GET: usado por requirePageUser cuando la cookie es válida pero el usuario ya no existe
// o fue deshabilitado. Borra la cookie y lleva al login (evita un bucle con proxy.ts).
export async function GET(request: NextRequest) {
  await clearSessionCookie();
  return NextResponse.redirect(new URL("/login", request.url));
}
