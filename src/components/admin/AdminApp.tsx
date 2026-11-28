"use client";

import { useState } from "react";
import { BarChart3, Users, Bot } from "lucide-react";
import { StatsPanel } from "./StatsPanel";
import { UsersTable } from "./UsersTable";
import { ConfigForm } from "./ConfigForm";

const TABS = [
  { id: "stats", label: "Estadísticas", icon: BarChart3 },
  { id: "users", label: "Usuarios y roles", icon: Users },
  { id: "config", label: "Asistente", icon: Bot },
] as const;
type Tab = (typeof TABS)[number]["id"];

export function AdminApp({ currentUserId }: { currentUserId: string }) {
  const [tab, setTab] = useState<Tab>("stats");
  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        <p className="text-sm font-semibold tracking-wider text-tomato uppercase">Administración</p>
        <h1 className="font-display text-4xl font-semibold sm:text-5xl">Cocina central</h1>
        <div role="tablist" className="mt-6 mb-6 flex gap-1 overflow-x-auto border-b border-line">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={`-mb-px inline-flex shrink-0 items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition ${
                tab === id ? "border-basil text-basil" : "border-transparent text-muted hover:text-ink"
              }`}
            >
              <Icon size={16} /> {label}
            </button>
          ))}
        </div>
        {tab === "stats" && <StatsPanel />}
        {tab === "users" && <UsersTable currentUserId={currentUserId} />}
        {tab === "config" && <ConfigForm />}
      </div>
    </div>
  );
}
