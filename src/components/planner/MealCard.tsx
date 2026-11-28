"use client";

import Link from "next/link";
import { Clock, MessageCircle, RefreshCw } from "lucide-react";
import { MEAL_LABEL, type Meal, type MealKey } from "@/lib/ai/plan-schema";

const ACCENT: Record<MealKey, string> = {
  breakfast: "bg-saffron/25 text-ink",
  lunch: "bg-basil-100 text-basil-700",
  dinner: "bg-tomato-100 text-tomato",
};

export function MealCard({
  mealKey,
  meal,
  day,
  loading,
  disabled,
  onRegenerate,
}: {
  mealKey: MealKey;
  meal: Meal;
  day: string;
  loading: boolean;
  disabled: boolean;
  onRegenerate: () => void;
}) {
  const prompt = `Dame la receta completa de "${meal.name}" (${MEAL_LABEL[mealKey].toLowerCase()} del ${day} en mi plan semanal). Ingredientes base: ${meal.ingredients.join(", ")}.`;
  return (
    <article className={`group rounded-2xl border border-line bg-paper p-4 shadow-soft transition ${loading ? "animate-pulse opacity-60" : ""}`}>
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${ACCENT[mealKey]}`}>{MEAL_LABEL[mealKey]}</span>
        <span className="inline-flex items-center gap-1 text-xs text-muted">
          <Clock size={12} aria-hidden /> {meal.time_minutes} min
        </span>
      </div>
      <h3 className="font-display text-lg leading-snug font-semibold">{loading ? "Buscando otra idea…" : meal.name}</h3>
      <p className="mt-1 text-sm text-muted">{meal.description}</p>
      <details className="mt-2 text-sm">
        <summary className="cursor-pointer font-semibold text-basil select-none">Ingredientes</summary>
        <ul className="mt-2 list-disc space-y-0.5 pl-5">
          {meal.ingredients.map((i) => <li key={i}>{i}</li>)}
        </ul>
        {meal.tip && <p className="mt-2 rounded-lg bg-cream px-2 py-1.5 text-xs">💡 {meal.tip}</p>}
      </details>
      <div className="mt-3 flex gap-2">
        <button
          onClick={onRegenerate}
          disabled={disabled}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-xs font-semibold hover:border-basil/50 disabled:opacity-50"
        >
          <RefreshCw size={12} /> Otra idea
        </button>
        <Link
          href={`/chat?q=${encodeURIComponent(prompt)}`}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-basil px-3 py-1.5 text-xs font-semibold text-paper hover:bg-basil-700"
        >
          <MessageCircle size={12} /> Receta
        </Link>
      </div>
    </article>
  );
}
