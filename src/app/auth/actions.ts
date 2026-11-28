"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

export type AuthState = { error?: string; fields?: Record<string, string> } | undefined;

const LoginSchema = z.object({
  email: z.email("Correo inválido"),
  password: z.string().min(1, "Escribe tu contraseña"),
});

const RegisterSchema = z
  .object({
    full_name: z.string().trim().min(2, "Escribe tu nombre"),
    email: z.email("Correo inválido"),
    password: z.string().min(8, "La contraseña debe tener al menos 8 caracteres"),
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

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) {
    const msg = /confirm/i.test(error.message)
      ? "Debes confirmar tu correo antes de ingresar."
      : "Correo o contraseña incorrectos.";
    return { error: msg, fields: { email: raw.email } };
  }
  redirect(safeNext(formData.get("next")));
}

export async function signUp(_: AuthState, formData: FormData): Promise<AuthState> {
  const raw = Object.fromEntries(formData) as Record<string, string>;
  const parsed = RegisterSchema.safeParse(raw);
  const fields = { email: raw.email, full_name: raw.full_name };
  if (!parsed.success) return { error: parsed.error.issues[0].message, fields };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: { data: { full_name: parsed.data.full_name } },
  });
  if (error) {
    const msg = /registered|exists/i.test(error.message)
      ? "Ya existe una cuenta con ese correo."
      : /rate/i.test(error.message)
        ? "Demasiados intentos. Espera un momento e intenta de nuevo."
        : "No pudimos crear la cuenta. Intenta de nuevo.";
    return { error: msg, fields };
  }
  if (!data.session) {
    return { error: "Cuenta creada. Revisa tu correo para confirmarla y luego inicia sesión.", fields };
  }
  redirect("/planner?welcome=1");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
