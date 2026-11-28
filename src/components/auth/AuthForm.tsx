"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signIn, signUp, type AuthState } from "@/app/auth/actions";
import { Field } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";

export function AuthForm({ mode, next }: { mode: "login" | "register"; next?: string }) {
  const [state, action, pending] = useActionState<AuthState, FormData>(mode === "login" ? signIn : signUp, undefined);
  const isLogin = mode === "login";
  const isInfo = state?.error?.startsWith("Cuenta creada");

  return (
    <form action={action} className="space-y-4" noValidate>
      <h1 className="font-display text-4xl font-semibold">{isLogin ? "Bienvenido de vuelta" : "Crea tu cuenta"}</h1>
      <p className="pb-2 text-muted">
        {isLogin ? "Ingresa para seguir cocinando." : "Empieza a planear tus comidas en menos de un minuto."}
      </p>
      {!isLogin && (
        <Field label="Nombre" name="full_name" autoComplete="name" required defaultValue={state?.fields?.full_name} />
      )}
      <Field label="Correo" name="email" type="email" autoComplete="email" required defaultValue={state?.fields?.email} />
      <Field
        label="Contraseña"
        name="password"
        type="password"
        autoComplete={isLogin ? "current-password" : "new-password"}
        required
        minLength={isLogin ? undefined : 8}
      />
      {!isLogin && <Field label="Confirmar contraseña" name="confirm" type="password" autoComplete="new-password" required />}
      {next && <input type="hidden" name="next" value={next} />}
      {state?.error && (
        <p role="alert" className={`rounded-xl px-4 py-3 text-sm ${isInfo ? "bg-basil-100 text-basil-700" : "bg-tomato-100 text-tomato-700"}`}>
          {state.error}
        </p>
      )}
      <Button type="submit" disabled={pending} className="w-full py-3">
        {pending ? "Un momento…" : isLogin ? "Ingresar" : "Crear cuenta"}
      </Button>
      <p className="text-center text-sm text-muted">
        {isLogin ? "¿No tienes cuenta? " : "¿Ya tienes cuenta? "}
        <Link href={isLogin ? "/register" : "/login"} className="font-semibold text-basil underline-offset-4 hover:underline">
          {isLogin ? "Regístrate" : "Inicia sesión"}
        </Link>
      </p>
    </form>
  );
}
