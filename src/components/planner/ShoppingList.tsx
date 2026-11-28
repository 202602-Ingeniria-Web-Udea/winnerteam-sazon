"use client";

import { useMemo, useState } from "react";
import { Copy, X } from "lucide-react";
import type { WeekPlan } from "@/lib/ai/plan-schema";
import { shoppingList } from "@/lib/planner";

export function ShoppingList({ plan, week, onClose }: { plan: WeekPlan; week: string; onClose: () => void }) {
  const items = useMemo(() => shoppingList(plan), [plan]);
  const storageKey = `sazon-list-${week}`;
  const [checked, setChecked] = useState<string[]>(() => {
    if (typeof window === "undefined") return [];
    try { return JSON.parse(localStorage.getItem(storageKey) ?? "[]"); } catch { return []; }
  });
  const [copied, setCopied] = useState(false);

  const toggle = (item: string) => {
    const next = checked.includes(item) ? checked.filter((i) => i !== item) : [...checked, item];
    setChecked(next);
    localStorage.setItem(storageKey, JSON.stringify(next));
  };

  const copy = async () => {
    const text = items.filter((i) => !checked.includes(i.item)).map((i) => `• ${i.item}${i.count > 1 ? ` (x${i.count})` : ""}`).join("\n");
    await navigator.clipboard.writeText(`Lista de compras — Sazón\n${text}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section className="mb-6 rounded-3xl border border-line bg-paper p-5 shadow-soft sm:p-7" aria-label="Lista de compras">
      <div className="mb-4 flex items-center gap-3">
        <h2 className="mr-auto font-display text-2xl font-semibold">
          Lista de compras <span className="text-base font-normal text-muted">· {items.length} ingredientes</span>
        </h2>
        <button onClick={copy} className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-sm font-semibold hover:border-basil/50">
          <Copy size={14} /> {copied ? "¡Copiada!" : "Copiar"}
        </button>
        <button onClick={onClose} className="rounded-full p-2 hover:bg-basil-100" aria-label="Cerrar lista">
          <X size={18} />
        </button>
      </div>
      <ul className="columns-1 gap-6 sm:columns-2 lg:columns-4">
        {items.map(({ item, count }) => (
          <li key={item} className="break-inside-avoid py-1">
            <label className="flex cursor-pointer items-start gap-2 text-sm">
              <input type="checkbox" checked={checked.includes(item)} onChange={() => toggle(item)} className="mt-0.5 accent-basil" />
              <span className={checked.includes(item) ? "text-muted line-through" : ""}>
                {item}
                {count > 1 && <span className="ml-1 text-xs font-bold text-basil">x{count}</span>}
              </span>
            </label>
          </li>
        ))}
      </ul>
    </section>
  );
}
