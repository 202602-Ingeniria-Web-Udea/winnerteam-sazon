"use client";

import { useMemo, useState } from "react";
import { Copy, X } from "lucide-react";
import type { WeekPlan } from "@/lib/ai/plan-schema";
import { shoppingList } from "@/lib/planner";

/** Lista de compras (se muestra dentro de un Sheet). Los marcados se tachan sin cambiar de orden. */
export function ShoppingList({ plan, week, onClose }: { plan: WeekPlan; week: string; onClose: () => void }) {
  const items = useMemo(() => shoppingList(plan), [plan]);
  const storageKey = `sazon-list-${week}`;
  const [checked, setChecked] = useState<string[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      return JSON.parse(localStorage.getItem(storageKey) ?? "[]");
    } catch {
      return [];
    }
  });
  const [copied, setCopied] = useState(false);

  const toggle = (item: string) => {
    const next = checked.includes(item) ? checked.filter((i) => i !== item) : [...checked, item];
    setChecked(next);
    localStorage.setItem(storageKey, JSON.stringify(next));
  };

  const copy = async () => {
    const text = items
      .filter((i) => !checked.includes(i.item))
      .map((i) => `• ${i.item}${i.count > 1 ? ` (×${i.count})` : ""}`)
      .join("\n");
    await navigator.clipboard.writeText(`Lista de compras — Sazón\n${text}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const done = items.filter((i) => checked.includes(i.item)).length;

  return (
    <section aria-label="Lista de compras" className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-start gap-3 border-b border-line px-6 pt-6 pb-4">
        <div className="mr-auto">
          <h2 id="list-sheet-title" className="font-display text-2xl font-semibold">Lista de compras</h2>
          <p className="text-sm text-muted tabular-nums">
            {done} de {items.length} marcados
          </p>
        </div>
        <button onClick={copy} className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-sm font-semibold hover:border-basil/50">
          <Copy size={14} aria-hidden /> {copied ? "¡Copiada!" : "Copiar"}
        </button>
        <button onClick={onClose} className="-mr-2 grid size-10 place-items-center rounded-full hover:bg-basil-100" aria-label="Cerrar lista">
          <X size={18} />
        </button>
      </div>
      <ul className="flex-1 overflow-y-auto px-6 pb-6">
        {items.map(({ item, count }) => {
          const isChecked = checked.includes(item);
          return (
            <li key={item} className="border-b border-line/60">
              <label className="flex min-h-11 cursor-pointer items-center gap-3 py-2 text-sm">
                <input type="checkbox" checked={isChecked} onChange={() => toggle(item)} className="size-5 shrink-0 accent-basil" />
                <span className={`first-letter:uppercase ${isChecked ? "text-muted line-through" : ""}`}>{item}</span>
                {count > 1 && <span className="ml-auto text-xs text-muted tabular-nums">×{count}</span>}
              </label>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
