"use client";

import { useState } from "react";
import { X } from "lucide-react";
import type { Preferences } from "@/lib/types";
import { Button } from "@/components/ui/Button";

const RESTRICTIONS = ["Vegetariano", "Vegano", "Sin gluten", "Sin lactosa", "Bajo en sodio", "Alto en proteína", "Bajo en azúcar"];

const toList = (s: string) =>
  s.split(",").map((x) => x.trim()).filter(Boolean).slice(0, 12);

export function PreferencesForm({
  initial,
  onSaved,
  onClose,
}: {
  initial: Preferences;
  onSaved: (p: Preferences) => void;
  onClose: () => void;
}) {
  const [restrictions, setRestrictions] = useState<string[]>(initial.restrictions ?? []);
  const [allergies, setAllergies] = useState((initial.allergies ?? []).join(", "));
  const [skill, setSkill] = useState<Preferences["skill"]>(initial.skill ?? "principiante");
  const [time, setTime] = useState(initial.time_minutes ?? 30);
  const [servings, setServings] = useState(initial.servings ?? 1);
  const [likes, setLikes] = useState(initial.likes ?? "");
  const [dislikes, setDislikes] = useState(initial.dislikes ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggle = (r: string) => setRestrictions((c) => (c.includes(r) ? c.filter((x) => x !== r) : [...c, r]));

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    const preferences: Preferences = {
      restrictions,
      allergies: toList(allergies),
      skill,
      time_minutes: time,
      servings,
      likes: likes.trim(),
      dislikes: dislikes.trim(),
    };
    const res = await fetch("/api/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ preferences }),
    });
    setSaving(false);
    if (!res.ok) return setError((await res.json().catch(() => ({}))).error ?? "No se pudo guardar.");
    onSaved(preferences);
  };

  const input = "w-full rounded-xl border border-line bg-paper px-3 py-2.5 outline-none focus:border-basil";

  return (
    <form onSubmit={save} className="rounded-3xl border border-line bg-paper p-5 shadow-soft sm:p-7">
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-semibold">Cuéntale a Sazón cómo comes</h2>
          <p className="text-sm text-muted">Lo usamos en el chat y en tu plan semanal. Puedes cambiarlo cuando quieras.</p>
        </div>
        <button type="button" onClick={onClose} className="rounded-full p-2 hover:bg-basil-100" aria-label="Cerrar preferencias">
          <X size={18} />
        </button>
      </div>

      <fieldset className="mb-5">
        <legend className="mb-2 text-sm font-semibold">Estilo de alimentación</legend>
        <div className="flex flex-wrap gap-2">
          {RESTRICTIONS.map((r) => (
            <button
              type="button"
              key={r}
              onClick={() => toggle(r)}
              aria-pressed={restrictions.includes(r)}
              className={`rounded-full border px-3 py-1.5 text-sm font-medium transition ${
                restrictions.includes(r) ? "border-basil bg-basil text-paper" : "border-line bg-cream hover:border-basil/50"
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-semibold">
          Alergias (separadas por coma)
          <input value={allergies} onChange={(e) => setAllergies(e.target.value)} placeholder="maní, mariscos" className={`${input} mt-1.5 font-normal`} />
        </label>
        <label className="block text-sm font-semibold">
          Nivel en la cocina
          <select value={skill} onChange={(e) => setSkill(e.target.value as Preferences["skill"])} className={`${input} mt-1.5 font-normal`}>
            <option value="principiante">Principiante</option>
            <option value="intermedio">Intermedio</option>
            <option value="avanzado">Avanzado</option>
          </select>
        </label>
        <label className="block text-sm font-semibold">
          Tiempo por comida: <span className="text-basil">{time} min</span>
          <input type="range" min={10} max={90} step={5} value={time} onChange={(e) => setTime(Number(e.target.value))} className="mt-3 w-full accent-basil" />
        </label>
        <label className="block text-sm font-semibold">
          Porciones
          <input type="number" min={1} max={8} value={servings} onChange={(e) => setServings(Number(e.target.value) || 1)} className={`${input} mt-1.5 font-normal`} />
        </label>
        <label className="block text-sm font-semibold">
          Me encanta…
          <input value={likes} onChange={(e) => setLikes(e.target.value)} maxLength={300} placeholder="comida mexicana, aguacate, picante" className={`${input} mt-1.5 font-normal`} />
        </label>
        <label className="block text-sm font-semibold">
          No me gusta…
          <input value={dislikes} onChange={(e) => setDislikes(e.target.value)} maxLength={300} placeholder="hígado, berenjena" className={`${input} mt-1.5 font-normal`} />
        </label>
      </div>

      {error && <p role="alert" className="mt-4 rounded-xl bg-tomato-100 px-4 py-2 text-sm text-tomato">{error}</p>}
      <div className="mt-6 flex justify-end gap-2">
        <Button type="button" variant="ghost" onClick={onClose}>Cancelar</Button>
        <Button type="submit" disabled={saving}>{saving ? "Guardando…" : "Guardar preferencias"}</Button>
      </div>
    </form>
  );
}
