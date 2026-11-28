# Sazón — AI Expert Chat de cocina saludable

Asistente de inteligencia artificial especializado en **gastronomía saludable y deliciosa** para personas que viven solas o que se quedan sin ideas de qué cocinar en el desayuno, el almuerzo y la cena. Además del chat experto, incluye un **planificador semanal** (7 días × 3 comidas) generado por IA según las preferencias del usuario, con "otra idea" por comida y lista de compras.

Proyecto integrador de **Ingeniería Web** (Taller 2 + Proyecto de IA) · Docente: Juan Pablo Arango.

- **Aplicación desplegada:** https://winnerteam-sazon.vercel.app
- **Pruebas del asistente (13 preguntas con respuestas reales):** [docs/PRUEBAS.md](docs/PRUEBAS.md)
- **Reporte de pruebas E2E con evidencias (34 casos):** [docs/evidencias/e2e/REPORTE-E2E.md](docs/evidencias/e2e/REPORTE-E2E.md)

## Integrantes — equipo winnerteam

- Maria Paula Mosquera Alvarez
- Mateo Reyes Uribe
- Juan Esteban Mosquera

## Funcionalidades

| Área | Qué incluye |
|---|---|
| **Landing** | Héroe con ingredientes 3D low-poly modelados en código (React Three Fiber) con parallax por scroll y mouse; versión ligera en móvil y estática con `prefers-reduced-motion`. |
| **Autenticación** | Registro e inicio de sesión con contraseñas en **bcrypt**, sesión **JWT** firmada con `jose` en cookie httpOnly, cierre de sesión y protección de rutas en `proxy.ts`. |
| **Roles** | `ADMIN` y `USER` (enum de Prisma). Se validan en el servidor en cada página y endpoint, leyendo el rol de la base de datos (un cambio de rol aplica de inmediato). |
| **Chat** | Crear, renombrar y eliminar conversaciones; historial agrupado por fecha; respuestas en streaming con Markdown; contexto de los últimos 20 mensajes; sugerencias según la hora; estados de carga y errores con "Reintentar". |
| **Especialización** | System Prompt con identidad, dominio, comportamiento, límites y formato; preferencias del usuario (alergias, restricciones, tiempo, porciones) inyectadas en el contexto. |
| **Planificador** | 21 comidas sin repetir con **Structured Outputs** (JSON Schema estricto) validadas con Zod, "otra idea" por comida, "ver receta en el chat", lista de compras agrupada y navegación por semanas. |
| **Administración** | Estadísticas generales (usuarios, conversaciones, mensajes, planes, mensajes por día, usuarios más activos), gestión de usuarios (cambiar rol, activar o desactivar cuentas: un usuario desactivado pierde la sesión al instante) y configuración del asistente (System Prompt, modelo, temperatura, máx. tokens). |
| **Resiliencia de IA** | Si el modelo configurado llega a su límite de uso (429), se reintenta automáticamente con otro modelo de Groq; errores traducidos a mensajes claros. |
| **Modo simulado** | `AI_PROVIDER=mock` responde sin llamar a ningún modelo (endpoint simulado del Taller 2 y respaldo para demos). |

## Tecnologías

- **Next.js 16** (App Router, Route Handlers, Server Actions, `proxy.ts`) · **React 19** · **TypeScript**
- **TailwindCSS 4**
- **Supabase PostgreSQL** + **Prisma 7** (`@prisma/adapter-pg`) para el acceso a datos y las migraciones
- **bcryptjs** + **jose** (JWT) para autenticación
- **Groq** (`groq-sdk`) como proveedor de IA · modelo por defecto `openai/gpt-oss-120b`
- **Zod** (validación), **react-markdown**, **Recharts**, **Three.js / React Three Fiber / drei**
- **Vitest** (unitarias) · **Playwright** (E2E) · **Vercel** (despliegue)

## Arquitectura

```mermaid
flowchart LR
  U[Usuario] --> UI["Interfaz web<br/>Next.js + React + Tailwind"]
  UI -- "fetch /api/* (cookie JWT httpOnly)" --> API["API Routes de Next.js<br/>requireRole + Zod"]
  API -- "System Prompt + preferencias + historial" --> G["Groq<br/>gpt-oss-120b (+ respaldo)"]
  G -- "stream de tokens" --> API
  API -- "Prisma Client" --> DB[("Supabase PostgreSQL")]
  API -- "respuesta en streaming" --> UI
  P["proxy.ts"] -. "verifica el JWT / protege /chat /planner /admin" .-> UI
```

Flujo de una pregunta: **Usuario → Interfaz → `POST /api/chat` → Groq → respuesta en streaming al usuario**. El mensaje y la respuesta se guardan en PostgreSQL con Prisma.

1. `POST /api/chat` valida la sesión (JWT + usuario en la base de datos) y el cuerpo (Zod), y comprueba que la conversación pertenezca al usuario; si no, responde 404.
2. Guarda el mensaje del usuario y carga la configuración del asistente (`AssistantConfig`), las preferencias del usuario y los últimos 20 mensajes.
3. Llama a Groq con streaming. El primer fragmento se lee antes de responder: si el proveedor falla de entrada, se devuelve un error HTTP claro (429, 503, 504…). Si el modelo no tiene cuota, se usa uno de respaldo. Si falla a mitad, se envía un marcador de error y el cliente muestra "Reintentar".
4. Al terminar, guarda la respuesta del asistente y actualiza el título y la fecha de la conversación en una transacción.

La clave de Groq y el secreto de sesión solo existen en el servidor, sin prefijo `NEXT_PUBLIC_`. El navegador nunca habla con el proveedor de IA ni con la base de datos.

### Estructura

```
prisma/
  schema.prisma                 # modelos User, Conversation, Message, MealPlan, AssistantConfig
  migrations/                   # migración inicial + habilitar RLS
  seed.ts                       # configuración del asistente y cuentas demo (contraseñas por variables de entorno)
src/
  proxy.ts                      # verificación optimista del JWT (antes "middleware")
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
      auth/logout/              # limpia cookies inválidas
  lib/
    ai/        prompts.ts (System Prompt), provider.ts, groq.ts, mock.ts, plan-schema.ts, errors.ts, fallback.ts
    prisma.ts, session.ts, session-token.ts, roles.ts, planner.ts, http.ts
  components/  landing/ (3D), chat/, planner/, admin/, ui/
e2e/                            # pruebas E2E (Playwright, Page Objects)
```

## Modelo de datos

Definido en [`prisma/schema.prisma`](prisma/schema.prisma).

```mermaid
erDiagram
  User ||--o{ Conversation : tiene
  Conversation ||--o{ Message : contiene
  User ||--o{ MealPlan : tiene
  User |o--o{ AssistantConfig : "updatedBy"

  User {
    String id PK
    String name
    String email "único"
    String password "hash bcrypt"
    Enum_Role role "ADMIN | USER"
    Json preferences
    Boolean enabled
    DateTime createdAt
  }
  Conversation {
    String id PK
    String userId FK
    String title
    DateTime createdAt
    DateTime updatedAt
  }
  Message {
    String id PK
    String conversationId FK
    Enum_MessageRole role "user | assistant"
    String content
    DateTime createdAt
  }
  MealPlan {
    String id PK
    String userId FK
    Date weekStart "único por usuario"
    Json plan
    DateTime updatedAt
  }
  AssistantConfig {
    Int id PK "fila única"
    String systemPrompt
    String model
    Float temperature
    Int maxTokens
  }
```

**Seguridad de los datos**
- Toda consulta de Prisma filtra por el `userId` de la sesión: un usuario solo ve y modifica sus conversaciones, mensajes y planes. Un recurso ajeno responde 404.
- El rol nunca se toma del cliente; solo un ADMIN puede cambiarlo o desactivar cuentas, y no puede quitarse su propio rol ni desactivarse a sí mismo.
- La migración `habilitar_rls` activa Row Level Security sin políticas en todas las tablas. Así la Data API pública de Supabase no puede leer nada (por ejemplo, los hashes de contraseña), mientras que Prisma, que se conecta como dueño de las tablas, funciona normal.
- Borrar una conversación elimina sus mensajes en cascada.

## Proveedor de IA

- **Groq** mediante `groq-sdk`, desde el servidor.
- Modelo por defecto `openai/gpt-oss-120b`. Alternativas configurables desde el panel de admin, que también sirven de respaldo automático ante el error 429: `openai/gpt-oss-20b` y `qwen/qwen3.8-27b`.
- Chat: streaming, temperatura 0.7 y 1500 tokens máximos (editables).
- Planificador: `response_format: json_schema` en modo estricto, validación con Zod y hasta 3 intentos.
- Manejo de errores: 429 (alta demanda), 401/403 (configuración), timeout, JSON rechazado y respuestas vacías se traducen a mensajes claros en español.

## System Prompt

El texto completo está en [`src/lib/ai/prompts.ts`](src/lib/ai/prompts.ts). El seed lo copia a `AssistantConfig`, donde el ADMIN puede editarlo. Su estructura:

| Sección | Contenido |
|---|---|
| **Identidad** | "Sazón", chef y educador en cocina saludable y deliciosa; español, cálido y práctico; porciones para 1–2 personas e ingredientes accesibles en Latinoamérica. |
| **Dominio** | Recetas, técnicas, sustituciones, ideas con lo que hay en la nevera, sobras, planificación de comidas, compras, conservación, educación nutricional general e higiene alimentaria. |
| **Límites** | No diagnostica ni prescribe dietas terapéuticas (deriva a un profesional); rechaza amablemente lo que está fuera de la cocina y redirige; reconoce incertidumbre (calorías aproximadas); nunca incluye alérgenos declarados; no inventa fuentes. |
| **Comportamiento** | Respeta las preferencias del usuario, propone variedad y hace como máximo una pregunta breve si falta un dato clave, ofreciendo una idea mientras tanto. |
| **Formato** | Markdown: título con emoji, ⏱️ tiempo y 🍽️ porciones, ingredientes en lista, pasos numerados y "Tip saludable"; respuestas breves para preguntas simples. |

A este texto se le agrega en cada solicitud un bloque **"Preferencias del usuario"** (restricciones, alergias, nivel, tiempo, porciones, gustos).

## Instalación y ejecución local

Requisitos: Node.js 20.9+ (probado con 22), un proyecto de Supabase (o cualquier PostgreSQL) y una API key de Groq.

```bash
git clone https://github.com/202602-Ingeniria-Web-Udea/winnerteam-sazon.git && cd winnerteam-sazon
npm install                  # también ejecuta `prisma generate`
cp .env.example .env.local   # completar las variables
npm run db:migrate           # prisma migrate deploy
npm run db:seed              # configuración del asistente + cuentas demo
npm run dev                  # http://localhost:3000
```

### Variables de entorno

| Variable | Descripción |
|---|---|
| `DATABASE_URL` | Conexión de la app: Supabase *Transaction pooler* (puerto 6543), terminada en `?sslmode=require&uselibpqcompat=true` |
| `DIRECT_URL` | Conexión de la CLI de Prisma para migraciones: *Session pooler* (puerto 5432) |
| `SESSION_SECRET` | Clave para firmar el JWT de sesión (`openssl rand -base64 32`) |
| `GROQ_API_KEY` | API key de Groq (solo servidor) |
| `AI_PROVIDER` | `groq` (por defecto) o `mock` para respuestas simuladas |
| `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` | Opcional: cuenta ADMIN que crea el seed |
| `SEED_USER_EMAIL` / `SEED_USER_PASSWORD` | Opcional: cuenta USER que crea el seed |

Los archivos `.env*` están en `.gitignore` (excepto `.env.example`). No se publica ninguna clave ni contraseña en el repositorio.

Para promover manualmente a un administrador: `update "User" set role = 'ADMIN' where email = 'correo@ejemplo.com';`

### Scripts

| Comando | Descripción |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` / `npm start` | `prisma generate` + compilación, y servidor de producción |
| `npm run db:migrate` / `npm run db:seed` | Migraciones de Prisma y datos iniciales |
| `npm test` | Pruebas unitarias (Vitest, 36 casos) |
| `npm run test:e2e` | Pruebas E2E (Playwright, 34 casos; ver [e2e/README.md](e2e/README.md)) |
| `npm run e2e:evidence` | Genera el reporte de evidencias en `docs/evidencias/e2e/` |
| `npm run lint` | ESLint |

## Pruebas

- **Unitarias (Vitest):** construcción del System Prompt y del contexto, esquemas del plan, errores del proveedor, respaldo de modelo, JWT de sesión, guardas de rol, utilidades del planificador.
- **E2E (Playwright):** 34 casos trazables (CP-xx) sobre la app real con Groq: landing 3D, autenticación, chat, especialización de IA, planificador, administración, seguridad de la API (401/403/404/validaciones) y móvil. → [Reporte con evidencias](docs/evidencias/e2e/REPORTE-E2E.md)
- **Pruebas del asistente:** 13 preguntas del dominio, fuera del dominio y de límites, con las respuestas reales y su evaluación. → [docs/PRUEBAS.md](docs/PRUEBAS.md)

## Despliegue

Desplegado en **Vercel** (región `iad1`, la misma zona que la base de datos). En el proyecto de Vercel se configuran `DATABASE_URL`, `SESSION_SECRET`, `GROQ_API_KEY` y `AI_PROVIDER`. El build ejecuta `prisma generate && next build`, y las migraciones se aplican con `npm run db:migrate`.

## Cuentas de demostración

Hay una cuenta `ADMIN` y una `USER` para la demostración en vivo. Sus credenciales se entregan al docente por un canal privado y no se publican en este repositorio.
