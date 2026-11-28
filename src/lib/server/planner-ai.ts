import "server-only";
import { getProvider } from "@/lib/ai/provider";
import { buildSystemPrompt } from "@/lib/ai/prompts";
import { AIError } from "@/lib/ai/errors";
import {
  MealSchema,
  PlanSchema,
  PLAN_JSON_INSTRUCTIONS,
  MEAL_JSON_INSTRUCTIONS,
  MEAL_LABEL,
  DAYS,
  type Meal,
  type MealKey,
  type WeekPlan,
} from "@/lib/ai/plan-schema";
import type { AssistantConfig } from "@/lib/server/assistant";
import type { Preferences } from "@/lib/types";
import type { z } from "zod";

/** Pide JSON al modelo y lo valida; reintenta una vez si la salida no cumple el esquema. */
async function generateValidated<T>(schema: z.ZodType<T>, system: string, user: string, config: AssistantConfig, maxTokens: number) {
  const provider = getProvider();
  let lastIssue = "";
  for (let attempt = 0; attempt < 2; attempt++) {
    const raw = await provider.completeJSON({
      system,
      messages: [
        {
          role: "user",
          content: attempt === 0 ? user : `${user}\n\nTu respuesta anterior no era válida (${lastIssue}). Devuelve SOLO el JSON con la forma exacta pedida.`,
        },
      ],
      model: config.model,
      temperature: Math.min(config.temperature + 0.1, 1),
      maxTokens,
    });
    try {
      const parsed = schema.safeParse(JSON.parse(raw));
      if (parsed.success) return parsed.data;
      lastIssue = parsed.error.issues[0]?.message ?? "esquema inválido";
    } catch {
      lastIssue = "JSON mal formado";
    }
    console.warn("[planner] salida inválida, intento", attempt + 1, lastIssue);
  }
  throw new AIError("BAD_OUTPUT");
}

export async function generateWeekPlan(config: AssistantConfig, prefs: Preferences | null, avoid: string[]): Promise<WeekPlan> {
  const system = `${buildSystemPrompt(config.system_prompt, prefs)}\n\n## Tarea actual\nEres el planificador semanal de Sazón.\n${PLAN_JSON_INSTRUCTIONS}`;
  const user = [
    "Genera mi plan semanal de Lunes a Domingo con desayuno, almuerzo y cena.",
    "Reglas: platos saludables, sabrosos y variados; no repitas ningún plato en la semana; no repitas la misma proteína principal dos días seguidos; desayunos rápidos (≤15 min) entre semana; aprovecha ingredientes entre comidas para que la lista de compras sea corta.",
    avoid.length ? `Evita estos platos que ya comí recientemente: ${avoid.slice(0, 40).join("; ")}.` : "",
  ]
    .filter(Boolean)
    .join("\n");
  const plan = await generateValidated(PlanSchema, system, user, config, 7000);
  return { days: plan.days.map((d, i) => ({ ...d, day: DAYS[i] })) };
}

export async function regenerateMeal(
  config: AssistantConfig,
  prefs: Preferences | null,
  dayIndex: number,
  meal: MealKey,
  avoid: string[],
): Promise<Meal> {
  const system = `${buildSystemPrompt(config.system_prompt, prefs)}\n\n## Tarea actual\n${MEAL_JSON_INSTRUCTIONS}`;
  const user = `Propón UNA sola comida nueva para el ${MEAL_LABEL[meal].toLowerCase()} del ${DAYS[dayIndex]}. Debe ser distinta de todos estos platos: ${avoid.join("; ")}.`;
  return generateValidated(MealSchema, system, user, config, 1500);
}
