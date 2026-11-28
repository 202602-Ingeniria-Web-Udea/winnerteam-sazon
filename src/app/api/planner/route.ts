import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRole } from "@/lib/auth";
import { handleError, jsonError } from "@/lib/http";
import { isMonday, dishNames } from "@/lib/planner";
import { loadAssistantConfig } from "@/lib/server/assistant";
import { generateWeekPlan } from "@/lib/server/planner-ai";
import type { WeekPlan } from "@/lib/ai/plan-schema";

export const maxDuration = 60;

/** GET ?week=YYYY-MM-DD → plan de esa semana (o null) + semanas con plan guardado. */
export async function GET(req: Request) {
  try {
    const { supabase } = await requireRole();
    const week = new URL(req.url).searchParams.get("week") ?? "";
    if (!isMonday(week)) return jsonError(400, "Semana inválida (debe ser un lunes YYYY-MM-DD).");
    const [{ data: plan }, { data: weeks }] = await Promise.all([
      supabase.from("meal_plans").select("id, week_start, plan, updated_at").eq("week_start", week).maybeSingle(),
      supabase.from("meal_plans").select("week_start").order("week_start", { ascending: false }).limit(12),
    ]);
    return NextResponse.json({ plan, weeks: (weeks ?? []).map((w) => w.week_start) });
  } catch (err) {
    return handleError(err);
  }
}

const BodySchema = z.object({ week_start: z.string().refine(isMonday, "Semana inválida") });

/** POST {week_start} → genera (o reemplaza) el plan de esa semana. */
export async function POST(req: Request) {
  try {
    const { supabase, user, profile } = await requireRole();
    const body = BodySchema.safeParse(await req.json().catch(() => ({})));
    if (!body.success) return jsonError(400, body.error.issues[0].message);

    const [{ data: recent }, config] = await Promise.all([
      supabase.from("meal_plans").select("plan").order("week_start", { ascending: false }).limit(2),
      loadAssistantConfig(supabase),
    ]);
    const avoid = dishNames((recent ?? []).map((r) => r.plan as WeekPlan));
    const plan = await generateWeekPlan(config, profile.preferences, avoid);

    const { data, error } = await supabase
      .from("meal_plans")
      .upsert(
        { user_id: user.id, week_start: body.data.week_start, plan, updated_at: new Date().toISOString() },
        { onConflict: "user_id,week_start" },
      )
      .select("id, week_start, plan, updated_at")
      .single();
    if (error) throw error;
    return NextResponse.json({ plan: data }, { status: 201 });
  } catch (err) {
    return handleError(err);
  }
}
