// Genera supabase/migrations/0003_seed_config.sql a partir del System Prompt por defecto en el código.
import fs from "node:fs";

const src = fs.readFileSync("src/lib/ai/prompts.ts", "utf8");
const prompt = src.match(/DEFAULT_SYSTEM_PROMPT = `([\s\S]*?)`;/)[1];
const model = src.match(/DEFAULT_MODEL = "([^"]+)"/)[1];

const sql = `alter table public.assistant_config alter column model set default '${model}';
insert into public.assistant_config (id, system_prompt, model, temperature, max_tokens)
values (1, $prompt$${prompt}$prompt$, '${model}', 0.7, 1500)
on conflict (id) do update set system_prompt = excluded.system_prompt, model = excluded.model;
`;
fs.writeFileSync("supabase/migrations/0003_seed_config.sql", sql);
console.log("ok", sql.length);
