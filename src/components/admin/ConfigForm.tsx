"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";

interface Config {
  system_prompt: string;
  model: string;
  temperature: number;
  max_tokens: number;
  updated_at?: string;
}

export function ConfigForm() {
  const [config, setConfig] = useState<Config | null>(null);
  const [saved, setSaved] = useState<Config | null>(null);
  const [defaults, setDefaults] = useState<Config | null>(null);
  const [models, setModels] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    fetch("/api/admin/config")
      .then(async (r) => {
        const data = await r.json();
        if (!r.ok) return setMsg({ ok: false, text: data.error });
        setConfig(data.config);
        setSaved(data.config);
        setDefaults(data.defaults);
        setModels(data.models);
      })
      .catch(() => setMsg({ ok: false, text: "No se pudo cargar la configuración." }));
  }, []);

  if (!config) return msg ? <p className="text-tomato-700">{msg.text}</p> : <div className="h-96 animate-pulse rounded-3xl bg-paper" />;

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    const res = await fetch("/api/admin/config", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        system_prompt: config.system_prompt,
        model: config.model,
        temperature: config.temperature,
        max_tokens: config.max_tokens,
      }),
    });
    const data = await res.json().catch(() => ({}));
    setSaving(false);
    if (!res.ok) return setMsg({ ok: false, text: data.error ?? "No se pudo guardar." });
    setConfig(data.config);
    setSaved(data.config);
    setMsg({ ok: true, text: "Configuración guardada. Las próximas respuestas del asistente ya la usan." });
  };

  const dirty =
    !!saved &&
    (saved.system_prompt !== config.system_prompt ||
      saved.model !== config.model ||
      saved.temperature !== config.temperature ||
      saved.max_tokens !== config.max_tokens);

  const field = "w-full rounded-xl border border-line bg-cream px-3 py-2.5 outline-none focus:border-basil focus-visible:ring-2 focus-visible:ring-basil/30";

  return (
    <form onSubmit={save} className="relative space-y-5 rounded-3xl border border-line bg-paper p-5 pb-0 sm:p-7 sm:pb-0">
      <div>
        <div className="mb-1.5 flex items-end justify-between gap-2">
          <label htmlFor="prompt" className="text-sm font-semibold">System Prompt</label>
          <button
            type="button"
            onClick={() => defaults && setConfig({ ...config, ...defaults })}
            className="text-xs font-semibold text-basil hover:underline"
          >
            Restaurar valores por defecto
          </button>
        </div>
        <textarea
          id="prompt"
          value={config.system_prompt}
          onChange={(e) => setConfig({ ...config, system_prompt: e.target.value })}
          rows={16}
          className={`${field} max-h-[60vh] font-mono text-sm leading-6`}
        />
        <p className="mt-1 text-xs text-muted">{config.system_prompt.length} / 8000 caracteres · Define identidad, dominio, comportamiento, límites y formato.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <label className="block text-sm font-semibold">
          Modelo (Groq)
          <select value={config.model} onChange={(e) => setConfig({ ...config, model: e.target.value })} className={`${field} mt-1.5 font-normal`}>
            {models.map((m) => <option key={m} value={m}>{m}</option>)}
          </select>
        </label>
        <label className="block text-sm font-semibold">
          Temperatura: <span className="text-basil">{config.temperature.toFixed(2)}</span>
          <input
            type="range" min={0} max={1.5} step={0.05}
            value={config.temperature}
            onChange={(e) => setConfig({ ...config, temperature: Number(e.target.value) })}
            className="mt-4 w-full accent-basil"
          />
        </label>
        <label className="block text-sm font-semibold">
          Máx. tokens de respuesta
          <input
            type="number" min={100} max={8000} step={100}
            value={config.max_tokens}
            onChange={(e) => setConfig({ ...config, max_tokens: Number(e.target.value) })}
            className={`${field} mt-1.5 font-normal`}
          />
        </label>
      </div>
      {msg && (
        <p role={msg.ok ? "status" : "alert"} className={`rounded-xl px-4 py-2 text-sm ${msg.ok ? "bg-basil-100 text-basil-700" : "bg-tomato-100 text-tomato-700"}`}>
          {msg.text}
        </p>
      )}
      <div className="sticky bottom-0 -mx-5 flex items-center justify-between gap-3 rounded-b-3xl border-t border-line bg-paper/95 px-5 py-4 backdrop-blur sm:-mx-7 sm:px-7">
        <p className="text-xs text-muted">
          {dirty ? (
            <span className="font-semibold text-ink">Cambios sin guardar</span>
          ) : config.updated_at ? (
            `Última actualización: ${new Date(config.updated_at).toLocaleString("es-CO")}`
          ) : (
            ""
          )}
        </p>
        <Button type="submit" disabled={saving}>{saving ? "Guardando…" : "Guardar configuración"}</Button>
      </div>
    </form>
  );
}
