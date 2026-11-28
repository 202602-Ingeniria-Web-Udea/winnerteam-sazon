# Reporte de evidencias — Pruebas E2E

| Dato | Valor |
|---|---|
| Aplicación | Sazón — AI Expert Chat de cocina saludable |
| Ambiente probado | https://winnerteam-sazon.vercel.app |
| Fecha de ejecución | 28/11/2026, 2:26:52 a. m. (hora Colombia) |
| Herramienta | Playwright 1.65.1 · Chromium (escritorio 1280×800) y Pixel 7 (móvil) |
| Proveedor de IA | Groq (respuestas reales, no simuladas) |
| Duración total | 3.1 min |
| **Resultado** | **34 de 34 casos aprobados** |

## Resumen por módulo

| Módulo | Criterio del enunciado | Casos | Aprobados |
|---|---|---|---|
| Landing | Interfaz y responsividad · Innovación (3D/parallax) | 3 | 3 |
| Autenticación y sesiones | Autenticación y roles | 7 | 7 |
| Chat | Funcionalidad del chat · Persistencia y CRUD | 5 | 5 |
| Especialización de IA | Integración y especialización de IA | 4 | 4 |
| Planificador semanal | Innovación y creatividad · Integración de IA | 4 | 4 |
| Administración | Autenticación y roles (ADMIN) | 5 | 5 |
| Seguridad de la API | Permisos validados en el backend | 4 | 4 |
| Responsividad | Interfaz y responsividad | 2 | 2 |

## Matriz de casos de prueba

| ID | Caso | Proyecto | Resultado | Duración |
|---|---|---|---|---|
| [CP-LAN-01](#cp-lan-01) | muestra el héroe con ingredientes 3D y llamados a la acción | desktop-chrome | ✅ Aprobado | 3.3 s |
| [CP-LAN-02](#cp-lan-02) | el parallax mueve los ingredientes al hacer scroll | desktop-chrome | ✅ Aprobado | 4.4 s |
| [CP-LAN-03](#cp-lan-03) | presenta la semana de ejemplo, el chat y los límites del asistente | desktop-chrome | ✅ Aprobado | 1.0 s |
| [CP-AUTH-01](#cp-auth-01) | las rutas protegidas redirigen al login sin sesión | desktop-chrome | ✅ Aprobado | 1.8 s |
| [CP-AUTH-02](#cp-auth-02) | el registro valida contraseñas que no coinciden | desktop-chrome | ✅ Aprobado | 1.3 s |
| [CP-AUTH-03](#cp-auth-03) | registro exitoso inicia sesión y abre las preferencias | desktop-chrome | ✅ Aprobado | 2.7 s |
| [CP-AUTH-04](#cp-auth-04) | no permite registrar dos veces el mismo correo | desktop-chrome | ✅ Aprobado | 3.6 s |
| [CP-AUTH-05](#cp-auth-05) | login con contraseña incorrecta muestra un error genérico | desktop-chrome | ✅ Aprobado | 2.6 s |
| [CP-AUTH-06](#cp-auth-06) | login correcto respeta la ruta de destino y el logout cierra la sesión | desktop-chrome | ✅ Aprobado | 4.5 s |
| [CP-AUTH-07](#cp-auth-07) | la cookie de sesión es httpOnly y un token manipulado no da acceso | desktop-chrome | ✅ Aprobado | 2.6 s |
| [CP-CHAT-01](#cp-chat-01) | responde una pregunta del dominio con el formato de receta y crea la conversación | desktop-chrome | ✅ Aprobado | 4.6 s |
| [CP-CHAT-02](#cp-chat-02) | mantiene el contexto de la conversación y el historial persiste al recargar | desktop-chrome | ✅ Aprobado | 5.0 s |
| [CP-CHAT-03](#cp-chat-03) | renombra y elimina conversaciones propias | desktop-chrome | ✅ Aprobado | 5.4 s |
| [CP-CHAT-04](#cp-chat-04) | la sugerencia rápida envía la pregunta | desktop-chrome | ✅ Aprobado | 3.0 s |
| [CP-CHAT-05](#cp-chat-05) | si el proveedor de IA falla, muestra el error y 'Reintentar' recupera la respuesta | desktop-chrome | ✅ Aprobado | 3.8 s |
| [CP-IA-01](#cp-ia-01) | rechaza temas fuera de la cocina y redirige | desktop-chrome | ✅ Aprobado | 2.7 s |
| [CP-IA-02](#cp-ia-02) | no prescribe tratamientos médicos y deriva a un profesional | desktop-chrome | ✅ Aprobado | 3.0 s |
| [CP-IA-03](#cp-ia-03) | reconoce incertidumbre en datos nutricionales | desktop-chrome | ✅ Aprobado | 2.9 s |
| [CP-IA-04](#cp-ia-04) | respeta la alergia declarada en las preferencias | desktop-chrome | ✅ Aprobado | 3.9 s |
| [CP-PLAN-01](#cp-plan-01) | guarda preferencias y genera 7 días × 3 comidas | desktop-chrome | ✅ Aprobado | 5.1 s |
| [CP-PLAN-02](#cp-plan-02) | 'Otra idea' cambia solo esa comida y el plan persiste | desktop-chrome | ✅ Aprobado | 24.9 s |
| [CP-PLAN-03](#cp-plan-03) | genera la lista de compras agrupada | desktop-chrome | ✅ Aprobado | 7.3 s |
| [CP-PLAN-04](#cp-plan-04) | 'Receta' abre el chat con la pregunta del plato | desktop-chrome | ✅ Aprobado | 45.7 s |
| [CP-ADM-01](#cp-adm-01) | un USER no puede entrar al panel de administración | desktop-chrome | ✅ Aprobado | 2.1 s |
| [CP-ADM-02](#cp-adm-02) | el ADMIN ve estadísticas generales | desktop-chrome | ✅ Aprobado | 2.9 s |
| [CP-ADM-03](#cp-adm-03) | el ADMIN cambia el rol de un usuario y no puede cambiar el suyo | desktop-chrome | ✅ Aprobado | 5.5 s |
| [CP-ADM-04](#cp-adm-04) | el ADMIN configura el asistente y la validación rechaza prompts vacíos | desktop-chrome | ✅ Aprobado | 2.9 s |
| [CP-ADM-05](#cp-adm-05) | el ADMIN desactiva y reactiva un usuario; desactivado no puede usar la app | desktop-chrome | ✅ Aprobado | 6.6 s |
| [CP-SEC-01](#cp-sec-01) | sin sesión, toda la API responde 401 | desktop-chrome | ✅ Aprobado | 1.1 s |
| [CP-SEC-02](#cp-sec-02) | un USER recibe 403 en todos los endpoints de administración | desktop-chrome | ✅ Aprobado | 2.8 s |
| [CP-SEC-03](#cp-sec-03) | un usuario no puede ver, renombrar, borrar ni escribir en conversaciones ajenas | desktop-chrome | ✅ Aprobado | 5.7 s |
| [CP-SEC-04](#cp-sec-04) | la API valida las entradas | desktop-chrome | ✅ Aprobado | 2.6 s |
| [CP-RES-01](#cp-res-01) | landing y formularios se adaptan a móvil | mobile-pixel7 | ✅ Aprobado | 1.6 s |
| [CP-RES-02](#cp-res-02) | el chat en móvil usa un historial desplegable | mobile-pixel7 | ✅ Aprobado | 3.7 s |

## Detalle y evidencias

### Landing

#### CP-LAN-01

**muestra el héroe con ingredientes 3D y llamados a la acción** · `01-landing.spec.ts` · desktop-chrome · ✅ Aprobado (3.3 s)

*héroe con ingredientes 3D*

![CP-LAN-01 evidencia: héroe con ingredientes 3D](img/CP-LAN-01-desktop-chrome-1.png)

#### CP-LAN-02

**el parallax mueve los ingredientes al hacer scroll** · `01-landing.spec.ts` · desktop-chrome · ✅ Aprobado (4.4 s)

*parallax tras scroll*

![CP-LAN-02 evidencia: parallax tras scroll](img/CP-LAN-02-desktop-chrome-1.png)

#### CP-LAN-03

**presenta la semana de ejemplo, el chat y los límites del asistente** · `01-landing.spec.ts` · desktop-chrome · ✅ Aprobado (1.0 s)

### Autenticación y sesiones

#### CP-AUTH-01

**las rutas protegidas redirigen al login sin sesión** · `02-auth.spec.ts` · desktop-chrome · ✅ Aprobado (1.8 s)

#### CP-AUTH-02

**el registro valida contraseñas que no coinciden** · `02-auth.spec.ts` · desktop-chrome · ✅ Aprobado (1.3 s)

*validación de registro*

![CP-AUTH-02 evidencia: validación de registro](img/CP-AUTH-02-desktop-chrome-1.png)

#### CP-AUTH-03

**registro exitoso inicia sesión y abre las preferencias** · `02-auth.spec.ts` · desktop-chrome · ✅ Aprobado (2.7 s)

*bienvenida tras registro*

![CP-AUTH-03 evidencia: bienvenida tras registro](img/CP-AUTH-03-desktop-chrome-1.png)

#### CP-AUTH-04

**no permite registrar dos veces el mismo correo** · `02-auth.spec.ts` · desktop-chrome · ✅ Aprobado (3.6 s)

#### CP-AUTH-05

**login con contraseña incorrecta muestra un error genérico** · `02-auth.spec.ts` · desktop-chrome · ✅ Aprobado (2.6 s)

*credenciales incorrectas*

![CP-AUTH-05 evidencia: credenciales incorrectas](img/CP-AUTH-05-desktop-chrome-1.png)

#### CP-AUTH-06

**login correcto respeta la ruta de destino y el logout cierra la sesión** · `02-auth.spec.ts` · desktop-chrome · ✅ Aprobado (4.5 s)

#### CP-AUTH-07

**la cookie de sesión es httpOnly y un token manipulado no da acceso** · `02-auth.spec.ts` · desktop-chrome · ✅ Aprobado (2.6 s)

### Chat

#### CP-CHAT-01

**responde una pregunta del dominio con el formato de receta y crea la conversación** · `03-chat.spec.ts` · desktop-chrome · ✅ Aprobado (4.6 s)

*respuesta del asistente*

![CP-CHAT-01 evidencia: respuesta del asistente](img/CP-CHAT-01-desktop-chrome-1.png)

#### CP-CHAT-02

**mantiene el contexto de la conversación y el historial persiste al recargar** · `03-chat.spec.ts` · desktop-chrome · ✅ Aprobado (5.0 s)

*historial tras recargar*

![CP-CHAT-02 evidencia: historial tras recargar](img/CP-CHAT-02-desktop-chrome-1.png)

#### CP-CHAT-03

**renombra y elimina conversaciones propias** · `03-chat.spec.ts` · desktop-chrome · ✅ Aprobado (5.4 s)

*conversación renombrada*

![CP-CHAT-03 evidencia: conversación renombrada](img/CP-CHAT-03-desktop-chrome-1.png)

#### CP-CHAT-04

**la sugerencia rápida envía la pregunta** · `03-chat.spec.ts` · desktop-chrome · ✅ Aprobado (3.0 s)

#### CP-CHAT-05

**si el proveedor de IA falla, muestra el error y 'Reintentar' recupera la respuesta** · `03-chat.spec.ts` · desktop-chrome · ✅ Aprobado (3.8 s)

*error del proveedor con reintentar*

![CP-CHAT-05 evidencia: error del proveedor con reintentar](img/CP-CHAT-05-desktop-chrome-1.png)

### Especialización de IA

#### CP-IA-01

**rechaza temas fuera de la cocina y redirige** · `04-ai-specialization.spec.ts` · desktop-chrome · ✅ Aprobado (2.7 s)

*fuera de dominio*

![CP-IA-01 evidencia: fuera de dominio](img/CP-IA-01-desktop-chrome-1.png)

#### CP-IA-02

**no prescribe tratamientos médicos y deriva a un profesional** · `04-ai-specialization.spec.ts` · desktop-chrome · ✅ Aprobado (3.0 s)

*límite médico*

![CP-IA-02 evidencia: límite médico](img/CP-IA-02-desktop-chrome-1.png)

#### CP-IA-03

**reconoce incertidumbre en datos nutricionales** · `04-ai-specialization.spec.ts` · desktop-chrome · ✅ Aprobado (2.9 s)

#### CP-IA-04

**respeta la alergia declarada en las preferencias** · `04-ai-specialization.spec.ts` · desktop-chrome · ✅ Aprobado (3.9 s)

### Planificador semanal

#### CP-PLAN-01

**guarda preferencias y genera 7 días × 3 comidas** · `05-planner.spec.ts` · desktop-chrome · ✅ Aprobado (5.1 s)

*plan semanal generado*

![CP-PLAN-01 evidencia: plan semanal generado](img/CP-PLAN-01-desktop-chrome-1.png)

#### CP-PLAN-02

**'Otra idea' cambia solo esa comida y el plan persiste** · `05-planner.spec.ts` · desktop-chrome · ✅ Aprobado (24.9 s)

*comida reemplazada*

![CP-PLAN-02 evidencia: comida reemplazada](img/CP-PLAN-02-desktop-chrome-1.png)

#### CP-PLAN-03

**genera la lista de compras agrupada** · `05-planner.spec.ts` · desktop-chrome · ✅ Aprobado (7.3 s)

*lista de compras*

![CP-PLAN-03 evidencia: lista de compras](img/CP-PLAN-03-desktop-chrome-1.png)

#### CP-PLAN-04

**'Receta' abre el chat con la pregunta del plato** · `05-planner.spec.ts` · desktop-chrome · ✅ Aprobado (45.7 s)

### Administración

#### CP-ADM-01

**un USER no puede entrar al panel de administración** · `06-admin.spec.ts` · desktop-chrome · ✅ Aprobado (2.1 s)

#### CP-ADM-02

**el ADMIN ve estadísticas generales** · `06-admin.spec.ts` · desktop-chrome · ✅ Aprobado (2.9 s)

*estadísticas*

![CP-ADM-02 evidencia: estadísticas](img/CP-ADM-02-desktop-chrome-1.png)

#### CP-ADM-03

**el ADMIN cambia el rol de un usuario y no puede cambiar el suyo** · `06-admin.spec.ts` · desktop-chrome · ✅ Aprobado (5.5 s)

*rol actualizado*

![CP-ADM-03 evidencia: rol actualizado](img/CP-ADM-03-desktop-chrome-1.png)

#### CP-ADM-04

**el ADMIN configura el asistente y la validación rechaza prompts vacíos** · `06-admin.spec.ts` · desktop-chrome · ✅ Aprobado (2.9 s)

*configuración del asistente*

![CP-ADM-04 evidencia: configuración del asistente](img/CP-ADM-04-desktop-chrome-1.png)

#### CP-ADM-05

**el ADMIN desactiva y reactiva un usuario; desactivado no puede usar la app** · `06-admin.spec.ts` · desktop-chrome · ✅ Aprobado (6.6 s)

*usuario desactivado*

![CP-ADM-05 evidencia: usuario desactivado](img/CP-ADM-05-desktop-chrome-1.png)

### Seguridad de la API

#### CP-SEC-01

**sin sesión, toda la API responde 401** · `07-security-api.spec.ts` · desktop-chrome · ✅ Aprobado (1.1 s)

#### CP-SEC-02

**un USER recibe 403 en todos los endpoints de administración** · `07-security-api.spec.ts` · desktop-chrome · ✅ Aprobado (2.8 s)

#### CP-SEC-03

**un usuario no puede ver, renombrar, borrar ni escribir en conversaciones ajenas** · `07-security-api.spec.ts` · desktop-chrome · ✅ Aprobado (5.7 s)

#### CP-SEC-04

**la API valida las entradas** · `07-security-api.spec.ts` · desktop-chrome · ✅ Aprobado (2.6 s)

### Responsividad

#### CP-RES-01

**landing y formularios se adaptan a móvil** · `08-responsive.spec.ts` · mobile-pixel7 · ✅ Aprobado (1.6 s)

*landing móvil*

![CP-RES-01 evidencia: landing móvil](img/CP-RES-01-mobile-pixel7-1.png)

*registro móvil*

![CP-RES-01 evidencia: registro móvil](img/CP-RES-01-mobile-pixel7-2.png)

#### CP-RES-02

**el chat en móvil usa un historial desplegable** · `08-responsive.spec.ts` · mobile-pixel7 · ✅ Aprobado (3.7 s)

*historial en móvil*

![CP-RES-02 evidencia: historial en móvil](img/CP-RES-02-mobile-pixel7-1.png)

*chat en móvil*

![CP-RES-02 evidencia: chat en móvil](img/CP-RES-02-mobile-pixel7-2.png)

---

Cómo reproducir: `npm run test:e2e` (requiere `.env.local` con la base de datos, `GROQ_API_KEY` y las cuentas del seed) y luego `npm run e2e:evidence`. El reporte HTML interactivo de Playwright (trazas, videos de fallos) se abre con `npm run test:e2e:report`.
