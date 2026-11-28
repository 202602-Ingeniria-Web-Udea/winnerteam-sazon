import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRole } from "@/lib/auth";
import { handleError, jsonError } from "@/lib/http";
import { loadAssistantConfig, FALLBACK_CONFIG } from "@/lib/server/assistant";
import { AVAILABLE_MODELS } from "@/lib/ai/prompts";

export async function GET() {
  try {
    const { supabase } = await requireRole("ADMIN");
    const config = await loadAssistantConfig(supabase);
    return NextResponse.json({ config, defaults: FALLBACK_CONFIG, models: AVAILABLE_MODELS });
  } catch (err) {
    return handleError(err);
  }
}

const BodySchema = z.object({
  system_prompt: z.string().trim().min(50, "El System Prompt debe tener al menos 50 caracteres.").max(8000),
  model: z.enum(AVAILABLE_MODELS),
  temperature: z.number().min(0).max(1.5),
  max_tokens: z.number().int().min(100).max(8000),
});

export async function PUT(req: Request) {
  try {
    const { supabase, user } = await requireRole("ADMIN");
    const body = BodySchema.safeParse(await req.json().catch(() => ({})));
    if (!body.success) return jsonError(400, body.error.issues[0].message);
    // RLS (config_update_admin) vuelve a validar que quien escribe sea ADMIN.
    const { data, error } = await supabase
      .from("assistant_config")
      .update({ ...body.data, updated_by: user.id, updated_at: new Date().toISOString() })
      .eq("id", 1)
      .select("system_prompt, model, temperature, max_tokens, updated_at")
      .single();
    if (error) throw error;
    return NextResponse.json({ config: { ...data, temperature: Number(data.temperature) } });
  } catch (err) {
    return handleError(err);
  }
}
