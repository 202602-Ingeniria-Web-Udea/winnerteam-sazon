"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Panel superpuesto basado en <dialog> nativo (foco atrapado, Esc para cerrar, fondo y
 * devolución del foco gratis). Lateral derecho en escritorio, hoja inferior en móvil.
 * El contenido solo se monta mientras está abierto.
 */
export function Sheet({
  open,
  onClose,
  labelledBy,
  children,
  wide = false,
}: {
  open: boolean;
  onClose: () => void;
  labelledBy: string;
  children: ReactNode;
  wide?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={labelledBy}
      onClose={() => open && onClose()}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className={`fixed inset-0 m-0 ml-auto h-dvh max-h-none w-full bg-paper p-0 text-ink shadow-xl sm:rounded-l-3xl max-sm:mt-auto max-sm:h-auto max-sm:max-h-[88dvh] max-sm:max-w-none max-sm:rounded-t-3xl ${
        wide ? "max-w-[480px]" : "max-w-[440px]"
      }`}
    >
      {open && <div className="flex h-full max-h-[inherit] flex-col">{children}</div>}
    </dialog>
  );
}
