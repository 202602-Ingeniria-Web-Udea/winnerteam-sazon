"use client";

import { useEffect, useState } from "react";

interface AdminUser {
  id: string;
  email: string;
  full_name: string | null;
  role: "ADMIN" | "USER";
  enabled: boolean;
  created_at: string;
  conversations: number;
  plans: number;
}

export function UsersTable({ currentUserId }: { currentUserId: string }) {
  const [users, setUsers] = useState<AdminUser[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    fetch("/api/admin/users")
      .then(async (r) => (r.ok ? setUsers((await r.json()).users) : setError((await r.json()).error)))
      .catch(() => setError("No se pudieron cargar los usuarios."));
  }, []);

  const changeRole = async (u: AdminUser, role: AdminUser["role"]) => {
    setBusy(u.id);
    setError(null);
    setNotice(null);
    const res = await fetch(`/api/admin/users/${u.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(null);
    if (!res.ok) return setError(data.error ?? "No se pudo cambiar el rol.");
    setUsers((list) => list?.map((x) => (x.id === u.id ? { ...x, role } : x)) ?? null);
    setNotice(`${u.full_name ?? u.email} ahora es ${role}.`);
  };

  const toggleEnabled = async (u: AdminUser) => {
    const enabled = !u.enabled;
    setBusy(u.id);
    setError(null);
    setNotice(null);
    const res = await fetch(`/api/admin/users/${u.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ enabled }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(null);
    if (!res.ok) return setError(data.error ?? "No se pudo cambiar el estado.");
    setUsers((list) => list?.map((x) => (x.id === u.id ? { ...x, enabled } : x)) ?? null);
    setNotice(`${u.full_name ?? u.email} ${enabled ? "puede volver a ingresar" : "fue desactivado y ya no puede ingresar"}.`);
  };

  if (!users && !error) return <div className="h-64 animate-pulse rounded-3xl bg-paper" role="status" aria-label="Cargando" />;
  const filtered = (users ?? []).filter((u) => `${u.email} ${u.full_name ?? ""}`.toLowerCase().includes(query.toLowerCase()));

  return (
    <section className="rounded-3xl border border-line bg-paper p-5 shadow-soft">
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <h2 className="mr-auto font-display text-xl font-semibold">Usuarios ({users?.length ?? 0})</h2>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar por nombre o correo"
          aria-label="Buscar usuarios"
          className="w-full rounded-full border border-line bg-cream px-4 py-2 text-sm outline-none focus:border-basil focus-visible:ring-2 focus-visible:ring-basil/30 sm:w-64"
        />
      </div>
      {error && <p role="alert" className="mb-3 rounded-xl bg-tomato-100 px-4 py-2 text-sm text-tomato-700">{error}</p>}
      {notice && <p role="status" className="mb-3 rounded-xl bg-basil-100 px-4 py-2 text-sm text-basil-700">{notice}</p>}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-line text-xs font-semibold text-muted">
            <tr>
              <th className="py-2 pr-3">Usuario</th>
              <th className="py-2 pr-3">Registro</th>
              <th className="py-2 pr-3 text-right">Conversaciones</th>
              <th className="py-2 pr-3 text-right">Planes</th>
              <th className="py-2 pr-3">Rol</th>
              <th className="py-2">Estado</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((u) => (
              <tr key={u.id} className="border-b border-line/60 last:border-0">
                <td className="py-3 pr-3">
                  <span className="block font-semibold">{u.full_name ?? "—"}{u.id === currentUserId && <span className="ml-2 text-xs text-muted">(tú)</span>}</span>
                  <span className="text-xs text-muted">{u.email}</span>
                </td>
                <td className="py-3 pr-3 text-muted">{new Date(u.created_at).toLocaleDateString("es-CO")}</td>
                <td className="py-3 pr-3 text-right tabular-nums">{u.conversations}</td>
                <td className="py-3 pr-3 text-right tabular-nums">{u.plans}</td>
                <td className="py-3">
                  <select
                    value={u.role}
                    disabled={busy === u.id || u.id === currentUserId}
                    onChange={(e) => changeRole(u, e.target.value as AdminUser["role"])}
                    aria-label={`Rol de ${u.email}`}
                    title={u.id === currentUserId ? "No puedes cambiar tu propio rol" : undefined}
                    className={`rounded-full border px-3 py-1.5 text-xs font-bold outline-none focus-visible:ring-2 focus-visible:ring-basil/40 disabled:opacity-60 ${
                      u.role === "ADMIN" ? "border-saffron bg-saffron/20" : "border-line bg-cream"
                    }`}
                  >
                    <option value="USER">Usuario</option>
                    <option value="ADMIN">Admin</option>
                  </select>
                </td>
                <td className="py-3">
                  <button
                    type="button"
                    onClick={() => toggleEnabled(u)}
                    disabled={busy === u.id || u.id === currentUserId}
                    aria-label={`${u.enabled ? "Desactivar" : "Activar"} ${u.email}`}
                    title={u.id === currentUserId ? "No puedes desactivar tu propia cuenta" : undefined}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition disabled:opacity-60 ${
                      u.enabled ? "border-line bg-paper hover:border-tomato/50 hover:text-tomato-700" : "border-tomato/40 bg-tomato-100 text-tomato-700 hover:border-basil/50"
                    }`}
                  >
                    <span aria-hidden className={`size-1.5 rounded-full ${u.enabled ? "bg-basil" : "bg-tomato"}`} />
                    {u.enabled ? "Activo" : "Desactivado"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
