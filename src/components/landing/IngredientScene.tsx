"use client";

import { useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import * as THREE from "three";
import { INGREDIENTS, type IngredientName } from "./ingredients";

interface Item {
  name: IngredientName;
  pos: [number, number, number];
  scale: number;
  rot: [number, number, number];
  /** cuánto sube con el scroll: capas cercanas (z alto) se mueven más rápido */
  depth: number;
  mobile?: boolean;
}

// Tres capas de profundidad: fondo (z≈-4), media (z≈-1), frente (z≈1.5)
const ITEMS: Item[] = [
  { name: "tomato", pos: [2.6, 1.0, 0.8], scale: 0.85, rot: [0.2, 0.4, 0], depth: 1.4, mobile: true },
  { name: "avocado", pos: [4.1, -0.9, 0.2], scale: 0.95, rot: [0.25, -0.3, 0.35], depth: 1.2, mobile: true },
  { name: "lemon", pos: [1.3, -1.7, 1.6], scale: 0.6, rot: [0.9, 0.3, 0.2], depth: 1.9 },
  { name: "basil", pos: [5.2, 1.6, -1.2], scale: 0.7, rot: [0.4, 0.6, -0.7], depth: 0.8, mobile: true },
  { name: "egg", pos: [3.3, -2.4, -1.5], scale: 0.7, rot: [0.5, 0, 0.6], depth: 0.7 },
  { name: "chili", pos: [-5.9, -3.2, 0.2], scale: 0.75, rot: [0, 0.3, -0.8], depth: 1.3, mobile: true },
  { name: "mushroom", pos: [6.2, -1.6, -3.4], scale: 0.9, rot: [0.3, 0.2, 0.2], depth: 0.5 },
  { name: "garlic", pos: [-2.2, 2.8, -3.0], scale: 0.75, rot: [0.2, 0.5, 0.3], depth: 0.45 },
  { name: "carrot", pos: [0.4, 2.6, -1.8], scale: 0.7, rot: [0.2, 0, -1.1], depth: 0.75 },
  { name: "basil", pos: [-8.2, 3.6, -5], scale: 0.9, rot: [0.6, -0.4, 0.8], depth: 0.35 },
  { name: "tomato", pos: [-9.5, -4.4, -6], scale: 0.9, rot: [0, 0, 0], depth: 0.3 },
];

function Rig({ pointerRef, still }: { pointerRef: React.RefObject<[number, number]>; still: boolean }) {
  useFrame(({ camera }) => {
    if (still) return;
    const [px, py] = pointerRef.current;
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, px * 0.6, 0.05);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, py * 0.35, 0.05);
    camera.lookAt(0, 0, 0);
  });
  return null;
}

function Ingredient({ item, scrollRef, still }: { item: Item; scrollRef: React.RefObject<number>; still: boolean }) {
  const ref = useRef<THREE.Group>(null);
  const Model = INGREDIENTS[item.name];
  useFrame(() => {
    if (!ref.current || still) return;
    const p = scrollRef.current;
    // Parallax: cada capa sube a una velocidad distinta y gira un poco al hacer scroll
    ref.current.position.y = THREE.MathUtils.lerp(ref.current.position.y, item.pos[1] + p * item.depth * 2.4, 0.12);
    ref.current.rotation.y = item.rot[1] + p * item.depth * 1.6;
  });
  const body = (
    <group rotation={item.rot}>
      <Model />
    </group>
  );
  return (
    <group ref={ref} position={item.pos} scale={item.scale}>
      {still ? body : (
        <Float speed={1.2 + item.depth * 0.6} rotationIntensity={0.6} floatIntensity={0.7}>
          {body}
        </Float>
      )}
    </group>
  );
}

export default function IngredientScene() {
  const scrollRef = useRef(0);
  const pointerRef = useRef<[number, number]>([0, 0]);
  const [mobile] = useState(() => typeof window !== "undefined" && window.matchMedia("(max-width: 767px)").matches);
  const [still] = useState(() => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  useEffect(() => {
    const onScroll = () => {
      scrollRef.current = Math.min(window.scrollY / window.innerHeight, 1.5);
    };
    const onPointer = (e: PointerEvent) => {
      pointerRef.current = [(e.clientX / window.innerWidth) * 2 - 1, -((e.clientY / window.innerHeight) * 2 - 1)];
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointer, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointer);
    };
  }, []);

  const items = mobile
    ? ITEMS.filter((i) => i.mobile).map((i) => ({ ...i, pos: [i.pos[0] * 0.35 + 0.3, i.pos[1] - 2.5, i.pos[2]] as Item["pos"], scale: i.scale * 0.75 }))
    : ITEMS;

  return (
    <Canvas
      camera={{ position: [0, 0, 9], fov: 38 }}
      dpr={mobile ? [1, 1.5] : [1, 2]}
      frameloop={still ? "demand" : "always"}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      aria-hidden
    >
      <hemisphereLight args={["#fff6e0", "#1b3322", 1.1]} />
      <directionalLight position={[4, 6, 5]} intensity={2.2} color="#fff1d6" />
      <directionalLight position={[-5, -2, 3]} intensity={0.6} color="#9fd3a8" />
      <Rig pointerRef={pointerRef} still={still} />
      {items.map((item, i) => (
        <Ingredient key={`${item.name}-${i}`} item={item} scrollRef={scrollRef} still={still} />
      ))}
    </Canvas>
  );
}
