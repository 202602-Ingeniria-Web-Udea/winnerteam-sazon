import Link from "next/link";
import { getCurrentUser } from "@/lib/session";
import { HeroCanvas } from "@/components/landing/HeroCanvas";
import { Logo } from "@/components/ui/Logo";
import { StoryVideo } from "@/components/landing/StoryVideo";

const WEEK = [
  { d: "Lun", b: "Avena con banano y canela", l: "Arroz con pollo y espinaca", c: "Crema de ahuyama" },
  { d: "Mar", b: "Huevos pericos con arepa", l: "Lentejas con plátano", c: "Ensalada tibia de atún" },
  { d: "Mié", b: "Yogur con granola y mango", l: "Pasta integral al pesto", c: "Tortilla de espinaca" },
  { d: "Jue", b: "Batido de avena y fresa", l: "Tilapia al limón con papa", c: "Wrap de pollo y aguacate" },
  { d: "Vie", b: "Tostada de aguacate y huevo", l: "Bowl de garbanzo y quinoa", c: "Sopa de verduras" },
  { d: "Sáb", b: "Pancakes de avena", l: "Hamburguesa casera de lenteja", c: "Pizza en pan árabe" },
  { d: "Dom", b: "Calentado ligero", l: "Sancocho de pollo", c: "Omelette de champiñones" },
];

export default async function Landing() {
  const loggedIn = !!(await getCurrentUser().catch(() => null));

  return (
    <main className="bg-cream">
      {/* HERO */}
      <section className="on-dark relative isolate flex min-h-svh flex-col overflow-hidden bg-[#203b27] text-cream">
        <HeroCanvas />
        <header className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-5 sm:px-8">
          <Logo className="text-cream" />
          <nav className="flex items-center gap-2 text-sm font-semibold">
            {loggedIn ? (
              <Link href="/chat" className="rounded-full bg-cream px-5 py-2.5 text-ink hover:bg-white">Abrir Sazón</Link>
            ) : (
              <>
                <Link href="/login" className="rounded-full px-4 py-2.5 hover:bg-white/10">Iniciar sesión</Link>
                <Link href="/register" className="rounded-full bg-cream px-5 py-2.5 text-ink hover:bg-white">Crear cuenta</Link>
              </>
            )}
          </nav>
        </header>

        <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 items-center px-5 pb-40 sm:px-8 md:pb-16">
          <div className="max-w-2xl">
            <h1
              className="font-display text-[clamp(3.5rem,11vw,9.5rem)] leading-[0.88] font-semibold tracking-[-0.035em]"
              style={{ fontVariationSettings: '"SOFT" 100, "opsz" 144' }}
            >
              ¿Qué cocino hoy?
            </h1>
            <p className="mt-8 max-w-[34rem] text-lg leading-relaxed text-cream/85 sm:text-xl">
              Sazón es un asistente de cocina con IA para quienes cocinan para uno. Te propone desayuno, almuerzo y cena saludables y
              sabrosos, con lo que tienes en la nevera y el tiempo que tienes.
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <Link
                href={loggedIn ? "/planner" : "/register"}
                className="rounded-full bg-tomato px-7 py-4 text-base font-bold text-white shadow-lg shadow-black/20 transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-saffron"
              >
                {loggedIn ? "Ver mi semana" : "Planear mi semana gratis"}
              </Link>
              <Link
                href={loggedIn ? "/chat" : "/login"}
                className="rounded-full border border-cream/30 px-7 py-4 text-base font-bold transition hover:bg-white/10"
              >
                {loggedIn ? "Preguntarle a Sazón" : "Ya tengo cuenta"}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* EL CORTO */}
      <section className="bg-paper">
        <div className="mx-auto max-w-7xl px-5 py-24 sm:px-8 sm:py-32">
          <div className="max-w-2xl">
            <h2 className="font-display text-4xl leading-tight font-semibold sm:text-6xl">Una nevera casi vacía no es excusa.</h2>
            <p className="mt-6 text-lg leading-relaxed text-muted">
              Dos huevos, un poco de espinaca y media arepa. Así piensa Sazón: con lo que tienes y en el tiempo que tienes.
            </p>
          </div>
          <div className="mt-14">
            <StoryVideo />
          </div>
        </div>
      </section>

      {/* LA SEMANA */}
      <section className="mx-auto max-w-7xl px-5 py-24 sm:px-8 sm:py-32">
        <div className="max-w-2xl">
          <h2 className="font-display text-4xl leading-tight font-semibold sm:text-6xl">El lunes es fácil. El jueves ya no se te ocurre nada.</h2>
          <p className="mt-6 text-lg leading-relaxed text-muted">
            Con tus gustos, alergias y el tiempo que tienes, Sazón arma 21 comidas que no se repiten y te deja una lista de compras corta.
            ¿No te provoca algo? Cambias solo esa comida.
          </p>
        </div>
        {/* Escritorio: matriz 7×3 con las etiquetas de comida una sola vez por fila */}
        <div className="mt-14 hidden overflow-hidden rounded-[2rem] border border-line bg-paper lg:block">
          <table className="w-full table-fixed text-sm">
            <caption className="sr-only">Semana de ejemplo</caption>
            <thead>
              <tr className="border-b border-line">
                <th className="w-28" />
                {WEEK.map((w) => (
                  <th key={w.d} scope="col" className="px-4 py-4 text-left font-display text-xl font-semibold">{w.d}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {([["b", "Desayuno", "bg-saffron"], ["l", "Almuerzo", "bg-basil"], ["c", "Cena", "bg-tomato"]] as const).map(([k, label, dot]) => (
                <tr key={k} className="border-b border-line/60 last:border-0">
                  <th scope="row" className="px-5 py-4 text-left align-top text-xs font-semibold text-muted">
                    <span className="inline-flex items-center gap-1.5"><span aria-hidden className={`size-1.5 rounded-full ${dot}`} />{label}</span>
                  </th>
                  {WEEK.map((w) => (
                    <td key={w.d} className="px-4 py-4 align-top font-display leading-snug">{w[k]}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {/* Móvil/tablet: un bloque por día */}
        <div className="mt-14 grid grid-cols-1 gap-px overflow-hidden rounded-[2rem] border border-line bg-line sm:grid-cols-2 lg:hidden">
          {WEEK.map((w) => (
            <div key={w.d} className="bg-paper p-5">
              <p className="font-display text-2xl font-semibold">{w.d}</p>
              <dl className="mt-4 space-y-3 text-sm">
                <div><dt className="text-xs font-semibold text-muted">Desayuno</dt><dd>{w.b}</dd></div>
                <div><dt className="text-xs font-semibold text-muted">Almuerzo</dt><dd>{w.l}</dd></div>
                <div><dt className="text-xs font-semibold text-muted">Cena</dt><dd>{w.c}</dd></div>
              </dl>
            </div>
          ))}
        </div>
      </section>

      {/* EL CHAT */}
      <section className="bg-paper">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-24 sm:px-8 sm:py-32 lg:grid-cols-2 lg:items-center">
          <div>
            <h2 className="font-display text-4xl leading-tight font-semibold sm:text-6xl">Pregúntale como a un amigo que cocina bien.</h2>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
              Qué hacer con lo que sobró, cómo reemplazar el huevo, una cena en 15 minutos. Sazón recuerda la conversación y responde con
              recetas claras: ingredientes, pasos y un consejo saludable.
            </p>
          </div>
          <div className="space-y-4 rounded-[2rem] bg-cream p-5 sm:p-8" aria-label="Ejemplo de conversación">
            <p className="ml-auto max-w-[85%] rounded-3xl rounded-br-md bg-basil px-4 py-3 text-paper">
              Llegué tarde y solo tengo 2 huevos, espinaca y media cebolla. ¿Qué ceno?
            </p>
            <div className="max-w-[92%] rounded-3xl rounded-tl-md border border-line bg-paper px-5 py-4 text-sm leading-relaxed shadow-soft">
              <p className="font-display text-lg font-semibold">Tortilla de espinaca y cebolla</p>
              <p className="text-muted">10 min · 1 porción</p>
              <ol className="mt-3 list-decimal space-y-1 pl-5">
                <li>Sofríe la cebolla en una cucharadita de aceite hasta que esté transparente.</li>
                <li>Agrega un puñado de espinaca y deja que se marchite.</li>
                <li>Bate los huevos con sal, viértelos encima y cocina tapado a fuego bajo 4 minutos.</li>
              </ol>
              <p className="mt-3 rounded-xl bg-basil-100 px-3 py-2 text-basil-700">Tip: acompáñala con tomate en rodajas para sumar fibra.</p>
            </div>
          </div>
        </div>
      </section>

      {/* LÍMITES */}
      <section className="mx-auto max-w-7xl px-5 py-24 sm:px-8">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.4fr]">
          <h2 className="font-display text-3xl leading-tight font-semibold sm:text-5xl">Sabe de cocina. Y sabe hasta dónde llega.</h2>
          <ul className="grid gap-6 text-lg sm:grid-cols-3">
            <li>
              <p className="font-bold">No diagnostica</p>
              <p className="mt-2 text-base text-muted">Si mencionas una condición médica, te orienta en general y te recomienda hablar con un profesional.</p>
            </li>
            <li>
              <p className="font-bold">Respeta tus alergias</p>
              <p className="mt-2 text-base text-muted">Las tiene en cuenta en cada receta y en cada plan, y te avisa de la contaminación cruzada.</p>
            </li>
            <li>
              <p className="font-bold">Dice cuando no sabe</p>
              <p className="mt-2 text-base text-muted">Las calorías y los valores nutricionales los da como estimaciones, nunca como cifras exactas.</p>
            </li>
          </ul>
        </div>
      </section>

      <footer className="on-dark bg-[#203b27] text-cream">
        <div className="mx-auto flex max-w-7xl flex-col items-start gap-8 px-5 py-20 sm:px-8 md:flex-row md:items-end md:justify-between">
          <p className="max-w-xl font-display text-4xl leading-tight font-semibold sm:text-5xl">Esta semana, come distinto.</p>
          <Link href={loggedIn ? "/planner" : "/register"} className="rounded-full bg-tomato px-7 py-4 font-bold text-white hover:brightness-110">
            {loggedIn ? "Ver mi semana" : "Crear mi cuenta"}
          </Link>
        </div>
        <p className="mx-auto max-w-7xl px-5 pb-8 text-sm text-cream/60 sm:px-8">Ingeniería Web · Proyecto integrador AI Expert Chat · 2026</p>
      </footer>
    </main>
  );
}
