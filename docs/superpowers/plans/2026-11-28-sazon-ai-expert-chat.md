# Sazón AI Expert Chat — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** App full stack de chat experto en cocina saludable con planificador semanal, auth/roles, admin y landing 3D, desplegada en Vercel.

**Architecture:** Next.js App Router con Route Handlers como backend; Supabase Auth (`@supabase/ssr`, cookies) + Postgres con RLS; capa `lib/ai` con proveedor Groq o mock; R3F para la landing.

**Tech Stack:** Next.js (latest, TS, App Router), React, Tailwind v4, @supabase/ssr + supabase-js, groq-sdk, zod, react-markdown + remark-gfm, @react-three/fiber + @react-three/drei + three, recharts, vitest.

**Spec:** `docs/superpowers/specs/2026-11-28-sazon-ai-expert-chat-design.md`

## Global Constraints

- Todo texto de UI y respuestas en español.
- `GROQ_API_KEY` y `SUPABASE_SERVICE_ROLE_KEY` solo en código de servidor (nunca `NEXT_PUBLIC_`, nunca en archivos importados por componentes cliente).
- Roles exactamente `'ADMIN' | 'USER'`; mensajes `'user' | 'assistant'`.
- Modelo por defecto `llama-3.3-70b-versatile`; contexto = últimos 20 mensajes.
- `AI_PROVIDER=mock|groq` (default `groq` si hay key, si no `mock`).
- Cada handler de `/api/*` valida sesión; `/api/admin/*` valida `role === 'ADMIN'` en servidor.
- Responsivo desde 360 px.

## Review Focus

1. USER que llama `/api/admin/*` o accede a una conversación ajena por id → 403/404, nunca datos.
2. Groq falla (429, timeout, key inválida) a mitad de stream → el mensaje del usuario queda guardado y la UI muestra error con reintentar.
3. Groq devuelve JSON del plan inválido o incompleto → un reintento, luego error amigable (no 500 crudo).
4. Admin intenta quitarse su propio rol ADMIN → rechazado (no queda la app sin admin).
5. Móvil / `prefers-reduced-motion` en la landing → fallback sin canvas pesado; login/registro siempre alcanzables.

---

### Task 1: Scaffold + Supabase schema

**Files:** create Next app in repo root; `supabase/migrations/0001_init.sql`; `.env.example`; `.gitignore`; `vitest.config.ts`.

- [ ] `npx create-next-app@latest` (TS, Tailwind, App Router, src/ dir, alias `@/*`), install deps, `git init`.
- [ ] Crear proyecto Supabase "sazon-ai-chat" (org existente) vía MCP; aplicar migración con tablas/RLS/trigger/`is_admin()` según spec §7; seed de `assistant_config` con prompt por defecto.
- [ ] Verificar con `list_tables` y `get_advisors` (security) sin errores críticos.
- [ ] Escribir `.env.local` (URL + anon key + service role desde dashboard/MCP; GROQ key la pega el usuario).
- [ ] Commit.

### Task 2: AI core (TDD)

**Files:** `src/lib/ai/prompts.ts`, `src/lib/ai/plan-schema.ts`, `src/lib/ai/provider.ts`, `src/lib/ai/groq.ts`, `src/lib/ai/mock.ts`, tests en `src/lib/ai/*.test.ts`.

**Produces:**
- `DEFAULT_SYSTEM_PROMPT: string`
- `buildSystemPrompt(base: string, prefs: Preferences | null): string`
- `buildContext(history: {role,content}[], limit = 20): ChatMsg[]`
- `PlanSchema` (zod) / `type WeekPlan`, `MealSchema`, `MEALS = ['breakfast','lunch','dinner']`, `DAYS` (Lunes..Domingo)
- `getProvider(): AIProvider` con `streamChat(opts): AsyncIterable<string>` y `completeJSON(opts): Promise<string>`
- `AIError` con `code: 'RATE_LIMIT'|'TIMEOUT'|'AUTH'|'UNKNOWN'` y `userMessage(code)` en español.

- [ ] Tests: `buildContext` recorta a 20 y conserva orden; `buildSystemPrompt` incluye alergias cuando existen y no añade bloque si `prefs` null; `PlanSchema` acepta plan de 7 días válido y rechaza día sin `dinner`; mock `streamChat` produce texto no vacío; `mapGroqError` 429→RATE_LIMIT.
- [ ] Implementar; `npx vitest run` PASS; commit.

### Task 3: Supabase clients, middleware, auth pages

**Files:** `src/lib/supabase/{client,server,admin}.ts`, `src/lib/auth.ts` (`requireUser()`, `requireAdmin()` → `{user, profile}` o lanza `HttpError(401|403)`), `src/middleware.ts`, `src/app/(auth)/login/page.tsx`, `register/page.tsx`, `src/app/auth/actions.ts` (signIn/signUp/signOut server actions).

- [ ] Middleware: redirige sin sesión desde `/chat|/planner|/admin` a `/login?next=`; USER en `/admin` → `/chat`; con sesión en `/login|/register` → `/chat`.
- [ ] Test unitario de `requireAdmin` con perfil USER → 403.
- [ ] Verificar manualmente registro + login + logout en dev; commit.

### Task 4: Conversations + chat API

**Files:** `src/app/api/conversations/route.ts`, `[id]/route.ts`, `src/app/api/chat/route.ts`, `src/lib/http.ts` (`jsonError`, `HttpError`).

- [ ] `/api/chat`: valida dueño de conversación (404 si ajena), inserta msg user, carga config + prefs + historial, stream `text/plain` desde provider, al terminar inserta assistant msg y actualiza `updated_at`; si es el primer mensaje, título = primeras 6 palabras. En error: responde JSON `{error, code}` con status 429/504/500 (Review Focus 2).
- [ ] Verificar con curl autenticado (cookie) o desde UI; commit.

### Task 5: Chat UI

**Files:** `src/app/(app)/layout.tsx` (nav: Chat, Planificador, Admin si ADMIN, Salir), `src/app/(app)/chat/page.tsx`, `chat/[id]/page.tsx`, `src/components/chat/{Sidebar,MessageList,Composer,SuggestionChips}.tsx`.

- [ ] Sidebar: listar, nueva, renombrar, eliminar con confirmación; colapsable en móvil.
- [ ] Mensajes en Markdown; streaming incremental; indicador "Sazón está cocinando…"; banner de error con "Reintentar".
- [ ] Chips: "¿Qué desayuno rápido hago hoy?", "Tengo pollo, arroz y espinaca", "Cena ligera en 15 min", "Sustituto del huevo".
- [ ] Verificar en navegador; commit.

### Task 6: Preferencias + Planificador

**Files:** `src/app/api/profile/route.ts`, `src/app/api/planner/route.ts`, `src/app/api/planner/[id]/regenerate/route.ts`, `src/lib/planner.ts` (`weekStart(date): string` lunes ISO, `collectRecentDishes`, `shoppingList(plan): {item,count}[]`), `src/app/(app)/planner/page.tsx`, `src/components/planner/*`.

- [ ] Tests: `weekStart('2026-11-29')` → `'2026-11-23'`; `shoppingList` agrupa ingredientes repetidos insensible a mayúsculas.
- [ ] POST genera con `completeJSON` + `PlanSchema`, 1 reintento (Review Focus 3), upsert por `(user_id, week_start)`; regenerate reemplaza una comida evitando platos ya presentes.
- [ ] UI: formulario de preferencias, grilla 7×3 (scroll horizontal en móvil), "Otra idea", "Ver receta en el chat" (crea conversación con prompt de la receta), lista de compras, selector de semanas anteriores.
- [ ] Verificar; commit.

### Task 7: Admin

**Files:** `src/app/api/admin/{stats,users,users/[id],config}/route.ts`, `src/app/(app)/admin/page.tsx`, `src/components/admin/{StatsPanel,UsersTable,ConfigForm}.tsx`.

- [ ] Stats: total usuarios, conversaciones, mensajes, planes; mensajes por día últimos 7 días (recharts); top 5 usuarios por mensajes.
- [ ] Users: lista (email vía service role `auth.admin.listUsers`, nombre, rol, fecha); PATCH rol; rechaza auto-degradación con 400 (Review Focus 4).
- [ ] Config: editar system prompt, modelo (select de modelos Groq), temperatura 0–1.5, max_tokens; botón "restaurar por defecto".
- [ ] Verificar que USER recibe 403 en cada `/api/admin/*` (Review Focus 1); commit.

### Task 8: Landing 3D parallax

**Files:** `src/app/page.tsx`, `src/components/landing/{Hero,IngredientScene,ingredients.tsx,Sections}.tsx`.

- [ ] Ingredientes low-poly procedurales (tomate, aguacate, limón, albahaca, huevo, ají, champiñón, ajo, zanahoria) con `flatShading`; capas de profundidad con parallax por scroll y mouse; `Float` de drei.
- [ ] `dynamic(..., {ssr:false})`; móvil: menos objetos, `dpr={[1,1.5]}`; `prefers-reduced-motion` → sin animación (Review Focus 5).
- [ ] Secciones: problema, cómo funciona (chat / planificador / lista de compras), CTA registro.
- [ ] Verificar visualmente con screenshot desktop y 390 px; commit.

### Task 9: Docs, pruebas, despliegue

**Files:** `README.md`, `docs/ARQUITECTURA.md`, `docs/PRUEBAS.md`, `docs/evidencias/*.png`.

- [ ] `npm run build` sin errores; `npx vitest run` PASS.
- [ ] Crear cuentas demo, promover admin por SQL.
- [ ] Ejecutar las 12 preguntas reales y registrar respuestas y evaluación.
- [ ] Repo GitHub + push; Vercel project con env vars; deploy; smoke test E2E en la URL pública (registro, chat, historial, planner, admin) con capturas.
- [ ] Actualizar Site URL / redirect URLs de Supabase Auth al dominio de Vercel.
