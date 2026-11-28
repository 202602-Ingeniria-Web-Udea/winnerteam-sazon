import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/session";
import { handleError, jsonError } from "@/lib/http";
import { loadAssistantConfig, FALLBACK_CONFIG } from "@/lib/server/assistant";
import { AVAILABLE_MODELS } from "@/lib/ai/prompts";

export async function GET() {
  try {
    await requireRole("ADMIN");
    const config = await loadAssistantConfig();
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
    const admin = await requireRole("ADMIN");
    const body = BodySchema.safeParse(await req.json().catch(() => ({})));
    if (!body.success) return jsonError(400, body.error.issues[0].message);
    const data = {
      systemPrompt: body.data.system_prompt,
      model: body.data.model,
      temperature: body.data.temperature,
      maxTokens: body.data.max_tokens,
      updatedById: admin.id,
    };
    const row = await prisma.assistantConfig.upsert({ where: { id: 1 }, create: { id: 1, ...data }, update: data });
    return NextResponse.json({
      config: {
        system_prompt: row.systemPrompt,
        model: row.model,
        temperature: row.temperature,
        max_tokens: row.maxTokens,
        updated_at: row.updatedAt.toISOString(),
      },
    });
  } catch (err) {
    return handleError(err);
  }
}
