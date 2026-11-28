"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, MessageSquare, Pencil, Plus, Trash2, X } from "lucide-react";
import type { ConversationItem } from "@/lib/chat-types";

interface Props {
  conversations: ConversationItem[];
  activeId: string | null;
  open: boolean;
  onClose: () => void;
  onNew: () => void;
  onDelete: (id: string) => void;
  onRename: (id: string, title: string) => void;
}

function groupLabel(iso: string) {
  const d = new Date(iso);
  const days = Math.floor((Date.now() - d.getTime()) / 86_400_000);
  if (days < 1) return "Hoy";
  if (days < 2) return "Ayer";
  if (days < 7) return "Esta semana";
  return "Anteriores";
}

export function Sidebar({ conversations, activeId, open, onClose, onNew, onDelete, onRename }: Props) {
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [confirming, setConfirming] = useState<string | null>(null);

  const groups = conversations.reduce<Record<string, ConversationItem[]>>((acc, c) => {
    (acc[groupLabel(c.updated_at)] ??= []).push(c);
    return acc;
  }, {});

  const commit = (id: string) => {
    const t = draft.trim();
    if (t) onRename(id, t.slice(0, 120));
    setEditing(null);
  };

  return (
    <>
      {open && <div className="fixed inset-0 z-30 bg-ink/30 md:hidden" onClick={onClose} aria-hidden />}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-line bg-paper transition-transform md:static md:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
        aria-label="Historial de conversaciones"
      >
        <div className="flex items-center gap-2 p-3">
          <button
            onClick={onNew}
            className="flex flex-1 items-center justify-center gap-2 rounded-full border border-line bg-paper px-4 py-2.5 text-sm font-semibold text-ink hover:border-basil/50 hover:bg-basil-100/50"
          >
            <Plus size={16} /> Nueva conversación
          </button>
          <button onClick={onClose} className="rounded-full p-2 hover:bg-basil-100 md:hidden" aria-label="Cerrar">
            <X size={18} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-2 pb-4">
          {conversations.length === 0 && (
            <p className="px-3 py-6 text-center text-sm text-muted">Aún no tienes conversaciones. ¡Pregunta lo que quieras cocinar!</p>
          )}
          {Object.entries(groups).map(([label, items]) => (
            <div key={label} className="mt-3">
              <p className="px-3 pb-1 text-xs font-semibold text-muted">{label}</p>
              <ul>
                {items.map((c) => (
                  <li key={c.id} className="group relative">
                    {editing === c.id ? (
                      <div className="flex items-center gap-1 px-2 py-1">
                        <input
                          autoFocus
                          value={draft}
                          onChange={(e) => setDraft(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") commit(c.id);
                            if (e.key === "Escape") setEditing(null);
                          }}
                          className="min-w-0 flex-1 rounded-lg border border-basil bg-paper px-2 py-1.5 text-sm outline-none"
                          aria-label="Nuevo título"
                        />
                        <button onClick={() => commit(c.id)} className="rounded p-1.5 text-basil hover:bg-basil-100" aria-label="Guardar título">
                          <Check size={15} />
                        </button>
                      </div>
                    ) : confirming === c.id ? (
                      <div className="flex items-center gap-2 rounded-xl bg-tomato-100 px-3 py-2 text-sm">
                        <span className="flex-1 text-tomato-700">¿Eliminar?</span>
                        <button onClick={() => { setConfirming(null); onDelete(c.id); }} className="rounded-full bg-tomato px-2.5 py-1 text-xs font-bold text-paper">
                          Sí
                        </button>
                        <button onClick={() => setConfirming(null)} className="rounded-full px-2.5 py-1 text-xs font-bold text-ink hover:bg-paper">
                          No
                        </button>
                      </div>
                    ) : (
                      <Link
                        href={`/chat/${c.id}`}
                        onClick={onClose}
                        className={`flex items-center gap-2 rounded-xl py-2 pr-16 pl-3 text-sm transition ${
                          c.id === activeId ? "bg-basil-100 font-semibold" : "hover:bg-cream"
                        }`}
                      >
                        <MessageSquare size={14} className="shrink-0 text-muted" />
                        <span className="truncate">{c.title}</span>
                      </Link>
                    )}
                    {editing !== c.id && confirming !== c.id && (
                      <div className="absolute top-1/2 right-2 flex -translate-y-1/2 gap-0.5 opacity-100 md:opacity-0 md:group-hover:opacity-100 md:focus-within:opacity-100">
                        <button
                          onClick={() => { setEditing(c.id); setDraft(c.title); }}
                          className="rounded p-1.5 text-muted hover:bg-paper hover:text-ink"
                          aria-label={`Renombrar ${c.title}`}
                        >
                          <Pencil size={13} />
                        </button>
                        <button
                          onClick={() => setConfirming(c.id)}
                          className="rounded p-1.5 text-muted hover:bg-paper hover:text-tomato-700"
                          aria-label={`Eliminar ${c.title}`}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </aside>
    </>
  );
}
