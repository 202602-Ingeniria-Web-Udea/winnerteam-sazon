"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Settings2, Sparkles, ShoppingBasket, RotateCcw } from "lucide-react";
import type { Preferences } from "@/lib/types";
import type { WeekPlan, MealKey } from "@/lib/ai/plan-schema";
import { MEALS } from "@/lib/ai/plan-schema";
import { addDays, localToday, weekStart } from "@/lib/planner";
import { Button } from "@/components/ui/Button";
import { PreferencesForm } from "./PreferencesForm";
import { MealCard } from "./MealCard";
import { ShoppingList } from "./ShoppingList";

interface PlanRow {
  id: string;
  week_start: string;
  plan: WeekPlan;
  updated_at: string;
}

const MONTHS = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
function rangeLabel(monday: string) {
  const end = addDays(monday, 6);
  const [, m1, d1] = monday.split("-").map(Number);
  const [, m2, d2] = end.split("-").map(Number);
  return m1 === m2 ? `${d1} – ${d2} ${MONTHS[m2 - 1]}` : `${d1} ${MONTHS[m1 - 1]} – ${d2} ${MONTHS[m2 - 1]}`;
}

export function PlannerApp({ initialPreferences, openPreferences }: { initialPreferences: Preferences; openPreferences: boolean }) {
  const [today] = useState(() => localToday());
  const thisWeek = useMemo(() => weekStart(today), [today]);
  const [week, setWeek] = useState(thisWeek);
  const [row, setRow] = useState<PlanRow | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [regenerating, setRegenerating] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [prefs, setPrefs] = useState(initialPreferences);
  const [showPrefs, setShowPrefs] = useState(openPreferences);
  const [showList, setShowList] = useState(false);

  const load = useCallback(async (w: string) => {
    setLoading(true);
    setError(null);
    const res = await fetch(`/api/planner?week=${w}`);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) setError(data.error ?? "No se pudo cargar el plan.");
    setRow(data.plan ?? null);
    setLoading(false);
  }, []);

  useEffect(() => {
    // Carga inicial y al cambiar de semana (sincroniza con la API).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load(week);
  }, [week, load]);

  const generate = async () => {
    setGenerating(true);
    setError(null);
    const res = await fetch("/api/planner", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ week_start: week }),
    });
    const data = await res.json().catch(() => ({}));
    setGenerating(false);
    if (!res.ok) return setError(data.error ?? "No se pudo generar el plan.");
    setRow(data.plan);
  };

  const regenerate = async (day: number, meal: MealKey) => {
    if (!row) return;
    const key = `${day}-${meal}`;
    setRegenerating(key);
    setError(null);
    const res = await fetch(`/api/planner/${row.id}/regenerate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ day, meal }),
    });
    const data = await res.json().catch(() => ({}));
    setRegenerating(null);
    if (!res.ok) return setError(data.error ?? "No se pudo cambiar la comida.");
    setRow(data.plan);
  };

  const todayIndex = week === thisWeek ? (new Date(`${today}T12:00:00`).getDay() + 6) % 7 : -1;

  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6 sm:py-8">
        <header className="mb-6 flex flex-wrap items-end gap-4">
          <div className="mr-auto">
            <p className="text-sm font-semibold tracking-wider text-tomato uppercase">Planificador semanal</p>
            <h1 className="font-display text-4xl font-semibold sm:text-5xl">Tu semana en la mesa</h1>
          </div>
          <div className="flex items-center gap-1 rounded-full border border-line bg-paper p-1">
            <button onClick={() => setWeek(addDays(week, -7))} className="rounded-full p-2 hover:bg-basil-100" aria-label="Semana anterior">
              <ChevronLeft size={18} />
            </button>
            <span className="min-w-36 text-center text-sm font-semibold">
              {week === thisWeek ? "Esta semana · " : ""}
              {rangeLabel(week)}
            </span>
            <button onClick={() => setWeek(addDays(week, 7))} className="rounded-full p-2 hover:bg-basil-100" aria-label="Semana siguiente">
              <ChevronRight size={18} />
            </button>
          </div>
          <Button variant="secondary" onClick={() => setShowPrefs((s) => !s)}>
            <Settings2 size={16} /> Preferencias
          </Button>
          {row && (
            <Button variant="secondary" onClick={() => setShowList((s) => !s)}>
              <ShoppingBasket size={16} /> Lista de compras
            </Button>
          )}
          <Button onClick={generate} disabled={generating || loading}>
            {row ? <RotateCcw size={16} /> : <Sparkles size={16} />}
            {generating ? "Cocinando tu semana…" : row ? "Rehacer semana" : "Generar mi semana"}
          </Button>
        </header>

        {showPrefs && (
          <div className="mb-6">
            <PreferencesForm
              initial={prefs}
              onClose={() => setShowPrefs(false)}
              onSaved={(p) => {
                setPrefs(p);
                setShowPrefs(false);
              }}
            />
          </div>
        )}

        {error && (
          <p role="alert" className="mb-4 rounded-2xl bg-tomato-100 px-4 py-3 text-sm text-tomato">
            {error}
          </p>
        )}

        {showList && row && <ShoppingList plan={row.plan} week={week} onClose={() => setShowList(false)} />}

        {loading || generating ? (
          <PlanSkeleton label={generating ? "Sazón está armando 21 comidas sin repetir… (unos segundos)" : "Cargando…"} />
        ) : !row ? (
          <div className="rounded-3xl border border-dashed border-line bg-paper/60 px-6 py-16 text-center">
            <p className="font-display text-3xl font-semibold">Aún no hay plan para esta semana</p>
            <p className="mx-auto mt-3 max-w-md text-muted">
              Genera 7 días de desayunos, almuerzos y cenas pensados para ti. Si algo no te convence, pide otra idea solo para esa comida.
            </p>
            <Button onClick={generate} className="mt-6">
              <Sparkles size={16} /> Generar mi semana
            </Button>
          </div>
        ) : (
          <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto px-1 pt-2 pb-4 2xl:grid 2xl:grid-cols-7 2xl:overflow-visible">
            {row.plan.days.map((d, i) => (
              <section
                key={d.day}
                className={`flex w-[78vw] max-w-xs shrink-0 snap-start flex-col gap-3 sm:w-72 2xl:w-auto 2xl:max-w-none ${
                  i === todayIndex ? "rounded-3xl ring-2 ring-saffron ring-offset-4 ring-offset-cream" : ""
                }`}
                aria-label={d.day}
              >
                <h2 className="flex items-baseline justify-between px-1 font-display text-xl font-semibold">
                  {d.day}
                  {i === todayIndex && <span className="font-sans text-xs font-bold tracking-wider text-tomato uppercase">Hoy</span>}
                </h2>
                {MEALS.map((m) => (
                  <MealCard
                    key={m}
                    mealKey={m}
                    meal={d[m]}
                    day={d.day}
                    loading={regenerating === `${i}-${m}`}
                    disabled={!!regenerating}
                    onRegenerate={() => regenerate(i, m)}
                  />
                ))}
              </section>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function PlanSkeleton({ label }: { label: string }) {
  return (
    <div role="status" aria-live="polite">
      <p className="mb-4 text-sm font-semibold text-basil">{label}</p>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 2xl:grid-cols-7">
        {Array.from({ length: 7 }).map((_, i) => (
          <div key={i} className="space-y-3">
            <div className="h-6 w-20 animate-pulse rounded bg-line" />
            {[0, 1, 2].map((j) => (
              <div key={j} className="h-32 animate-pulse rounded-2xl bg-paper" />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
