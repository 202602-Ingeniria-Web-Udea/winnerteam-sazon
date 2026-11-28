import type { AIProvider } from "./provider";
import { DAYS } from "./plan-schema";

/** Proveedor simulado (Taller 2): respuestas predefinidas, sin llamar a ningún modelo. */
const MOCK_REPLY = `### 🥑 Tostada de aguacate y huevo (respuesta simulada)
⏱️ 10 min · 🍽️ 1 porción

**Ingredientes**
- 1 tajada de pan integral
- ½ aguacate
- 1 huevo
- Limón, sal y pimienta

**Preparación**
1. Tuesta el pan.
2. Machaca el aguacate con limón, sal y pimienta.
3. Cocina el huevo a la plancha y ponlo encima.

**Tip saludable:** agrega tomate o espinaca para sumar fibra.

> _Modo simulado activo (AI_PROVIDER=mock)._`;

const IDEAS = [
  ["Avena con banano y canela", "Arroz con pollo y verduras", "Crema de ahuyama"],
  ["Huevos pericos con arepa", "Lentejas con arroz integral", "Ensalada tibia de atún"],
  ["Yogur con granola y fresa", "Pasta integral con pesto", "Tortilla de espinaca"],
  ["Batido verde", "Pescado al horno con papa", "Wrap de pollo"],
  ["Pancakes de avena", "Bowl de quinoa y garbanzo", "Sopa de verduras"],
  ["Tostada de aguacate", "Hamburguesa casera", "Pizza en pan árabe"],
  ["Calentado saludable", "Sancocho ligero", "Omelette de champiñones"],
];

const meal = (name: string) => ({
  name,
  description: `${name}: opción simulada, rica y balanceada.`,
  time_minutes: 20,
  ingredients: ["Ingrediente 1", "Ingrediente 2", "Ingrediente 3"],
  tip: "Acompaña con agua y una fruta.",
});

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export const mockProvider: AIProvider = {
  name: "mock",
  async *streamChat() {
    for (const word of MOCK_REPLY.split(/(\s+)/)) {
      yield word;
      await sleep(8);
    }
  },
  async completeJSON(opts) {
    const wantsSingle = opts.messages.some((m) => m.content.includes("UNA sola comida"));
    if (wantsSingle) return JSON.stringify(meal("Idea alternativa simulada"));
    return JSON.stringify({
      days: DAYS.map((day, i) => ({
        day,
        breakfast: meal(IDEAS[i][0]),
        lunch: meal(IDEAS[i][1]),
        dinner: meal(IDEAS[i][2]),
      })),
    });
  },
};
