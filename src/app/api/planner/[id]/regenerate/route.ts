import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/session";
import { handleError, jsonError } from "@/lib/http";
import { dishNames } from "@/lib/planner";
import { loadAssistantConfig } from "@/lib/server/assistant";
import { regenerateMeal } from "@/lib/server/planner-ai";
import { planJSON } from "@/lib/server/serialize";
import { MEALS, type WeekPlan } from "@/lib/ai/plan-schema";

export const maxDuration = 60;

const BodySchema = z.object({ day: z.number().int().min(0).max(6), meal: z.enum(MEALS) });

export async function POST(req: Request, ctx: RouteContext<"/api/planner/[id]/regenerate">) {
  try {
    const { id } = await ctx.params;
    const user = await requireRole();
    if (!z.uuid().safeParse(id).success) return jsonError(404, "Plan no encontrado.");
    const body = BodySchema.safeParse(await req.json().catch(() => ({})));
    if (!body.success) return jsonError(400, "Datos inválidos.");

    const row = await prisma.mealPlan.findFirst({ where: { id, userId: user.id } });
    if (!row) return jsonError(404, "Plan no encontrado.");

    const plan = row.plan as unknown as WeekPlan;
    const config = await loadAssistantConfig();
    const meal = await regenerateMeal(config, user.preferences, body.data.day, body.data.meal, dishNames([plan]));
    plan.days[body.data.day][body.data.meal] = meal;

    const updated = await prisma.mealPlan.update({ where: { id }, data: { plan } });
    return NextResponse.json({ plan: planJSON(updated) });
  } catch (err) {
    return handleError(err);
  }
}
