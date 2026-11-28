import { describe, it, expect } from "vitest";
import { weekStart, isMonday, normalizeIngredient, shoppingList, dishNames } from "./planner";
import type { WeekPlan } from "./ai/plan-schema";

const meal = (name: string, ingredients: string[]) => ({ name, description: "x", time_minutes: 10, ingredients, tip: "" });

describe("weekStart", () => {
  it("domingo 29-nov-2026 → lunes 23-nov-2026", () => expect(weekStart("2026-11-29")).toBe("2026-11-23"));
  it("lunes devuelve el mismo día", () => expect(weekStart("2026-11-23")).toBe("2026-11-23"));
  it("cruza de mes", () => expect(weekStart("2026-12-02")).toBe("2026-11-30"));
  it("isMonday", () => {
    expect(isMonday("2026-11-30")).toBe(true);
    expect(isMonday("2026-11-29")).toBe(false);
    expect(isMonday("no-fecha")).toBe(false);
  });
});

describe("normalizeIngredient", () => {
  it("quita cantidades y unidades", () => {
    expect(normalizeIngredient("1/2 taza de arroz integral")).toBe("arroz integral");
    expect(normalizeIngredient("2 huevos")).toBe("huevos");
    expect(normalizeIngredient("150 g de pechuga de pollo (sin piel)")).toBe("pechuga de pollo");
    expect(normalizeIngredient("Sal y pimienta al gusto")).toBe("sal y pimienta");
  });
});

describe("shoppingList", () => {
  it("agrupa ingredientes repetidos sin importar mayúsculas ni cantidades", () => {
    const plan: WeekPlan = {
      days: [
        { day: "Lunes", breakfast: meal("Arepa", ["2 Huevos", "1 arepa"]), lunch: meal("Bowl", ["huevos"]), dinner: meal("Crema", ["ahuyama"]) },
      ],
    } as WeekPlan;
    const list = shoppingList(plan);
    expect(list.find((i) => i.item === "huevos")?.count).toBe(2);
    expect(list.map((i) => i.item)).toEqual(["ahuyama", "arepa", "huevos"]);
  });
});

describe("dishNames", () => {
  it("lista todos los nombres de platos de los planes", () => {
    const plan = { days: [{ day: "Lunes", breakfast: meal("Arepa", ["a"]), lunch: meal("Bowl", ["b"]), dinner: meal("Crema", ["c"]) }] } as WeekPlan;
    expect(dishNames([plan])).toEqual(["Arepa", "Bowl", "Crema"]);
  });
});
