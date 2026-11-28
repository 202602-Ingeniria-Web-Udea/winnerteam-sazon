// Genera el reporte de evidencias E2E (Markdown + capturas) a partir de los resultados de Playwright.
// Uso: npm run test:e2e && npm run e2e:evidence
// Entrada: e2e/results/results.json  →  Salida: docs/evidencias/e2e/REPORTE-E2E.md + img/
import fs from "node:fs";
import path from "node:path";

const RESULTS = "e2e/results/results.json";
const OUT_DIR = "docs/evidencias/e2e";
const IMG_DIR = path.join(OUT_DIR, "img");

if (!fs.existsSync(RESULTS)) {
  console.error(`No existe ${RESULTS}. Ejecuta primero: npm run test:e2e`);
  process.exit(1);
}
const results = JSON.parse(fs.readFileSync(RESULTS, "utf8"));

// Módulo y criterio del enunciado que cubre cada grupo de casos.
const MODULES = {
  LAN: { name: "Landing", criterio: "Interfaz y responsividad · Innovación (3D/parallax)" },
  AUTH: { name: "Autenticación y sesiones", criterio: "Autenticación y roles" },
  CHAT: { name: "Chat", criterio: "Funcionalidad del chat · Persistencia y CRUD" },
  IA: { name: "Especialización de IA", criterio: "Integración y especialización de IA" },
  PLAN: { name: "Planificador semanal", criterio: "Innovación y creatividad · Integración de IA" },
  ADM: { name: "Administración", criterio: "Autenticación y roles (ADMIN)" },
  SEC: { name: "Seguridad de la API", criterio: "Permisos validados en el backend" },
  RES: { name: "Responsividad", criterio: "Interfaz y responsividad" },
};

const STATUS = { passed: "✅ Aprobado", failed: "❌ Fallido", timedOut: "⏱️ Tiempo agotado", skipped: "⏭️ Omitido", interrupted: "⚠️ Interrumpido" };

// Recorre suites anidadas y aplana los casos.
const cases = [];
function walk(suite, file) {
  for (const spec of suite.specs ?? []) {
    for (const t of spec.tests) {
      const r = t.results[t.results.length - 1];
      const id = spec.title.match(/^(CP-([A-Z]+)-\d+)/);
      cases.push({
        id: id?.[1] ?? spec.title,
        module: id?.[2] ?? "OTRO",
        title: spec.title.replace(/^CP-[A-Z]+-\d+\s*/, ""),
        file,
        project: t.projectName,
        status: r?.status ?? "skipped",
        duration: r?.duration ?? 0,
        error: r?.errors?.[0]?.message?.split("\n")[0],
        attachments: (r?.attachments ?? []).filter((a) => a.name.startsWith("evidencia:") && a.body),
      });
    }
  }
  for (const s of suite.suites ?? []) walk(s, file);
}
for (const s of results.suites) walk(s, s.file ?? s.title);

fs.rmSync(OUT_DIR, { recursive: true, force: true });
fs.mkdirSync(IMG_DIR, { recursive: true });

const passed = cases.filter((c) => c.status === "passed").length;
const failed = cases.length - passed;
const started = new Date(results.stats.startTime);
const fmtDur = (ms) => (ms >= 60000 ? `${(ms / 60000).toFixed(1)} min` : `${(ms / 1000).toFixed(1)} s`);
const baseURL = results.config?.projects?.[0]?.use?.baseURL ?? process.env.E2E_BASE_URL ?? "http://localhost:3000";

let md = `# Reporte de evidencias — Pruebas E2E

| Dato | Valor |
|---|---|
| Aplicación | Sazón — AI Expert Chat de cocina saludable |
| Ambiente probado | ${baseURL} |
| Fecha de ejecución | ${started.toLocaleString("es-CO", { timeZone: "America/Bogota" })} (hora Colombia) |
| Herramienta | Playwright ${results.config?.version ?? ""} · Chromium (escritorio 1280×800) y Pixel 7 (móvil) |
| Proveedor de IA | Groq (respuestas reales, no simuladas) |
| Duración total | ${fmtDur(results.stats.duration)} |
| **Resultado** | **${passed} de ${cases.length} casos aprobados${failed ? ` · ${failed} fallidos` : ""}** |

## Resumen por módulo

| Módulo | Criterio del enunciado | Casos | Aprobados |
|---|---|---|---|
`;
for (const [key, m] of Object.entries(MODULES)) {
  const cs = cases.filter((c) => c.module === key);
  if (!cs.length) continue;
  md += `| ${m.name} | ${m.criterio} | ${cs.length} | ${cs.filter((c) => c.status === "passed").length} |\n`;
}

md += `\n## Matriz de casos de prueba\n\n| ID | Caso | Proyecto | Resultado | Duración |\n|---|---|---|---|---|\n`;
for (const c of cases) md += `| [${c.id}](#${c.id.toLowerCase()}) | ${c.title} | ${c.project} | ${STATUS[c.status] ?? c.status} | ${fmtDur(c.duration)} |\n`;

md += `\n## Detalle y evidencias\n`;
for (const [key, m] of Object.entries(MODULES)) {
  const cs = cases.filter((c) => c.module === key);
  if (!cs.length) continue;
  md += `\n### ${m.name}\n`;
  for (const c of cs) {
    md += `\n#### ${c.id}\n\n**${c.title}** · \`${c.file}\` · ${c.project} · ${STATUS[c.status] ?? c.status} (${fmtDur(c.duration)})\n`;
    if (c.error) md += `\n> Error: ${c.error}\n`;
    c.attachments.forEach((a, i) => {
      const name = `${c.id}-${c.project}-${i + 1}.png`;
      fs.writeFileSync(path.join(IMG_DIR, name), Buffer.from(a.body, "base64"));
      md += `\n*${a.name.replace("evidencia: ", "")}*\n\n![${c.id} ${a.name}](img/${name})\n`;
    });
  }
}

md += `\n---\n\nCómo reproducir: \`npm run test:e2e\` (requiere \`.env.local\` con la base de datos, \`GROQ_API_KEY\` y las cuentas del seed) y luego \`npm run e2e:evidence\`. El reporte HTML interactivo de Playwright (trazas, videos de fallos) se abre con \`npm run test:e2e:report\`.\n`;

fs.writeFileSync(path.join(OUT_DIR, "REPORTE-E2E.md"), md);
console.log(`Reporte: ${OUT_DIR}/REPORTE-E2E.md · ${passed}/${cases.length} aprobados · ${fs.readdirSync(IMG_DIR).length} capturas`);
