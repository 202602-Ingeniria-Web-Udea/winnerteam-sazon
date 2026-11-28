# Pruebas E2E (Playwright)

Pruebas de extremo a extremo sobre la aplicación real: navegador → Next.js → Prisma/PostgreSQL → Groq.

## Estructura

```
e2e/
  pages/        Page Objects (LandingPage, AuthPage, ChatPage, PlannerPage, AdminPage)
  specs/        Casos de prueba por módulo, con ID trazable (CP-<MÓDULO>-<n>)
    01-landing.spec.ts            CP-LAN    landing 3D, parallax, contenido
    02-auth.spec.ts               CP-AUTH   registro, login, logout, sesión httpOnly, token manipulado
    03-chat.spec.ts               CP-CHAT   respuesta IA, contexto, historial, renombrar/eliminar, sugerencias, error del proveedor + reintentar
    04-ai-specialization.spec.ts  CP-IA     fuera de dominio, límites médicos, incertidumbre, alergias
    05-planner.spec.ts            CP-PLAN   plan 7×3 sin repetir, "otra idea", lista de compras, receta→chat
    06-admin.spec.ts              CP-ADM    acceso por rol, estadísticas, cambio de roles, activar/desactivar usuarios, configuración
    07-security-api.spec.ts       CP-SEC    401 sin sesión, 403 para USER, 404 en recursos ajenos, validaciones
    08-responsive.spec.ts         CP-RES    móvil (Pixel 7): landing, formularios, chat con historial desplegable
  support/
    fixtures.ts         fixtures (usuario nuevo con sesión, page objects) y helper `evidence()`
    global-teardown.ts  borra los usuarios de prueba (e2e-*@sazon.app)
```

## Ejecutar

```bash
# Requiere .env.local con DATABASE_URL, SESSION_SECRET, GROQ_API_KEY y las cuentas del seed
npm run db:seed          # crea la cuenta ADMIN usada por CP-ADM-*
npm run test:e2e         # levanta `npm run dev` si no está corriendo
npm run e2e:evidence     # genera docs/evidencias/e2e/REPORTE-E2E.md con capturas
npm run test:e2e:report  # reporte HTML interactivo (trazas y videos de fallos)
```

Contra el despliegue: `E2E_BASE_URL=https://<app>.vercel.app npm run test:e2e`.

Las respuestas de la IA no son deterministas: los casos CP-IA verifican señales robustas
(redirección al dominio, derivación a un profesional, ausencia de código o de dosis), no textos exactos.
