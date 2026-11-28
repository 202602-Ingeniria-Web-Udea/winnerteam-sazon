import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { handleError } from "@/lib/http";

export async function GET() {
  try {
    const { supabase } = await requireRole("ADMIN");
    const { data, error } = await supabase.rpc("admin_users");
    if (error) throw error;
    return NextResponse.json({ users: data });
  } catch (err) {
    return handleError(err);
  }
}
