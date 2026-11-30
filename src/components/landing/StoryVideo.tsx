"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Volume2, VolumeX } from "lucide-react";

const REDUCED = "(prefers-reduced-motion: reduce)";
const subscribeReduced = (cb: () => void) => {
  const mq = window.matchMedia(REDUCED);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

/**
 * Corto animado de la mascota. Se reproduce en silencio y en bucle solo mientras
 * está en pantalla (no descarga nada hasta entonces). Con "reducir movimiento"
 * no arranca solo: muestra el póster y los controles nativos.
 */
export function StoryVideo() {
  const ref = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);
  const reduced = useSyncExternalStore(subscribeReduced, () => window.matchMedia(REDUCED).matches, () => false);

  // React no refleja `muted` de forma fiable; se fija en el elemento antes de llamar a play().
  useEffect(() => {
    if (ref.current) ref.current.muted = muted;
  }, [muted]);

  useEffect(() => {
    const video = ref.current;
    if (!video || reduced) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) video.play().catch(() => {});
        else video.pause();
      },
      { threshold: 0.4 },
    );
    io.observe(video);
    return () => io.disconnect();
  }, [reduced]);

  return (
    <div className="relative overflow-hidden rounded-[2rem] border border-line bg-[#203b27] shadow-soft">
      <video
        ref={ref}
        className="aspect-video w-full object-cover"
        poster="/video/sazon-historia-poster.jpg"
        preload="none"
        muted
        loop
        playsInline
        controls={reduced}
        aria-label="Animación: Sazón, un tomate con forma de burbuja de chat, despierta en una nevera casi vacía, cocina huevos con espinaca y arepa, y sirve la cena."
      >
        <source src="/video/sazon-historia.webm" type="video/webm" />
        <source src="/video/sazon-historia.mp4" type="video/mp4" />
      </video>
      {!reduced && (
        <button
          type="button"
          onClick={() => setMuted((m) => !m)}
          aria-pressed={!muted}
          className="absolute right-4 bottom-4 inline-flex items-center gap-2 rounded-full bg-ink/60 px-4 py-2 text-sm font-semibold text-cream backdrop-blur transition hover:bg-ink/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-saffron"
        >
          {muted ? <VolumeX size={16} aria-hidden /> : <Volume2 size={16} aria-hidden />}
          {muted ? "Activar sonido" : "Silenciar"}
        </button>
      )}
    </div>
  );
}
