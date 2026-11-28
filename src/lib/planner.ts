import type { WeekPlan } from "@/lib/ai/plan-schema";
import { MEALS } from "@/lib/ai/plan-schema";

const ISO = /^\d{4}-\d{2}-\d{2}$/;

function parse(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}
const fmt = (d: Date) => d.toISOString().slice(0, 10);

/** Lunes (YYYY-MM-DD) de la semana que contiene la fecha dada. */
export function weekStart(iso: string): string {
  const d = parse(iso);
  const dow = (d.getUTCDay() + 6) % 7; // lunes = 0
  d.setUTCDate(d.getUTCDate() - dow);
  return fmt(d);
}

export function isMonday(iso: string): boolean {
  if (!ISO.test(iso)) return false;
  const d = parse(iso);
  return !Number.isNaN(d.getTime()) && d.getUTCDay() === 1 && fmt(d) === iso;
}

/** Fecha local del navegador en formato YYYY-MM-DD. */
export function localToday(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function addDays(iso: string, days: number): string {
  const d = parse(iso);
  d.setUTCDate(d.getUTCDate() + days);
  return fmt(d);
}

const UNITS =
  "(?:tazas?|cucharadas?|cucharaditas?|cdas?\\.?|cdtas?\\.?|g|gr|gramos?|kg|ml|l|litros?|unidad(?:es)?|dientes?|rodajas?|tajadas?|rebanadas?|pizcas?|puñados?|latas?|hojas?|ramas?|filetes?|porci(?:ón|ones)|vasos?|onzas?|oz)";
const LEADING_QTY = new RegExp(`^(?:[\\d.,/½¼¾⅓⅔\\s-]+|un[ao]?\\s+|media\\s+|medio\\s+)+(?:${UNITS}\\b\\.?\\s*)?(?:de\\s+)?`, "i");

/** "1/2 taza de arroz integral" → "arroz integral". */
export function normalizeIngredient(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/\(.*?\)/g, "")
    .replace(LEADING_QTY, "")
    .replace(/\b(al gusto|opcional|a gusto)\b/g, "")
    .replace(/[,;.]+$/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export interface ShoppingItem {
  item: string;
  count: number;
}

/** Lista de compras: ingredientes del plan agrupados y ordenados alfabéticamente. */
export function shoppingList(plan: WeekPlan): ShoppingItem[] {
  const map = new Map<string, number>();
  for (const day of plan.days)
    for (const meal of MEALS)
      for (const ing of day[meal].ingredients) {
        const key = normalizeIngredient(ing);
        if (key) map.set(key, (map.get(key) ?? 0) + 1);
      }
  return [...map.entries()]
    .map(([item, count]) => ({ item, count }))
    .sort((a, b) => a.item.localeCompare(b.item, "es"));
}

export function dishNames(plans: WeekPlan[]): string[] {
  return plans.flatMap((p) => p.days.flatMap((d) => MEALS.map((m) => d[m].name)));
}
