"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { clearSessionCookie, setSessionCookie } from "@/lib/session";
import { signSessionToken } from "@/lib/session-token";

export type AuthState = { error?: string; fields?: Record<string, string> } | undefined;

// Mismo mensaje para correo inexistente y contraseña errada: no revelamos qué correos existen.
const INVALID_CREDENTIALS = "Correo o contraseña incorrectos.";

const LoginSchema = z.object({
  email: z.email("Correo inválido").transform((e) => e.toLowerCase().trim()),
  password: z.string().min(1, "Escribe tu contraseña"),
});

const RegisterSchema = z
  .object({
    full_name: z.string().trim().min(2, "Escribe tu nombre").max(80),
    email: z.email("Correo inválido").transform((e) => e.toLowerCase().trim()),
    password: z.string().min(8, "La contraseña debe tener al menos 8 caracteres").max(72),
    confirm: z.string(),
  })
  .refine((d) => d.password === d.confirm, { message: "Las contraseñas no coinciden", path: ["confirm"] });

function safeNext(next: FormDataEntryValue | null) {
  const n = typeof next === "string" ? next : "";
  return n.startsWith("/") && !n.startsWith("//") ? n : "/chat";
}

export async function signIn(_: AuthState, formData: FormData): Promise<AuthState> {
  const raw = Object.fromEntries(formData) as Record<string, string>;
  const parsed = LoginSchema.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.issues[0].message, fields: { email: raw.email } };

  try {
    const user = await prisma.user.findFirst({
      where: { email: parsed.data.email, enabled: true },
      select: { id: true, role: true, password: true },
    });
    if (!user || !(await bcrypt.compare(parsed.data.password, user.password))) {
      return { error: INVALID_CREDENTIALS, fields: { email: raw.email } };
    }
    await setSessionCookie(await signSessionToken({ userId: user.id, role: user.role }));
  } catch (err) {
    console.error("[auth] login", err);
    return { error: "No fue posible iniciar sesión. Intenta de nuevo.", fields: { email: raw.email } };
  }
  redirect(safeNext(formData.get("next")));
}

export async function signUp(_: AuthState, formData: FormData): Promise<AuthState> {
  const raw = Object.fromEntries(formData) as Record<string, string>;
  const parsed = RegisterSchema.safeParse(raw);
  const fields = { email: raw.email, full_name: raw.full_name };
  if (!parsed.success) return { error: parsed.error.issues[0].message, fields };

  try {
    const exists = await prisma.user.findUnique({ where: { email: parsed.data.email }, select: { id: true } });
    if (exists) return { error: "Ya existe una cuenta con ese correo.", fields };
    const user = await prisma.user.create({
      data: {
        name: parsed.data.full_name,
        email: parsed.data.email,
        password: await bcrypt.hash(parsed.data.password, 10),
      },
      select: { id: true, role: true },
    });
    await setSessionCookie(await signSessionToken({ userId: user.id, role: user.role }));
  } catch (err) {
    console.error("[auth] register", err);
    return { error: "No pudimos crear la cuenta. Intenta de nuevo.", fields };
  }
  redirect("/planner?welcome=1");
}

export async function signOut() {
  await clearSessionCookie();
  redirect("/");
}
