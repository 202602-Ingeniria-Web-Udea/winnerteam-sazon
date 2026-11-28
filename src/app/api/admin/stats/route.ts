import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { handleError } from "@/lib/http";
import { getProvider } from "@/lib/ai/provider";
import { loadAssistantConfig } from "@/lib/server/assistant";

export async function GET() {
  try {
    const { supabase } = await requireRole("ADMIN");
    const [{ data, error }, config] = await Promise.all([supabase.rpc("admin_stats"), loadAssistantConfig(supabase)]);
    if (error) throw error;
    return NextResponse.json({ stats: data, provider: getProvider().name, model: config.model });
  } catch (err) {
    return handleError(err);
  }
}
