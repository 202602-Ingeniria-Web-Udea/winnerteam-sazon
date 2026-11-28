"use client";

import { useEffect, useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

interface Stats {
  users: number;
  admins: number;
  conversations: number;
  messages: number;
  plans: number;
  messages_per_day: { day: string; count: number }[];
  top_users: { email: string; full_name: string | null; messages: number }[];
}

const BAR = "#3a7d44";
const WEEKDAY = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"];
const label = (iso: string) => {
  const d = new Date(`${iso}T12:00:00`);
  return `${WEEKDAY[d.getDay()]} ${d.getDate()}`;
};

export function StatsPanel() {
  const [data, setData] = useState<{ stats: Stats; provider: string; model: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin/stats")
      .then(async (r) => (r.ok ? setData(await r.json()) : setError((await r.json()).error)))
      .catch(() => setError("No se pudieron cargar las estadísticas."));
  }, []);

  if (error) return <p role="alert" className="rounded-2xl bg-tomato-100 px-4 py-3 text-tomato-700">{error}</p>;
  if (!data) return <div className="h-64 animate-pulse rounded-3xl bg-paper" role="status" aria-label="Cargando" />;

  const { stats } = data;
  const series = stats.messages_per_day.map((d) => ({ ...d, label: label(d.day) }));
  const tiles = [
    { k: "Usuarios", v: stats.users, sub: `${stats.admins} admin` },
    { k: "Conversaciones", v: stats.conversations },
    { k: "Mensajes", v: stats.messages },
    { k: "Planes semanales", v: stats.plans },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {tiles.map((t) => (
          <div key={t.k} className="rounded-3xl border border-line bg-paper p-5 shadow-soft">
            <p className="text-sm font-semibold text-muted">{t.k}</p>
            <p className="mt-1 font-display text-4xl font-semibold tabular-nums">{t.v.toLocaleString("es-CO")}</p>
            {t.sub && <p className="text-xs text-muted">{t.sub}</p>}
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="rounded-3xl border border-line bg-paper p-5 shadow-soft lg:col-span-2">
          <h2 className="font-display text-xl font-semibold">Mensajes por día</h2>
          <p className="mb-4 text-sm text-muted">Últimos 7 días (usuario + asistente)</p>
          <div className="h-64" aria-hidden>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={series} margin={{ top: 8, right: 8, left: -16, bottom: 0 }} barCategoryGap="28%">
                <CartesianGrid vertical={false} stroke="#e6dfd0" />
                <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: "#6b6f63", fontSize: 12 }} />
                <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fill: "#6b6f63", fontSize: 12 }} />
                <Tooltip
                  cursor={{ fill: "rgba(58,125,68,0.08)" }}
                  formatter={(v) => [`${v} mensajes`, ""]}
                  separator=""
                  contentStyle={{ borderRadius: 12, border: "1px solid #e6dfd0", background: "#fffdf8", color: "#1d261e" }}
                />
                <Bar dataKey="count" fill={BAR} radius={[4, 4, 0, 0]} maxBarSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <table className="sr-only">
            <caption>Mensajes por día</caption>
            <tbody>
              {series.map((d) => (
                <tr key={d.day}><th>{d.label}</th><td>{d.count}</td></tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="rounded-3xl border border-line bg-paper p-5 shadow-soft">
          <h2 className="font-display text-xl font-semibold">Usuarios más activos</h2>
          <p className="mb-4 text-sm text-muted">Por preguntas enviadas</p>
          {stats.top_users.length === 0 ? (
            <p className="text-sm text-muted">Aún no hay actividad.</p>
          ) : (
            <ol className="space-y-3">
              {stats.top_users.map((u, i) => (
                <li key={u.email} className="flex items-center gap-3 text-sm">
                  <span className="grid h-7 w-7 place-items-center rounded-full bg-basil-100 font-bold text-basil">{i + 1}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold">{u.full_name ?? u.email}</span>
                    <span className="block truncate text-xs text-muted">{u.email}</span>
                  </span>
                  <span className="font-semibold tabular-nums">{u.messages}</span>
                </li>
              ))}
            </ol>
          )}
          <div className="mt-6 rounded-2xl bg-cream p-3 text-xs text-muted">
            Proveedor: <b className="text-ink">{data.provider === "groq" ? "Groq" : "Simulado (mock)"}</b>
            <br />
            Modelo: <b className="text-ink">{data.model}</b>
          </div>
        </section>
      </div>
    </div>
  );
}
