import "server-only";
import { createClient } from "@/lib/supabase/server";
import { assertRole } from "@/lib/roles";
import { HttpError } from "@/lib/http";
import type { Profile, Role } from "@/lib/types";

/** Devuelve el perfil del usuario autenticado o null. */
export async function getCurrentProfile(): Promise<Profile | null> {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return null;
  const { data } = await supabase
    .from("profiles")
    .select("id, email, full_name, role, preferences")
    .eq("id", auth.user.id)
    .single();
  return (data as Profile) ?? null;
}

/** Valida sesión (y rol) en el servidor. Usar al inicio de cada Route Handler. */
export async function requireRole(required: Role = "USER") {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) throw new HttpError(401, "Debes iniciar sesión.");
  const { data: profile } = await supabase
    .from("profiles")
    .select("id, email, full_name, role, preferences")
    .eq("id", auth.user.id)
    .single();
  assertRole(profile as Profile | null, required);
  return { supabase, user: auth.user, profile: profile as Profile };
}
