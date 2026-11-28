"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MessageCircle, CalendarDays, ShieldCheck, LogOut } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { signOut } from "@/app/auth/actions";

const LINKS = [
  { href: "/chat", label: "Chat", icon: MessageCircle },
  { href: "/planner", label: "Planificador", icon: CalendarDays },
];

export function AppNav({ name, isAdmin }: { name: string; isAdmin: boolean }) {
  const path = usePathname();
  const links = isAdmin ? [...LINKS, { href: "/admin", label: "Admin", icon: ShieldCheck }] : LINKS;
  return (
    <header className="flex h-16 shrink-0 items-center gap-2 border-b border-line bg-paper/80 px-3 backdrop-blur sm:px-5">
      <Logo href="/chat" className="mr-2 text-xl sm:mr-6" />
      <nav className="flex flex-1 items-center gap-1">
        {links.map(({ href, label, icon: Icon }) => {
          const active = path.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold transition ${
                active ? "bg-basil-100 text-basil-700" : "text-ink hover:bg-basil-100"
              }`}
            >
              <Icon size={16} aria-hidden />
              <span className="sr-only sm:not-sr-only">{label}</span>
            </Link>
          );
        })}
      </nav>
      <span className="hidden items-center gap-2 md:flex">
        <span className="max-w-40 truncate text-sm text-muted" title={name}>{name}</span>
        {isAdmin && <span className="shrink-0 rounded-full bg-saffron/30 px-2 py-0.5 text-xs font-semibold text-ink">Admin</span>}
      </span>
      <form action={signOut}>
        <button className="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold text-muted hover:bg-tomato-100 hover:text-tomato-700" title="Cerrar sesión">
          <LogOut size={16} aria-hidden />
          <span className="sr-only sm:not-sr-only">Salir</span>
        </button>
      </form>
    </header>
  );
}
