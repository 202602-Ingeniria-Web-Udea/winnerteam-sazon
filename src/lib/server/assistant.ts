import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { DEFAULT_MODEL, DEFAULT_SYSTEM_PROMPT } from "@/lib/ai/prompts";

export interface AssistantConfig {
  system_prompt: string;
  model: string;
  temperature: number;
  max_tokens: number;
  updated_at?: string;
}

export const FALLBACK_CONFIG: AssistantConfig = {
  system_prompt: DEFAULT_SYSTEM_PROMPT,
  model: DEFAULT_MODEL,
  temperature: 0.7,
  max_tokens: 1500,
};

export async function loadAssistantConfig(supabase: SupabaseClient): Promise<AssistantConfig> {
  const { data } = await supabase
    .from("assistant_config")
    .select("system_prompt, model, temperature, max_tokens, updated_at")
    .eq("id", 1)
    .maybeSingle();
  if (!data) return FALLBACK_CONFIG;
  return { ...data, temperature: Number(data.temperature) };
}
