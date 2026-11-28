"use client";

import Link from "next/link";
import { Clock, RefreshCw } from "lucide-react";
import { MEAL_LABEL, type Meal, type MealKey } from "@/lib/ai/plan-schema";

export const MEAL_DOT: Record<MealKey, string> = {
  breakfast: "bg-saffron",
  lunch: "bg-basil",
  dinner: "bg-tomato",
};

export function recipePrompt(meal: Meal, mealKey: MealKey, day: string) {
  return `Dame la receta completa de "${meal.name}" (${MEAL_LABEL[mealKey].toLowerCase()} del ${day} en mi plan semanal). Ingredientes base: ${meal.ingredients.join(", ")}.`;
}

/**
 * Celda del plan: solo el plato y el tiempo. El detalle (descripción, ingredientes, tip)
 * vive en la ficha lateral que abre el botón del título (toda la celda es clicable).
 */
export function MealCell({
  mealKey,
  meal,
  day,
  loading,
  disabled,
  flash,
  onOpen,
  onRegenerate,
}: {
  mealKey: MealKey;
  meal: Meal;
  day: string;
  loading: boolean;
  disabled: boolean;
  flash: boolean;
  onOpen: () => void;
  onRegenerate: () => void;
}) {
  return (
    <article
      className={`group relative flex items-start gap-3 p-4 transition-colors hover:bg-cream/60 has-[h3_button:focus-visible]:ring-2 has-[h3_button:focus-visible]:ring-basil xl:flex-col xl:gap-1 xl:rounded-xl xl:border xl:border-line/70 xl:bg-paper xl:p-3 xl:hover:border-basil/40 xl:hover:bg-paper ${
        flash ? "animate-flash" : ""
      }`}
    >
      <p className="flex w-20 shrink-0 items-center gap-1.5 pt-0.5 text-xs font-semibold text-muted xl:sr-only">
        <span aria-hidden className={`size-1.5 rounded-full ${MEAL_DOT[mealKey]}`} />
        {MEAL_LABEL[mealKey]}
      </p>
      <div className="min-w-0 flex-1">
        <h3 className={`font-display text-base leading-snug font-medium xl:text-[15px] ${loading ? "text-muted italic" : ""}`}>
          <button
            type="button"
            onClick={onOpen}
            className="text-left after:absolute after:inset-0 after:rounded-[inherit] focus-visible:outline-none"
          >
            {loading ? "Buscando otra idea…" : meal.name}
          </button>
        </h3>
        <p className="mt-1 inline-flex items-center gap-1 text-xs text-muted tabular-nums">
          <Clock size={12} aria-hidden /> {meal.time_minutes} min
        </p>
      </div>
      <div
        className={`relative z-10 flex shrink-0 items-center gap-1 xl:mt-auto xl:w-full xl:justify-between ${
          loading ? "" : "xl:opacity-0 xl:group-focus-within:opacity-100 xl:group-hover:opacity-100 pointer-coarse:opacity-100"
        }`}
      >
        <Link
          href={`/chat?q=${encodeURIComponent(recipePrompt(meal, mealKey, day))}`}
          className="hidden text-xs font-semibold text-basil underline-offset-2 hover:underline xl:inline-flex"
        >
          Receta
        </Link>
        <button
          type="button"
          onClick={onRegenerate}
          disabled={disabled}
          aria-label="Otra idea"
          title="Otra idea"
          className="grid size-9 place-items-center rounded-full text-muted transition hover:bg-basil-100 hover:text-basil disabled:opacity-40 xl:size-8"
        >
          <RefreshCw size={16} aria-hidden className={loading ? "animate-spin" : ""} />
        </button>
      </div>
    </article>
  );
}
