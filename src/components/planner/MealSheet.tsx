"use client";

import Link from "next/link";
import { Clock, Leaf, MessageCircle, RefreshCw, X } from "lucide-react";
import { MEAL_LABEL, type Meal, type MealKey } from "@/lib/ai/plan-schema";
import { recipePrompt } from "./MealCell";

/** Ficha del plato (dentro de un Sheet). No usa <article>/<h3> para no mezclarse con la rejilla. */
export function MealSheet({
  meal,
  mealKey,
  day,
  dateLabel,
  loading,
  onRegenerate,
  onClose,
}: {
  meal: Meal;
  mealKey: MealKey;
  day: string;
  dateLabel: string;
  loading: boolean;
  onRegenerate: () => void;
  onClose: () => void;
}) {
  return (
    <>
      <div className="flex-1 overflow-y-auto px-6 pt-6 pb-4">
        <div className="flex items-start justify-between gap-4">
          <p className="pt-1 text-sm text-muted">
            {dateLabel}, {MEAL_LABEL[mealKey].toLowerCase()}
          </p>
          <button type="button" onClick={onClose} aria-label="Cerrar detalle" className="-mt-1 -mr-2 grid size-10 place-items-center rounded-full hover:bg-basil-100">
            <X size={18} />
          </button>
        </div>
        <h2 id="meal-sheet-title" className={`mt-1 font-display text-2xl/8 font-semibold ${loading ? "text-muted italic" : ""}`}>
          {loading ? "Buscando otra idea…" : meal.name}
        </h2>
        <p className="mt-1 inline-flex items-center gap-1 text-sm text-muted tabular-nums">
          <Clock size={14} aria-hidden /> {meal.time_minutes} min
        </p>
        <p className="mt-5 max-w-prose text-base leading-relaxed text-ink/80">{meal.description}</p>

        <h3 className="mt-6 text-sm font-semibold">Ingredientes</h3>
        <ul className="mt-2 list-disc pl-5 text-sm leading-7 sm:columns-2 sm:gap-6">
          {meal.ingredients.map((i) => (
            <li key={i} className="break-inside-avoid">{i}</li>
          ))}
        </ul>

        {meal.tip && (
          <p className="mt-6 flex gap-2 border-l-2 border-saffron bg-cream px-3 py-2 text-sm leading-relaxed">
            <Leaf size={16} aria-hidden className="mt-0.5 shrink-0 text-basil" />
            <span>{meal.tip}</span>
          </p>
        )}
      </div>
      <div className="flex gap-2 border-t border-line bg-paper px-6 py-4 max-sm:pb-[max(1rem,env(safe-area-inset-bottom))]">
        <Link
          href={`/chat?q=${encodeURIComponent(recipePrompt(meal, mealKey, day))}`}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-basil px-4 py-2.5 text-sm font-semibold text-paper hover:bg-basil-700"
        >
          <MessageCircle size={16} aria-hidden /> Ver receta paso a paso
        </Link>
        <button
          type="button"
          onClick={onRegenerate}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2.5 text-sm font-semibold hover:border-basil/50 disabled:opacity-50"
        >
          <RefreshCw size={16} aria-hidden className={loading ? "animate-spin" : ""} /> Otra idea
        </button>
      </div>
    </>
  );
}
