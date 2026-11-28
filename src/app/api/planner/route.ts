import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/session";
import { handleError, jsonError } from "@/lib/http";
import { isMonday, dishNames } from "@/lib/planner";
import { loadAssistantConfig } from "@/lib/server/assistant";
import { generateWeekPlan } from "@/lib/server/planner-ai";
import { dateOnly, planJSON } from "@/lib/server/serialize";
import type { WeekPlan } from "@/lib/ai/plan-schema";

export const maxDuration = 60;

/** GET ?week=YYYY-MM-DD → plan de esa semana (o null) + semanas con plan guardado. */
export async function GET(req: Request) {
  try {
    const user = await requireRole();
    const week = new URL(req.url).searchParams.get("week") ?? "";
    if (!isMonday(week)) return jsonError(400, "Semana inválida (debe ser un lunes YYYY-MM-DD).");
    const [plan, weeks] = await Promise.all([
      prisma.mealPlan.findUnique({ where: { userId_weekStart: { userId: user.id, weekStart: dateOnly(week) } } }),
      prisma.mealPlan.findMany({ where: { userId: user.id }, orderBy: { weekStart: "desc" }, take: 12, select: { weekStart: true } }),
    ]);
    return NextResponse.json({
      plan: plan ? planJSON(plan) : null,
      weeks: weeks.map((w) => w.weekStart.toISOString().slice(0, 10)),
    });
  } catch (err) {
    return handleError(err);
  }
}

const BodySchema = z.object({ week_start: z.string().refine(isMonday, "Semana inválida") });

/** POST {week_start} → genera (o reemplaza) el plan de esa semana. */
export async function POST(req: Request) {
  try {
    const user = await requireRole();
    const body = BodySchema.safeParse(await req.json().catch(() => ({})));
    if (!body.success) return jsonError(400, body.error.issues[0].message);

    // Platos de los 2 planes más recientes para no repetirlos.
    const [recent, config] = await Promise.all([
      prisma.mealPlan.findMany({ where: { userId: user.id }, orderBy: { weekStart: "desc" }, take: 2, select: { plan: true } }),
      loadAssistantConfig(),
    ]);
    const avoid = dishNames(recent.map((r) => r.plan as unknown as WeekPlan));
    const plan = await generateWeekPlan(config, user.preferences, avoid);

    const weekStart = dateOnly(body.data.week_start);
    const row = await prisma.mealPlan.upsert({
      where: { userId_weekStart: { userId: user.id, weekStart } },
      create: { userId: user.id, weekStart, plan },
      update: { plan },
    });
    return NextResponse.json({ plan: planJSON(row) }, { status: 201 });
  } catch (err) {
    return handleError(err);
  }
}
