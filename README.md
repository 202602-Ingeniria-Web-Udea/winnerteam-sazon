# Sazón — AI Expert Chat de cocina saludable

Asistente de inteligencia artificial especializado en **gastronomía saludable y deliciosa** para personas que viven solas o que se quedan sin ideas de qué cocinar en el desayuno, el almuerzo y la cena. Además del chat experto, incluye un **planificador semanal** (7 días × 3 comidas) generado por IA según las preferencias del usuario, con "otra idea" por comida y lista de compras.

Proyecto integrador de **Ingeniería Web** (Taller 2 + Proyecto de IA) · Docente: Juan Pablo Arango.

- **Aplicación desplegada:** _URL_DE_VERCEL_
- **Pruebas del asistente:** [docs/PRUEBAS.md](docs/PRUEBAS.md)
- **Evidencias (capturas):** [docs/evidencias/](docs/evidencias/)

## Integrantes

| Nombre | Rol |
|---|---|
| _Integrante 1_ | |
| _Integrante 2_ | |
| _Integrante 3_ | |

## Funcionalidades

| Área | Qué incluye |
|---|---|
| **Landing** | Héroe con ingredientes 3D low-poly modelados en código (React Three Fiber) con parallax por scroll y mouse; versión ligera en móvil y estática con `prefers-reduced-motion`. |
| **Autenticación** | Registro, inicio y cierre de sesión con Supabase Auth (cookies httpOnly vía `@supabase/ssr`), protección de rutas en `proxy.ts` y validación en cada API. |
| **Roles** | `ADMIN` y `USER`. Validados en el servidor (`requireRole`) y en la base de datos (RLS + funciones con chequeo `is_admin()`). |
| **Chat** | Crear, renombrar y eliminar conversaciones; historial agrupado por fecha; respuestas en streaming con Markdown; contexto de los últimos 20 mensajes; sugerencias según la hora; estados de carga y errores con "Reintentar". |
| **Especialización** | System Prompt con identidad, dominio, comportamiento, límites y formato; preferencias del usuario (alergias, restricciones, tiempo, porciones) inyectadas en el contexto. |
| **Planificador** | Genera 21 comidas sin repetir (JSON validado con Zod, reintento automático), "otra idea" por comida, "ver receta en el chat", lista de compras agrupada y navegación por semanas. |
| **Administración** | Estadísticas generales (usuarios, conversaciones, mensajes, planes, mensajes por día, usuarios más activos), gestión de usuarios y roles, configuración del asistente (System Prompt, modelo, temperatura, máx. tokens). |
| **Modo simulado** | `AI_PROVIDER=mock` responde sin llamar a ningún modelo (endpoint simulado del Taller 2 y respaldo para demos). |

## Tecnologías

- **Next.js 16** (App Router, Route Handlers, Server Actions, `proxy.ts`) · **React 19** · **TypeScript**
- **TailwindCSS 4**
- **Supabase**: PostgreSQL + Auth + Row Level Security
- **Groq** (`groq-sdk`) como proveedor de IA · modelo por defecto `openai/gpt-oss-120b`
- **Zod** (validación), **react-markdown**, **Recharts**, **Three.js / React Three Fiber / drei**
- **Vitest** (pruebas unitarias) · **Vercel** (despliegue)

## Arquitectura

```mermaid
flowchart LR
  U[Usuario] --> UI["Interfaz web<br/>Next.js + React + Tailwind"]
  UI -- "fetch /api/* (cookie de sesión)" --> API["API Routes de Next.js<br/>requireRole + Zod"]
  API -- "System Prompt + preferencias + historial" --> G["Groq<br/>openai/gpt-oss-120b"]
  G -- "stream de tokens" --> API
  API -- "supabase-js (RLS)" --> DB[("Supabase PostgreSQL")]
  API -- "respuesta en streaming" --> UI
  P["proxy.ts"] -. "refresca sesión / protege /chat /planner /admin" .-> UI
```

Flujo de una pregunta: **Usuario → Interfaz → `POST /api/chat` → Groq → respuesta en streaming al usuario**, y el mensaje y la respuesta se guardan en Supabase.

1. `POST /api/chat` valida la sesión y el cuerpo (Zod) y comprueba que la conversación pertenezca al usuario (RLS: si no, 404).
2. Guarda el mensaje del usuario, carga la configuración del asistente (`assistant_config`), las preferencias del perfil y los últimos 20 mensajes.
3. Llama a Groq con streaming. El primer fragmento se lee antes de responder: si el proveedor falla de entrada, se devuelve un error HTTP claro (429, 503, 504…); si falla a mitad, se envía un marcador de error y el cliente muestra "Reintentar".
4. Al terminar, guarda la respuesta del asistente y actualiza el título y la fecha de la conversación.

La clave de Groq solo existe en el servidor (`GROQ_API_KEY`, sin prefijo `NEXT_PUBLIC_`). El navegador nunca habla con el proveedor de IA.

### Estructura

```
src/
  proxy.ts                      # sesión + protección de rutas (antes "middleware")
  app/
    page.tsx                    # landing 3D
    (auth)/login, register      # formularios + server actions (app/auth/actions.ts)
    (app)/chat, planner, admin  # áreas protegidas
    api/
      chat/                     # IA en streaming
      conversations/[id]/       # CRUD de conversaciones
      planner/[id]/regenerate/  # plan semanal y "otra idea"
      profile/                  # preferencias
      admin/stats|users|config  # solo ADMIN
  lib/
    ai/        prompts.ts (System Prompt), provider.ts, groq.ts, mock.ts, plan-schema.ts, errors.ts
    supabase/  client.ts, server.ts, proxy.ts
    auth.ts, roles.ts, planner.ts, http.ts
  components/  landing/ (3D), chat/, planner/, admin/, ui/
supabase/migrations/            # esquema, RLS, funciones y datos iniciales
```

## Modelo de datos

```mermaid
erDiagram
  auth_users ||--|| profiles : "trigger on_auth_user_created"
  profiles ||--o{ conversations : tiene
  conversations ||--o{ messages : contiene
  profiles ||--o{ meal_plans : tiene
  profiles |o--o{ assistant_config : "updated_by"

  profiles {
    uuid id PK
    text email
    text full_name
    text role "ADMIN | USER"
    jsonb preferences
    timestamptz created_at
  }
  conversations {
    uuid id PK
    uuid user_id FK
    text title
    timestamptz created_at
    timestamptz updated_at
  }
  messages {
    uuid id PK
    uuid conversation_id FK
    text role "user | assistant"
    text content
    timestamptz created_at
  }
  meal_plans {
    uuid id PK
    uuid user_id FK
    date week_start "único por usuario"
    jsonb plan
    timestamptz updated_at
  }
  assistant_config {
    int id PK "fila única"
    text system_prompt
    text model
    numeric temperature
    int max_tokens
  }
```

**Seguridad en la base de datos**
- RLS activo en todas las tablas: cada usuario solo ve y modifica sus conversaciones, mensajes, planes y su perfil.
- El usuario no puede cambiar su propio `role` (solo tiene privilegio de `UPDATE` sobre `full_name` y `preferences`).
- `assistant_config`: lectura para usuarios autenticados, escritura solo para ADMIN.
- Funciones de administración `admin_stats()`, `admin_users()` y `admin_set_role()`: `SECURITY DEFINER` con verificación `private.is_admin()` al inicio. Un admin no puede quitarse su propio rol.
- El rol `anon` no tiene acceso a ninguna tabla.

## Proveedor de IA

- **Groq** mediante `groq-sdk`, desde el servidor.
- Modelo por defecto `openai/gpt-oss-120b`; alternativas configurables desde el panel de admin: `openai/gpt-oss-20b` y `qwen/qwen3.8-27b`.
- Chat: streaming, temperatura 0.7, 1500 tokens máximos (editables).
- Planificador: `response_format: json_object`, validación con Zod y un reintento si la salida no cumple el esquema.
- Manejo de errores: 429 (alta demanda), 401/403 (configuración), timeout y respuestas vacías se traducen a mensajes claros en español.

## System Prompt

El texto completo está en [`src/lib/ai/prompts.ts`](src/lib/ai/prompts.ts) y se guarda en `assistant_config`, donde el ADMIN puede editarlo. Su estructura:

| Sección | Contenido |
|---|---|
| **Identidad** | "Sazón", chef y educador en cocina saludable y deliciosa; español, cálido y práctico; porciones para 1–2 personas e ingredientes accesibles en Latinoamérica. |
| **Dominio** | Recetas, técnicas, sustituciones, ideas con lo que hay en la nevera, sobras, planificación de comidas, compras, conservación, educación nutricional general e higiene alimentaria. |
| **Límites** | No diagnostica ni prescribe dietas terapéuticas (deriva a un profesional); rechaza amablemente lo que está fuera de la cocina y redirige; reconoce incertidumbre (calorías aproximadas); nunca incluye alérgenos declarados; no inventa fuentes. |
| **Comportamiento** | Respeta las preferencias del usuario, propone variedad y hace como máximo una pregunta breve si falta un dato clave, ofreciendo una idea mientras tanto. |
| **Formato** | Markdown: título con emoji, ⏱️ tiempo y 🍽️ porciones, ingredientes en lista, pasos numerados y "Tip saludable"; respuestas breves para preguntas simples. |

A este texto se le agrega en cada solicitud un bloque **"Preferencias del usuario"** (restricciones, alergias, nivel, tiempo, porciones, gustos).

## Instalación y ejecución local

Requisitos: Node.js 20.9+ (probado con 22), una cuenta de Supabase y una API key de Groq.

```bash
git clone <URL_DEL_REPO> sazon && cd sazon
npm install
cp .env.example .env.local   # completar las variables
npm run dev                  # http://localhost:3000
```

### Variables de entorno

| Variable | Dónde se usa | Descripción |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | cliente y servidor | URL del proyecto de Supabase |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | cliente y servidor | Clave publicable (`sb_publishable_…`), segura en el navegador gracias a RLS |
| `GROQ_API_KEY` | **solo servidor** | API key de Groq |
| `AI_PROVIDER` | solo servidor | `groq` (por defecto) o `mock` para respuestas simuladas |

Los archivos `.env*` están en `.gitignore`. No se publica ninguna clave en el repositorio.

### Base de datos

1. Crear un proyecto en Supabase.
2. Ejecutar en orden, en el SQL Editor, los archivos de [`supabase/migrations/`](supabase/migrations/): `0001_init.sql`, `0002_admin_functions.sql` y `0003_seed_config.sql`.
3. En **Authentication → Sign In / Providers → Email**, desactivar **Confirm email** para la demo.
4. Registrarse en la app y promover el primer administrador:
   ```sql
   update public.profiles set role = 'ADMIN' where email = 'tu-correo@ejemplo.com';
   ```

### Scripts

| Comando | Descripción |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` / `npm start` | Compilación y servidor de producción |
| `npm test` | Pruebas unitarias (Vitest) |
| `npm run lint` | ESLint |

## Despliegue

Desplegado en **Vercel**: se importa el repositorio y se configuran las cuatro variables de entorno. Después, en Supabase **Authentication → URL Configuration**, se pone la URL de Vercel como *Site URL*.

## Cuentas de demostración

Hay una cuenta `ADMIN` y una `USER` para la demostración en vivo. Sus credenciales se entregan al docente por un canal privado y no se publican en este repositorio.
