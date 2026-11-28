import "server-only";
import { prisma } from "@/lib/prisma";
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

export async function loadAssistantConfig(): Promise<AssistantConfig> {
  const row = await prisma.assistantConfig.findUnique({ where: { id: 1 } });
  if (!row) return FALLBACK_CONFIG;
  return {
    system_prompt: row.systemPrompt,
    model: row.model,
    temperature: row.temperature,
    max_tokens: row.maxTokens,
    updated_at: row.updatedAt.toISOString(),
  };
}
