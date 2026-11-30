import Link from "next/link";

/**
 * Isotipo de Sazón: un tomate con forma de burbuja de chat (la conversación),
 * coronado por una hoja de albahaca y un destello de azafrán (la IA).
 * Los colores son fijos para que funcione igual sobre crema y sobre verde oscuro.
 */
export function LogoMark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden focusable="false">
      {/* Cuerpo: tomate + cola de burbuja */}
      <path
        d="M20 9.5c8 0 14 5.6 14 13.2S28 36 20 36c-2.4 0-4.6-.5-6.5-1.4L6.6 37l1.9-6.1C6.9 28.6 6 25.8 6 22.7 6 15.1 12 9.5 20 9.5Z"
        fill="#e04e2b"
      />
      {/* Sombra inferior para dar volumen */}
      <path d="M33.6 25.5C32.2 31.6 26.6 36 20 36c-2.4 0-4.6-.5-6.5-1.4 9.2.6 17.6-3.3 20.1-9.1Z" fill="#a8391a" opacity=".35" />
      {/* Brillo */}
      <path d="M12.2 17.2c1.3-2.3 3.6-3.9 6.3-4.4" stroke="#fffdf8" strokeWidth="2.2" strokeLinecap="round" fill="none" opacity=".7" />
      {/* Tallo */}
      <path d="M20 10.5V6.8" stroke="#244a2e" strokeWidth="2.2" strokeLinecap="round" />
      {/* Hoja de albahaca */}
      <path d="M20 7.6c1.6-4 6-5.6 10.4-4.4-1.2 4.2-5.6 6.4-10.4 4.4Z" fill="#4f8a52" />
      <path d="M20.8 7.2c2.6-1.4 5.2-2.3 8-2.8" stroke="#2f5d3a" strokeWidth=".9" strokeLinecap="round" fill="none" />
      {/* Destello de azafrán */}
      <path d="M33.5 9.5l.9 2.4 2.4.9-2.4.9-.9 2.4-.9-2.4-2.4-.9 2.4-.9Z" fill="#f2b13b" />
      {/* Puntos de "escribiendo" */}
      <g fill="#fffdf8">
        <circle cx="14.6" cy="24.2" r="1.7" />
        <circle cx="20" cy="24.2" r="1.7" />
        <circle cx="25.4" cy="24.2" r="1.7" />
      </g>
    </svg>
  );
}

export function Logo({ href = "/", className = "" }: { href?: string; className?: string }) {
  return (
    <Link
      href={href}
      aria-label="Sazón, ir al inicio"
      className={`group inline-flex items-center gap-2 font-display text-2xl font-semibold tracking-tight ${className}`}
    >
      <LogoMark className="h-9 w-9 shrink-0 transition-transform duration-300 group-hover:-rotate-6" />
      <span>
        Saz<span className="text-tomato">ó</span>n
      </span>
    </Link>
  );
}
