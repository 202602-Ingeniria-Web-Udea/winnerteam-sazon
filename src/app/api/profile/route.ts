import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRole } from "@/lib/auth";
import { handleError, jsonError } from "@/lib/http";
import { PreferencesSchema } from "@/lib/preferences-schema";

export async function GET() {
  try {
    const { profile } = await requireRole();
    return NextResponse.json({ profile });
  } catch (err) {
    return handleError(err);
  }
}

const BodySchema = z.object({
  full_name: z.string().trim().min(2).max(80).optional(),
  preferences: PreferencesSchema,
});

export async function PUT(req: Request) {
  try {
    const { supabase, user } = await requireRole();
    const body = BodySchema.safeParse(await req.json().catch(() => ({})));
    if (!body.success) return jsonError(400, "Preferencias inválidas: " + body.error.issues[0].message);
    const { data, error } = await supabase
      .from("profiles")
      .update(body.data)
      .eq("id", user.id)
      .select("id, email, full_name, role, preferences")
      .single();
    if (error) throw error;
    return NextResponse.json({ profile: data });
  } catch (err) {
    return handleError(err);
  }
}
