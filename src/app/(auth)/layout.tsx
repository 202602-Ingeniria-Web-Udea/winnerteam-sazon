import { Logo } from "@/components/ui/Logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="grid min-h-dvh lg:grid-cols-2">
      <section className="relative hidden overflow-hidden bg-basil p-12 text-paper lg:flex lg:flex-col lg:justify-between">
        <Logo className="text-paper" />
        <div>
          <p className="font-display text-5xl leading-tight">
            ¿Qué cocino hoy?
            <br />
            <span className="italic text-saffron">Ya no es problema.</span>
          </p>
          <p className="mt-6 max-w-md text-paper/80">
            Recetas saludables para una persona, sustituciones con lo que tengas en la nevera y un plan semanal que no se repite.
          </p>
        </div>
        <div aria-hidden className="pointer-events-none absolute -right-24 -bottom-24 h-96 w-96 rounded-full bg-tomato/30 blur-3xl" />
        <p className="text-sm text-paper/60">Ingeniería Web · Proyecto integrador</p>
      </section>
      <section className="flex items-center justify-center px-5 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-10 lg:hidden"><Logo /></div>
          {children}
        </div>
      </section>
    </main>
  );
}
