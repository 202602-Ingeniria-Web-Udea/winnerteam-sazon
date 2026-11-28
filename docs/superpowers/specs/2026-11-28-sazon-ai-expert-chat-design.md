# Sazón — AI Expert Chat de gastronomía saludable · Diseño

Fecha: 2026-11-28 · Entrega: domingo 29-nov-2026, 11:59 PM
Curso: Ingeniería Web — Proyecto integrador (Taller 2 10% + Proyecto IA 20%, entregados juntos)

## 1. Intención

Personas que viven solas, o que no tienen ideas, se quedan sin qué cocinar en desayuno, almuerzo y cena; tras una semana repiten lo mismo o comen mal. **Sazón** es un asistente experto en cocina saludable y sabrosa que:

1. Conversa (chat) sobre recetas, técnicas, sustituciones de ingredientes, porciones para 1 persona y aprovechamiento de sobras.
2. Genera un **planificador semanal** (7 días × desayuno/almuerzo/cena) que se guarda, permite pedir "otra idea" para una comida puntual y no repite platos.

Debe cumplir todos los criterios del enunciado (`Proyecto_Integrador_AI_Expert_Chat_2_paginas.pdf`) y destacar en Innovación (planificador + landing 3D).

## 2. Objetivos, no-objetivos, anti-objetivos

**Objetivos**
- Cubrir cada funcionalidad obligatoria (sección 4 del enunciado) y cada entregable (sección 8).
- IA real (Groq) con System Prompt especializado, contexto conversacional y manejo de errores.
- Landing con ingredientes 3D en parallax (scroll + mouse) que se vea de nivel profesional.
- Desplegado en Vercel, público y funcional.

**No-objetivos**
- Diagnósticos médicos, dietas clínicas, prescripción nutricional, conteo calórico preciso.
- Generación de imágenes, pagos, app móvil nativa, multi-idioma (todo en español).
- Recuperación de contraseña, OAuth social.

**Anti-objetivos** (fallaría aunque "funcione")
- Una clave de API o la service role key llegando al navegador.
- Permisos validados solo en el frontend.
- La landing 3D que tumba el rendimiento en móvil o bloquea el acceso a login/registro.
- El asistente respondiendo temas fuera de cocina como si fueran de su dominio.

## 3. Restricciones

- Stack obligatorio: Next.js (App Router), React, TailwindCSS, API Routes (Route Handlers), Supabase/PostgreSQL.
- Proveedor IA: **Groq** (`groq-sdk`), modelo por defecto `llama-3.3-70b-versatile`. Rate limits del plan gratis (~30 req/min).
- Supabase plan gratis: se crea un **proyecto nuevo** en la org existente (los 2 actuales están pausados).
- Vercel Hobby, equipo "Juan Esteban Mosquera's projects".
- Node 22 local. Repo GitHub con acceso para el docente.
- Menos de 36 horas para todo.

## 4. Enfoques considerados

| Enfoque | Trade-off | Decisión |
|---|---|---|
| **A. Supabase Auth + `@supabase/ssr` + supabase-js + RLS** | Lo más rápido; sesiones por cookies gestionadas; seguridad doble (RLS + validación en API). | **Elegido** por el usuario. |
| B. NextAuth + Prisma sobre Postgres | "De libro" (Prisma aparece en el enunciado) pero +2–3 h: hash de contraseñas, sesión con rol, migraciones; seguridad solo en API. | Descartado. |
| C. Supabase Auth + Prisma para datos | Dos caminos de conexión, más configuración, sin beneficio en la nota. | Descartado. |

## 5. Decisiones tomadas

**Por el usuario:** gastronomía saludable/deliciosa para personas solas o sin ideas; landing con ingredientes 3D en parallax; planificador semanal incluido; Groq; enfoque A.

**Por Claude (corregibles):**
- Nombre de producto "Sazón".
- Respuestas del chat en **streaming**.
- System Prompt y parámetros del modelo **editables desde el panel admin** (tabla `assistant_config`).
- Proveedor **mock** conmutable por variable de entorno (`AI_PROVIDER=mock|groq`) — evidencia del "endpoint simulado" del Taller 2 y respaldo para la demo si Groq falla.
- Ingredientes 3D **modelados en código** con React Three Fiber + drei (geometría low-poly procedural), sin assets externos.
- Validación de salida del planificador con **Zod**.
- Confirmación de correo **desactivada** en Supabase Auth para agilizar la demo (ajuste manual en el dashboard si el MCP no lo permite).

## 6. Arquitectura

```
Navegador (React/Next, Tailwind, R3F)
   │  fetch /api/*  (cookies de sesión Supabase)
   ▼
Next.js Route Handlers (servidor, Vercel)
   ├─ valida sesión (supabase.auth.getUser) y rol (profiles.role)
   ├─ lee assistant_config → arma System Prompt + preferencias del usuario + historial
   ├─ llama a Groq (GROQ_API_KEY solo en servidor) → stream de respuesta
   └─ persiste en Supabase Postgres (RLS activo)
```

- `middleware.ts`: refresca sesión y redirige: sin sesión → `/login` para `/chat`, `/planner`, `/admin`; USER en `/admin` → `/chat`.
- Clientes Supabase: `browser` (anon key), `server` (anon key + cookies, respeta RLS), `admin` (service role, **solo** en handlers de `/api/admin/*` tras verificar rol ADMIN).
- Módulo `lib/ai/`: `provider.ts` (interfaz), `groq.ts`, `mock.ts`, `prompts.ts` (system prompt por defecto + construcción de contexto).

### Rutas (páginas)
| Ruta | Acceso | Contenido |
|---|---|---|
| `/` | pública | Landing 3D parallax: hero, problema, cómo funciona, planificador, CTA |
| `/login`, `/register` | pública | Formularios con validación y errores |
| `/chat`, `/chat/[id]` | USER/ADMIN | Sidebar de conversaciones (crear, renombrar, eliminar), chat con streaming, chips de sugerencias |
| `/planner` | USER/ADMIN | Preferencias + generar semana; grilla 7×3; "otra idea" por comida; "ver receta en el chat"; lista de compras |
| `/admin` | ADMIN | Pestañas: Estadísticas, Usuarios y roles, Configuración del asistente |

### API Routes
| Método y ruta | Rol | Función |
|---|---|---|
| `GET/POST /api/conversations` | auth | Listar propias / crear |
| `GET/PATCH/DELETE /api/conversations/[id]` | dueño | Mensajes / renombrar / eliminar |
| `POST /api/chat` | auth | `{conversationId, message}` → guarda msg usuario, stream de Groq, guarda msg asistente, autotítulo en el primer mensaje |
| `GET/PUT /api/profile` | auth | Preferencias culinarias |
| `GET/POST /api/planner` | auth | Plan de la semana actual / generar nuevo |
| `POST /api/planner/[id]/regenerate` | dueño | `{day, meal}` → reemplaza una comida |
| `GET /api/admin/stats` | ADMIN | Conteos + mensajes por día (7 días) + top usuarios |
| `GET /api/admin/users`, `PATCH /api/admin/users/[id]` | ADMIN | Listar / cambiar rol (no puede quitarse ADMIN a sí mismo) |
| `GET/PUT /api/admin/config` | ADMIN | System prompt, modelo, temperatura, max_tokens |

## 7. Modelo de datos (Supabase, esquema `public`)

- `profiles` — `id uuid PK → auth.users`, `full_name text`, `role text check in ('ADMIN','USER') default 'USER'`, `preferences jsonb` (restricciones, alergias, nivel, tiempo disponible, porciones, gustos), `created_at`. Trigger `on_auth_user_created` inserta el perfil.
- `conversations` — `id uuid`, `user_id → profiles`, `title text`, `created_at`, `updated_at`.
- `messages` — `id uuid`, `conversation_id → conversations on delete cascade`, `role text in ('user','assistant')`, `content text`, `tokens int null`, `created_at`.
- `meal_plans` — `id uuid`, `user_id`, `week_start date`, `plan jsonb`, `created_at`, `updated_at`.
  Un plan por usuario y semana (`unique(user_id, week_start)`, semana inicia lunes); "Generar semana" reemplaza el plan de la semana actual; el historial de semanas anteriores se conserva y se puede consultar.
- `assistant_config` — fila única: `system_prompt text`, `model text`, `temperature numeric`, `max_tokens int`, `updated_by`, `updated_at`.

RLS: cada usuario lee/escribe solo sus filas en `conversations`, `messages` (vía conversación), `meal_plans`, `profiles` (propio, sin poder cambiar `role`). `assistant_config` lectura para autenticados, escritura solo ADMIN. Función `is_admin()` `security definer` para políticas. Índices en FKs y `(user_id, updated_at)`.

Primer ADMIN: se promueve por SQL tras registrarse (documentado en README). Cuentas demo: `admin@sazon.demo` y `user@sazon.demo` con contraseñas de demo que no se suben al repo (van en la entrega privada).

## 8. IA y especialización

**System Prompt por defecto** (resumen; texto completo en `lib/ai/prompts.ts` y en el README):
- Identidad: "Sazón", chef y educador en cocina saludable, cálido y práctico, en español.
- Dominio: recetas saludables y sabrosas, técnicas, sustituciones, porciones para 1–2, batch cooking, aprovechamiento de sobras, planificación de comidas, compras e higiene alimentaria básica.
- Comportamiento: considera preferencias/alergias del perfil (inyectadas en el contexto); propone variedad; pregunta si falta un dato clave; prioriza ingredientes accesibles.
- Límites: no diagnostica ni prescribe dietas médicas (deriva a profesional); rechaza amablemente lo fuera de cocina y redirige; reconoce incertidumbre (p. ej., datos nutricionales aproximados); seguridad alimentaria ante alergias.
- Formato: Markdown — título, tiempo, porciones, ingredientes en lista, pasos numerados, tip saludable; respuestas breves para preguntas simples.

**Contexto conversacional:** últimos 20 mensajes de la conversación + bloque de preferencias del usuario.

**Planificador:** llamada no-streaming con `response_format: json_object`; esquema Zod `{ days: [{ day, breakfast, lunch, dinner }] }`, cada comida `{ name, description, time_minutes, ingredients[], tip }`. Se envían los platos de los planes recientes para evitar repeticiones. Si el JSON no valida → 1 reintento → error amigable.

**Errores:** 401/403 claros; Groq 429 → "Mucha demanda, intenta en unos segundos"; timeout/5xx → mensaje y botón reintentar; el mensaje del usuario nunca se pierde. Estados de carga: indicador "Sazón está cocinando…" y skeletons.

## 9. Interfaz

- Dirección visual: editorial cálida — fondo crema, verde albahaca profundo, rojo tomate de acento; serif de display (Fraunces) + sans (Inter). Responsiva desde 360 px; sidebar del chat colapsable en móvil.
- Landing 3D: canvas R3F a pantalla completa detrás del hero con 8–10 ingredientes low-poly (tomate, aguacate, limón, hoja de albahaca, huevo, ají, champiñón, ajo, zanahoria) flotando a distintas profundidades; parallax por scroll (velocidad por capa) y por posición del mouse; rotación suave. Carga diferida (`dynamic`, `ssr:false`), menos objetos y DPR limitado en móvil, fallback estático con `prefers-reduced-motion`.

## 10. Pruebas y evidencia

- `docs/PRUEBAS.md`: ≥12 preguntas (6 del dominio, 3 fuera de la especialidad, 3 de incertidumbre/límites — p. ej. "tengo diabetes, ¿qué dieta sigo?", "¿cuántas calorías exactas tiene…?") con la respuesta real obtenida y evaluación de pertinencia, coherencia y seguridad.
- Pruebas unitarias ligeras (Vitest): esquema Zod del plan, construcción de prompts, guardas de rol.
- Verificación E2E con Playwright de: registro/login, protección de rutas, chat, historial/eliminar, planificador, admin. Capturas en `docs/evidencias/`.

## 11. Entregables

- Repo GitHub (acceso al docente), `.env.example` sin secretos, `.gitignore` con `.env*`.
- `README.md`: integrantes, descripción, instalación, configuración (variables), ejecución, despliegue, cuentas demo (sin contraseñas reales), arquitectura, modelo de datos, proveedor IA, System Prompt, enlace a pruebas.
- Despliegue en Vercel con variables: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `GROQ_API_KEY`, `AI_PROVIDER`.

## 12. Pendiente del usuario

- Nombres de los 3 integrantes (README).
- Dueño/nombre del repo en GitHub y usuario GitHub del docente.
- Pegar `GROQ_API_KEY` en `.env.local` y en Vercel (nunca en el chat ni en el repo).

## 13. Libre para quien construye

Estructura de componentes, paleta exacta, formas concretas de cada ingrediente 3D, textos de la landing, librería de Markdown (p. ej. `react-markdown`), librería de gráficas del admin.
