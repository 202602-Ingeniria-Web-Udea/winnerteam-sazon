import { Logo } from "@/components/ui/Logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="grid min-h-dvh lg:grid-cols-2">
      <section className="on-dark relative hidden overflow-hidden bg-[#203b27] p-12 text-cream lg:flex lg:flex-col lg:justify-between">
        <Logo className="text-cream" />
        <div>
          <p className="font-display text-6xl leading-[0.95] font-semibold tracking-tight" style={{ fontVariationSettings: '"SOFT" 100, "opsz" 144' }}>
            ¿Qué cocino hoy?
          </p>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-cream/80">
            Recetas saludables para una persona, sustituciones con lo que tengas en la nevera y un plan semanal que no se repite.
          </p>
        </div>
        <p className="text-sm text-cream/60">Ingeniería Web · Proyecto integrador</p>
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
