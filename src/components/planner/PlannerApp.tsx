"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, RotateCcw, Settings2, ShoppingBasket, Sparkles } from "lucide-react";
import type { Preferences } from "@/lib/types";
import type { MealKey, WeekPlan } from "@/lib/ai/plan-schema";
import { MEALS, MEAL_LABEL } from "@/lib/ai/plan-schema";
import { addDays, localToday, shoppingList, weekStart } from "@/lib/planner";
import { Button } from "@/components/ui/Button";
import { Sheet } from "@/components/ui/Sheet";
import { PreferencesForm } from "./PreferencesForm";
import { MealCell, MEAL_DOT } from "./MealCell";
import { MealSheet } from "./MealSheet";
import { ShoppingList } from "./ShoppingList";

interface PlanRow {
  id: string;
  week_start: string;
  plan: WeekPlan;
  updated_at: string;
}

const MONTHS = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const DAY_INITIAL = ["L", "M", "M", "J", "V", "S", "D"];

function rangeLabel(monday: string) {
  const end = addDays(monday, 6);
  const [, m1, d1] = monday.split("-").map(Number);
  const [, m2, d2] = end.split("-").map(Number);
  return m1 === m2 ? `${d1} – ${d2} ${MONTHS[m2 - 1]}` : `${d1} ${MONTHS[m1 - 1]} – ${d2} ${MONTHS[m2 - 1]}`;
}

const dayNumber = (monday: string, i: number) => Number(addDays(monday, i).slice(8, 10));

/** "Para ti: alto en proteína, sin maní, hasta 25 min" a partir de las preferencias. */
function prefsSummary(p: Preferences): string {
  const parts = [
    ...(p.restrictions ?? []).map((r) => r.toLowerCase()),
    ...(p.allergies ?? []).map((a) => `sin ${a}`),
    p.time_minutes ? `hasta ${p.time_minutes} min` : "",
    p.servings && p.servings > 1 ? `para ${p.servings}` : "",
  ].filter(Boolean);
  return parts.length ? `Para ti: ${parts.join(", ")}` : "";
}

type Panel = "prefs" | "list" | null;

export function PlannerApp({ initialPreferences, openPreferences }: { initialPreferences: Preferences; openPreferences: boolean }) {
  const [today] = useState(() => localToday());
  const thisWeek = useMemo(() => weekStart(today), [today]);
  const [week, setWeek] = useState(thisWeek);
  const [row, setRow] = useState<PlanRow | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [regenerating, setRegenerating] = useState<string | null>(null);
  const [flashKey, setFlashKey] = useState<string | null>(null);
  const [announce, setAnnounce] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [prefs, setPrefs] = useState(initialPreferences);
  const [panel, setPanel] = useState<Panel>(openPreferences ? "prefs" : null);
  const [selected, setSelected] = useState<{ day: number; meal: MealKey } | null>(null);
  const scrolledToToday = useRef(false);

  const isThisWeek = week === thisWeek;
  const todayIndex = isThisWeek ? (new Date(`${today}T12:00:00`).getDay() + 6) % 7 : -1;
  const listCount = useMemo(() => (row ? shoppingList(row.plan).length : 0), [row]);
  const summary = prefsSummary(prefs);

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

  // En móvil/tablet, llevar al día de hoy una vez cargado el plan.
  useEffect(() => {
    if (!row || todayIndex <= 0 || scrolledToToday.current) return;
    if (!window.matchMedia("(max-width: 1279px)").matches) return;
    scrolledToToday.current = true;
    document.getElementById(`dia-${todayIndex}`)?.scrollIntoView({ block: "start" });
  }, [row, todayIndex]);

  const generate = async () => {
    setGenerating(true);
    setError(null);
    setNotice(null);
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
    const fresh = (data.plan as PlanRow).plan.days[day];
    setAnnounce(`Nueva idea para el ${MEAL_LABEL[meal].toLowerCase()} del ${fresh.day.toLowerCase()}: ${fresh[meal].name}`);
    setFlashKey(key);
    setTimeout(() => setFlashKey((k) => (k === key ? null : k)), 1300);
  };

  const selectedDay = selected && row ? row.plan.days[selected.day] : null;

  return (
    <div className="h-full overflow-y-auto pb-24 sm:pb-0">
      <div className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6 sm:py-8">
        {/* Cabecera */}
        <header className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <div className="min-w-0">
            <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">Tu semana en la mesa</h1>
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
              <div className="-ml-2 flex items-center">
                <button onClick={() => setWeek(addDays(week, -7))} className="grid size-9 place-items-center rounded-full hover:bg-basil-100" aria-label="Semana anterior">
                  <ChevronLeft size={18} />
                </button>
                <span className="min-w-[7.5rem] text-center text-base font-medium tabular-nums">{rangeLabel(week)}</span>
                <button onClick={() => setWeek(addDays(week, 7))} className="grid size-9 place-items-center rounded-full hover:bg-basil-100" aria-label="Semana siguiente">
                  <ChevronRight size={18} />
                </button>
              </div>
              {isThisWeek ? (
                <span className="text-sm text-muted">Esta semana</span>
              ) : (
                <button onClick={() => setWeek(thisWeek)} className="text-sm font-semibold text-basil underline-offset-2 hover:underline">
                  Ir a esta semana
                </button>
              )}
              {summary && <span className="hidden text-sm text-muted md:inline">{summary}</span>}
            </div>
          </div>
          <div className="flex items-center gap-1 sm:gap-2">
            {row && (
              <Button
                variant="secondary"
                onClick={() => setPanel("list")}
                className="max-sm:fixed max-sm:inset-x-4 max-sm:bottom-[max(1rem,env(safe-area-inset-bottom))] max-sm:z-20 max-sm:justify-between max-sm:border-0 max-sm:bg-basil max-sm:py-3.5 max-sm:text-paper max-sm:shadow-soft"
              >
                <span className="inline-flex items-center gap-2">
                  <ShoppingBasket size={16} aria-hidden /> Lista de compras
                </span>
                <span aria-hidden className="rounded-full bg-basil-100 px-2 py-0.5 text-xs text-basil-700 tabular-nums max-sm:bg-paper/20 max-sm:text-paper">
                  {listCount}
                </span>
              </Button>
            )}
            <Button variant="ghost" onClick={() => setPanel("prefs")} className="max-sm:size-11 max-sm:p-0">
              <Settings2 size={16} aria-hidden />
              <span className="max-sm:sr-only">Preferencias</span>
            </Button>
            {row && (
              <Button variant="ghost" onClick={generate} disabled={generating || loading} className="max-sm:size-11 max-sm:p-0">
                <RotateCcw size={16} aria-hidden className={generating ? "animate-spin" : ""} />
                <span className="max-sm:sr-only">{generating ? "Cocinando tu semana…" : "Rehacer semana"}</span>
              </Button>
            )}
          </div>
        </header>

        {notice && (
          <p role="status" className="mb-4 rounded-xl bg-basil-100 px-4 py-2.5 text-sm text-basil-700">
            {notice}
          </p>
        )}
        {error && (
          <p role="alert" className="mb-4 rounded-xl bg-tomato-100 px-4 py-2.5 text-sm text-tomato-700">
            {error}
          </p>
        )}
        <p aria-live="polite" className="sr-only">
          {announce}
        </p>

        {loading || (generating && !row) ? (
          <PlanSkeleton label={generating ? "Sazón está armando 21 comidas sin repetir…" : "Cargando tu semana…"} />
        ) : !row ? (
          <div className="rounded-3xl border border-dashed border-line bg-paper/60 px-6 py-16 text-center">
            <p className="font-display text-3xl font-semibold">Aún no hay plan para esta semana</p>
            <p className="mx-auto mt-3 max-w-md text-muted">
              Genera 7 días de desayunos, almuerzos y cenas pensados para ti. Si algo no te convence, pide otra idea solo para esa comida.
            </p>
            <Button onClick={generate} className="mt-6">
              <Sparkles size={16} aria-hidden /> Generar mi semana
            </Button>
          </div>
        ) : (
          <>
            {generating && (
              <p role="status" className="mb-3 rounded-xl bg-saffron/20 px-4 py-2.5 text-sm font-medium">
                Sazón está armando 21 comidas sin repetir…
              </p>
            )}

            {/* Tira de días (móvil/tablet) */}
            <nav
              aria-label="Días de la semana"
              className="sticky top-0 z-10 -mx-4 mb-4 grid grid-cols-7 gap-1 border-b border-line bg-cream/95 px-4 py-2 backdrop-blur sm:-mx-6 sm:px-6 xl:hidden"
            >
              {row.plan.days.map((d, i) => (
                <a
                  key={d.day}
                  href={`#dia-${i}`}
                  aria-label={`Ir al ${d.day.toLowerCase()}${i === todayIndex ? " (hoy)" : ""}`}
                  className={`flex flex-col items-center rounded-xl py-1.5 text-xs font-semibold tabular-nums ${
                    i === todayIndex ? "bg-basil text-paper" : "text-muted hover:bg-basil-100 hover:text-ink"
                  }`}
                >
                  <span>{DAY_INITIAL[i]}</span>
                  <span className="text-sm">{dayNumber(row.week_start, i)}</span>
                </a>
              ))}
            </nav>

            <div
              aria-busy={generating}
              className={`grid gap-6 transition-opacity md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-[4.5rem_repeat(7,minmax(0,1fr))] xl:grid-rows-[auto_repeat(3,auto)] xl:gap-x-3 xl:gap-y-2 ${
                generating ? "pointer-events-none opacity-40" : ""
              }`}
            >
              {/* Etiquetas de fila (solo escritorio) */}
              <div aria-hidden className="hidden xl:row-span-4 xl:grid xl:grid-rows-subgrid">
                <span />
                {MEALS.map((m) => (
                  <span key={m} className="flex items-start gap-1.5 pt-3.5 text-xs font-semibold text-muted">
                    <span className={`mt-1 size-1.5 rounded-full ${MEAL_DOT[m]}`} />
                    {MEAL_LABEL[m]}
                  </span>
                ))}
              </div>

              {row.plan.days.map((d, i) => {
                const isToday = i === todayIndex;
                return (
                  <section
                    key={d.day}
                    id={`dia-${i}`}
                    aria-label={d.day}
                    aria-current={isToday ? "date" : undefined}
                    className={`scroll-mt-20 xl:row-span-4 xl:grid xl:grid-rows-subgrid ${
                      isToday ? "xl:rounded-2xl xl:bg-basil-100 xl:ring-[6px] xl:ring-basil-100" : ""
                    }`}
                  >
                    <h2 className="mb-2 flex items-center gap-2 px-1 font-display text-xl font-semibold xl:mb-0 xl:pb-1 xl:text-lg">
                      {d.day}
                      <span className="font-sans text-sm font-medium text-muted tabular-nums">{dayNumber(row.week_start, i)}</span>
                      {isToday && <span className="rounded-full bg-basil px-2 py-0.5 font-sans text-xs font-semibold text-paper">Hoy</span>}
                    </h2>
                    <div className="max-xl:divide-y max-xl:divide-line max-xl:overflow-hidden max-xl:rounded-2xl max-xl:border max-xl:border-line max-xl:bg-paper xl:contents">
                      {MEALS.map((m) => (
                        <MealCell
                          key={m}
                          mealKey={m}
                          meal={d[m]}
                          day={d.day}
                          loading={regenerating === `${i}-${m}`}
                          disabled={!!regenerating}
                          flash={flashKey === `${i}-${m}`}
                          onOpen={() => setSelected({ day: i, meal: m })}
                          onRegenerate={() => regenerate(i, m)}
                        />
                      ))}
                    </div>
                  </section>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Paneles superpuestos */}
      <Sheet open={!!selected && !!selectedDay} onClose={() => setSelected(null)} labelledBy="meal-sheet-title">
        {selected && selectedDay && row && (
          <MealSheet
            meal={selectedDay[selected.meal]}
            mealKey={selected.meal}
            day={selectedDay.day}
            dateLabel={`${selectedDay.day} ${dayNumber(row.week_start, selected.day)}`}
            loading={regenerating === `${selected.day}-${selected.meal}`}
            onRegenerate={() => regenerate(selected.day, selected.meal)}
            onClose={() => setSelected(null)}
          />
        )}
      </Sheet>

      <Sheet open={panel === "list" && !!row} onClose={() => setPanel(null)} labelledBy="list-sheet-title" wide>
        {row && <ShoppingList plan={row.plan} week={week} onClose={() => setPanel(null)} />}
      </Sheet>

      <Sheet open={panel === "prefs"} onClose={() => setPanel(null)} labelledBy="prefs-sheet-title" wide>
        <PreferencesForm
          initial={prefs}
          onClose={() => setPanel(null)}
          onSaved={(p) => {
            setPrefs(p);
            setPanel(null);
            setNotice(
              row
                ? "Preferencias guardadas. Se aplican la próxima vez que generes o rehagas tu semana."
                : "Preferencias guardadas. Ya puedes generar tu semana.",
            );
            setTimeout(() => setNotice(null), 7000);
          }}
        />
      </Sheet>
    </div>
  );
}

function PlanSkeleton({ label }: { label: string }) {
  return (
    <div role="status" aria-live="polite">
      <p className="mb-4 text-sm font-medium text-basil">{label}</p>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-[4.5rem_repeat(7,minmax(0,1fr))] xl:gap-x-3 xl:gap-y-2">
        <div className="hidden xl:block" />
        {Array.from({ length: 7 }).map((_, i) => (
          <div key={i} className={`space-y-2 ${i > 1 ? "max-md:hidden" : ""}`}>
            <div className="h-6 w-24 animate-pulse rounded bg-line" />
            {[0, 1, 2].map((j) => (
              <div key={j} className="h-24 animate-pulse rounded-xl bg-paper" />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
