"use client";

import dynamic from "next/dynamic";

// Three.js solo en el cliente y cargado de forma diferida para no bloquear el primer render.
const IngredientScene = dynamic(() => import("./IngredientScene"), { ssr: false, loading: () => null });

export function HeroCanvas() {
  return (
    <div className="pointer-events-none absolute inset-0">
      <IngredientScene />
    </div>
  );
}
