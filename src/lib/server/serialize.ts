import "server-only";

// Formas JSON que consume la interfaz (snake_case, fechas ISO).
export const conversationJSON = (c: { id: string; title: string; createdAt: Date; updatedAt: Date }) => ({
  id: c.id,
  title: c.title,
  created_at: c.createdAt.toISOString(),
  updated_at: c.updatedAt.toISOString(),
});

export const messageJSON = (m: { id: string; role: "user" | "assistant"; content: string; createdAt?: Date }) => ({
  id: m.id,
  role: m.role,
  content: m.content,
  ...(m.createdAt ? { created_at: m.createdAt.toISOString() } : {}),
});

export const planJSON = (p: { id: string; weekStart: Date; plan: unknown; updatedAt: Date }) => ({
  id: p.id,
  week_start: p.weekStart.toISOString().slice(0, 10),
  plan: p.plan,
  updated_at: p.updatedAt.toISOString(),
});

/** "2026-11-23" → Date a medianoche UTC (columna @db.Date). */
export const dateOnly = (iso: string) => new Date(`${iso}T00:00:00.000Z`);
