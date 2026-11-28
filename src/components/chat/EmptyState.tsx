"use client";

import { useSyncExternalStore } from "react";

const SUGGESTIONS: Record<"morning" | "noon" | "night", string[]> = {
  morning: [
    "¿Qué desayuno rápido y con proteína hago hoy?",
    "Dame 3 ideas de desayuno sin pan",
    "Tengo avena, banano y huevos, ¿qué preparo?",
    "¿Con qué reemplazo el huevo en unos pancakes?",
  ],
  noon: [
    "Tengo pollo, arroz y espinaca: almuerzo para 1",
    "Almuerzo saludable en 20 minutos",
    "¿Cómo hago lentejas que no queden aburridas?",
    "Ideas para cocinar el domingo y comer toda la semana",
  ],
  night: [
    "Cena ligera en 15 minutos",
    "¿Qué ceno si llego cansado y solo tengo huevos?",
    "Cena vegetariana alta en proteína",
    "¿Cómo aprovecho el arroz que sobró?",
  ],
};

const noop = () => () => {};
function slot(h: number): "morning" | "noon" | "night" {
  return h < 11 ? "morning" : h < 17 ? "noon" : "night";
}
const GREETING = { morning: "Buenos días", noon: "Buenas tardes", night: "Buenas noches" } as const;
const QUESTION = { morning: "¿qué desayunamos hoy?", noon: "¿qué almorzamos?", night: "¿qué cenamos esta noche?" } as const;

export function EmptyState({ onPick }: { onPick: (t: string) => void }) {
  // Hora local del navegador; en el servidor se usa "noon" para evitar desajustes de hidratación.
  const s = useSyncExternalStore(noop, () => slot(new Date().getHours()), () => "noon" as const);

  return (
    <div className="flex flex-1 items-center justify-center overflow-y-auto px-4 py-10">
      <div className="w-full max-w-2xl text-center">
        <p className="font-display text-4xl font-semibold sm:text-5xl">
          {GREETING[s]}, <span className="italic text-tomato">{QUESTION[s]}</span>
        </p>
        <p className="mx-auto mt-4 max-w-md text-muted">
          Cuéntame qué tienes en la nevera, cuánto tiempo tienes o qué se te antoja. Yo pongo las ideas.
        </p>
        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          {SUGGESTIONS[s].map((t) => (
            <button
              key={t}
              onClick={() => onPick(t)}
              className="rounded-2xl border border-line bg-paper px-4 py-3 text-left text-sm font-medium shadow-soft transition hover:-translate-y-0.5 hover:border-basil/50"
            >
              {t}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
