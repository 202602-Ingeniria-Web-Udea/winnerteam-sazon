"use client";

/**
 * Ingredientes low-poly modelados con geometría procedural de Three.js (sin assets externos).
 * Cada componente se dibuja centrado en el origen con un tamaño aproximado de 1 unidad.
 */
import { useMemo } from "react";
import * as THREE from "three";

const mat = (color: string, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) => (
  <meshStandardMaterial color={color} flatShading roughness={0.55} metalness={0.02} {...extra} />
);

function lathe(points: [number, number][], segments = 14, phiLength = Math.PI * 2, phiStart = 0) {
  return new THREE.LatheGeometry(
    points.map(([x, y]) => new THREE.Vector2(x, y)),
    segments,
    phiStart,
    phiLength,
  );
}

export function Tomato() {
  return (
    <group>
      <mesh scale={[1, 0.82, 1]}>
        <icosahedronGeometry args={[0.8, 2]} />
        {mat("#e2412a", { roughness: 0.35 })}
      </mesh>
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh key={i} position={[0, 0.63, 0]} rotation={[0, (i / 5) * Math.PI * 2, 0.95]}>
          <coneGeometry args={[0.07, 0.42, 4]} />
          {mat("#3d7a32")}
        </mesh>
      ))}
      <mesh position={[0, 0.75, 0]}>
        <cylinderGeometry args={[0.035, 0.05, 0.22, 5]} />
        {mat("#2f5d26")}
      </mesh>
    </group>
  );
}

export function AvocadoHalf() {
  const profile: [number, number][] = [
    [0, -0.85], [0.42, -0.78], [0.62, -0.5], [0.66, -0.15], [0.55, 0.2], [0.4, 0.5], [0.28, 0.78], [0, 0.9],
  ];
  const skin = useMemo(() => lathe(profile, 16, Math.PI, Math.PI / 2), []); // cáscara detrás (z ≤ 0), corte mirando a la cámara // eslint-disable-line react-hooks/exhaustive-deps
  const face = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, profile[0][1]);
    profile.forEach(([x, y]) => s.lineTo(x * 0.94, y * 0.96));
    [...profile].reverse().forEach(([x, y]) => s.lineTo(-x * 0.94, y * 0.96));
    return new THREE.ShapeGeometry(s);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <group>
      <mesh geometry={skin}>{mat("#2c4a1e", { side: THREE.DoubleSide })}</mesh>
      <mesh geometry={face} rotation={[0, 0, 0]} position={[0, 0, 0.001]}>
        {mat("#c9d87a", { side: THREE.DoubleSide })}
      </mesh>
      <mesh geometry={face} scale={[0.82, 0.86, 1]} position={[0, -0.03, 0.006]}>
        {mat("#e8e39a", { side: THREE.DoubleSide })}
      </mesh>
      <mesh position={[0, -0.22, 0.05]} scale={[1, 1.08, 0.7]}>
        <icosahedronGeometry args={[0.3, 1]} />
        {mat("#7a4a26", { roughness: 0.3 })}
      </mesh>
    </group>
  );
}

export function LemonSlice() {
  return (
    <group rotation={[Math.PI / 2, 0, 0]}>
      <mesh>
        <cylinderGeometry args={[0.85, 0.85, 0.16, 20]} />
        {mat("#f2c230")}
      </mesh>
      <mesh position={[0, 0.082, 0]}>
        <cylinderGeometry args={[0.76, 0.76, 0.01, 20]} />
        {mat("#fbf1b8")}
      </mesh>
      {Array.from({ length: 8 }).map((_, i) => (
        <mesh key={i} position={[0, 0.09, 0]} rotation={[0, (i / 8) * Math.PI * 2, 0]}>
          <boxGeometry args={[0.035, 0.01, 1.42]} />
          {mat("#fffdf0")}
        </mesh>
      ))}
      {Array.from({ length: 8 }).map((_, i) => {
        const a = ((i + 0.5) / 8) * Math.PI * 2;
        return (
          <mesh key={`p${i}`} position={[Math.cos(a) * 0.42, 0.095, Math.sin(a) * 0.42]} rotation={[0, -a, 0]} scale={[1.6, 0.2, 0.7]}>
            <sphereGeometry args={[0.18, 6, 4]} />
            {mat("#f7dc5c")}
          </mesh>
        );
      })}
    </group>
  );
}

export function BasilLeaf() {
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, -0.9);
    s.bezierCurveTo(0.7, -0.5, 0.6, 0.5, 0, 0.95);
    s.bezierCurveTo(-0.6, 0.5, -0.7, -0.5, 0, -0.9);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 1, curveSegments: 8 });
    // curva suave para que no se vea plana
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      pos.setZ(i, pos.getZ(i) + x * x * 0.45);
    }
    g.computeVertexNormals();
    return g;
  }, []);
  return (
    <group>
      <mesh geometry={geo}>{mat("#3f8f3a", { roughness: 0.45 })}</mesh>
      <mesh position={[0, 0, 0.07]}>
        <boxGeometry args={[0.03, 1.6, 0.02]} />
        {mat("#7cc06a")}
      </mesh>
      <mesh position={[0, -1.05, 0.02]}>
        <cylinderGeometry args={[0.025, 0.03, 0.35, 5]} />
        {mat("#2f6d2a")}
      </mesh>
    </group>
  );
}

export function Egg() {
  const geo = useMemo(
    () => lathe([[0, -0.75], [0.38, -0.66], [0.55, -0.35], [0.56, 0], [0.47, 0.35], [0.3, 0.62], [0, 0.78]], 14),
    [],
  );
  return <mesh geometry={geo}>{mat("#f3e6cf", { roughness: 0.7 })}</mesh>;
}

export function Chili() {
  const geo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.1, 0.8, 0),
      new THREE.Vector3(0.05, 0.3, 0),
      new THREE.Vector3(0.05, -0.3, 0.05),
      new THREE.Vector3(-0.25, -0.8, 0),
    ]);
    const g = new THREE.TubeGeometry(curve, 16, 0.2, 7);
    // estrecha la punta
    const pos = g.attributes.position;
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      const t = THREE.MathUtils.clamp((0.8 - v.y) / 1.6, 0, 1);
      const p = curve.getPoint(t);
      const k = 1 - t * 0.85;
      pos.setXYZ(i, p.x + (v.x - p.x) * k, v.y, p.z + (v.z - p.z) * k);
    }
    g.computeVertexNormals();
    return g;
  }, []);
  return (
    <group>
      <mesh geometry={geo}>{mat("#c8231c", { roughness: 0.25 })}</mesh>
      <mesh position={[-0.12, 0.95, 0]} rotation={[0, 0, 0.3]}>
        <cylinderGeometry args={[0.05, 0.12, 0.3, 6]} />
        {mat("#3a6b2a")}
      </mesh>
    </group>
  );
}

export function Mushroom() {
  return (
    <group>
      <mesh position={[0, 0.15, 0]} scale={[1, 0.75, 1]}>
        <sphereGeometry args={[0.7, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2]} />
        {mat("#a87a55", { side: THREE.DoubleSide })}
      </mesh>
      <mesh position={[0, 0.15, 0]} rotation={[Math.PI, 0, 0]}>
        <circleGeometry args={[0.69, 12]} />
        {mat("#e6d2b5")}
      </mesh>
      <mesh position={[0, -0.3, 0]}>
        <cylinderGeometry args={[0.2, 0.26, 0.9, 8]} />
        {mat("#efe3cf")}
      </mesh>
    </group>
  );
}

export function Garlic() {
  const geo = useMemo(
    () => lathe([[0, -0.6], [0.4, -0.52], [0.62, -0.2], [0.58, 0.15], [0.32, 0.45], [0.1, 0.7], [0.04, 0.95], [0, 0.97]], 10),
    [],
  );
  return (
    <group>
      <mesh geometry={geo}>{mat("#f1ece0", { roughness: 0.8 })}</mesh>
      {Array.from({ length: 6 }).map((_, i) => (
        <mesh key={i} rotation={[0, (i / 6) * Math.PI * 2, 0]} position={[0, 0, 0]}>
          <torusGeometry args={[0.6, 0.012, 3, 10, Math.PI * 0.6]} />
          {mat("#d9ccb3")}
        </mesh>
      ))}
    </group>
  );
}

export function Carrot() {
  return (
    <group>
      <mesh rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.3, 1.7, 8, 4]} />
        {mat("#ec7a1e")}
      </mesh>
      {[-0.35, 0, 0.35].map((r, i) => (
        <mesh key={i} position={[r * 0.4, 1.05, 0]} rotation={[0, 0, r]}>
          <coneGeometry args={[0.07, 0.55, 4]} />
          {mat("#4a8f34")}
        </mesh>
      ))}
    </group>
  );
}

export const INGREDIENTS = {
  tomato: Tomato,
  avocado: AvocadoHalf,
  lemon: LemonSlice,
  basil: BasilLeaf,
  egg: Egg,
  chili: Chili,
  mushroom: Mushroom,
  garlic: Garlic,
  carrot: Carrot,
} as const;

export type IngredientName = keyof typeof INGREDIENTS;
