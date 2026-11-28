import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRole } from "@/lib/auth";
import { handleError, jsonError } from "@/lib/http";
import { dishNames } from "@/lib/planner";
import { loadAssistantConfig } from "@/lib/server/assistant";
import { regenerateMeal } from "@/lib/server/planner-ai";
import { MEALS, type WeekPlan } from "@/lib/ai/plan-schema";

export const maxDuration = 60;

const BodySchema = z.object({ day: z.number().int().min(0).max(6), meal: z.enum(MEALS) });

export async function POST(req: Request, ctx: RouteContext<"/api/planner/[id]/regenerate">) {
  try {
    const { id } = await ctx.params;
    if (!z.uuid().safeParse(id).success) return jsonError(404, "Plan no encontrado.");
    const { supabase, profile } = await requireRole();
    const body = BodySchema.safeParse(await req.json().catch(() => ({})));
    if (!body.success) return jsonError(400, "Datos inválidos.");

    const { data: row } = await supabase.from("meal_plans").select("id, plan").eq("id", id).maybeSingle();
    if (!row) return jsonError(404, "Plan no encontrado.");

    const plan = row.plan as WeekPlan;
    const config = await loadAssistantConfig(supabase);
    const meal = await regenerateMeal(config, profile.preferences, body.data.day, body.data.meal, dishNames([plan]));
    plan.days[body.data.day][body.data.meal] = meal;

    const { data, error } = await supabase
      .from("meal_plans")
      .update({ plan, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select("id, week_start, plan, updated_at")
      .single();
    if (error) throw error;
    return NextResponse.json({ plan: data });
  } catch (err) {
    return handleError(err);
  }
}
