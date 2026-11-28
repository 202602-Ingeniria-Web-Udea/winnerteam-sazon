import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRole } from "@/lib/auth";
import { handleError, jsonError } from "@/lib/http";

export async function GET() {
  try {
    const { supabase } = await requireRole();
    const { data, error } = await supabase
      .from("conversations")
      .select("id, title, created_at, updated_at")
      .order("updated_at", { ascending: false });
    if (error) throw error;
    return NextResponse.json({ conversations: data });
  } catch (err) {
    return handleError(err);
  }
}

const CreateSchema = z.object({ title: z.string().trim().min(1).max(120).optional() });

export async function POST(req: Request) {
  try {
    const { supabase, user } = await requireRole();
    const body = CreateSchema.safeParse(await req.json().catch(() => ({})));
    if (!body.success) return jsonError(400, "Datos inválidos.");
    const { data, error } = await supabase
      .from("conversations")
      .insert({ user_id: user.id, ...(body.data.title ? { title: body.data.title } : {}) })
      .select("id, title, created_at, updated_at")
      .single();
    if (error) throw error;
    return NextResponse.json({ conversation: data }, { status: 201 });
  } catch (err) {
    return handleError(err);
  }
}
