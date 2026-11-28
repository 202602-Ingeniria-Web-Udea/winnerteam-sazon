import { z } from "zod";

export const DAYS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"] as const;
export const MEALS = ["breakfast", "lunch", "dinner"] as const;
export type MealKey = (typeof MEALS)[number];
export const MEAL_LABEL: Record<MealKey, string> = {
  breakfast: "Desayuno",
  lunch: "Almuerzo",
  dinner: "Cena",
};

export const MealSchema = z.object({
  name: z.string().min(2),
  description: z.string().min(2),
  time_minutes: z.coerce.number().int().positive().max(240),
  ingredients: z.array(z.string().min(1)).min(1),
  tip: z.string().optional().default(""),
});

export const DaySchema = z.object({
  day: z.string(),
  breakfast: MealSchema,
  lunch: MealSchema,
  dinner: MealSchema,
});

export const PlanSchema = z.object({ days: z.array(DaySchema).length(7) });

export type Meal = z.infer<typeof MealSchema>;
export type DayPlan = z.infer<typeof DaySchema>;
export type WeekPlan = z.infer<typeof PlanSchema>;

export const PLAN_JSON_INSTRUCTIONS = `Responde ÚNICAMENTE con un objeto JSON válido (sin texto adicional) con esta forma exacta:
{"days":[{"day":"Lunes","breakfast":{"name":"...","description":"...","time_minutes":15,"ingredients":["..."],"tip":"..."},"lunch":{...},"dinner":{...}}, ... 7 días de Lunes a Domingo]}
- "name": nombre atractivo del plato. "description": una frase apetitosa. "time_minutes": entero. "ingredients": lista corta de ingredientes con cantidad para las porciones indicadas. "tip": consejo saludable breve.`;

export const MEAL_JSON_INSTRUCTIONS = `Responde ÚNICAMENTE con un objeto JSON válido con esta forma: {"name":"...","description":"...","time_minutes":15,"ingredients":["..."],"tip":"..."}`;

// JSON Schema para "Structured Outputs" de Groq en modo estricto: la generación queda
// restringida a esta forma (evita JSON mal formado en respuestas largas).
export const MEAL_JSON_SCHEMA = {
  type: "object",
  properties: {
    name: { type: "string" },
    description: { type: "string" },
    time_minutes: { type: "integer" },
    ingredients: { type: "array", items: { type: "string" } },
    tip: { type: "string" },
  },
  required: ["name", "description", "time_minutes", "ingredients", "tip"],
  additionalProperties: false,
} as const;

export const PLAN_JSON_SCHEMA = {
  type: "object",
  properties: {
    days: {
      type: "array",
      items: {
        type: "object",
        properties: {
          day: { type: "string" },
          breakfast: MEAL_JSON_SCHEMA,
          lunch: MEAL_JSON_SCHEMA,
          dinner: MEAL_JSON_SCHEMA,
        },
        required: ["day", "breakfast", "lunch", "dinner"],
        additionalProperties: false,
      },
    },
  },
  required: ["days"],
  additionalProperties: false,
} as const;
