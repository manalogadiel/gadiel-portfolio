"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { WebGLErrorBoundary } from "./WebGLErrorBoundary";

function createSoftDotTexture(): THREE.CanvasTexture {
  const size = 48;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0, "rgba(255,255,255,0.95)");
    grad.addColorStop(0.45, "rgba(255,255,255,0.28)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  return tex;
}

function AmbientStageField({
  accentHex,
  theme,
  reducedMotion
}: {
  accentHex: string;
  theme: "dark" | "light";
  reducedMotion: boolean;
}) {
  const matRef = useRef<THREE.PointsMaterial>(null);
  const pointsRef = useRef<THREE.Points>(null);
  const targetColor = useMemo(() => new THREE.Color(accentHex), [accentHex]);
  const texture = useMemo(() => createSoftDotTexture(), []);

  const count = 48;
  const { geometry, bases, phases } = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const b = new Float32Array(count * 3);
    const ph = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * 14;
      const y = (Math.random() - 0.5) * 7.5;
      const z = -3.5 + Math.random() * 4.5;
      pos[i * 3] = x;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = z;
      b[i * 3] = x;
      b[i * 3 + 1] = y;
      b[i * 3 + 2] = z;
      ph[i] = Math.random() * Math.PI * 2;
    }

    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return { geometry: geo, bases: b, phases: ph };
  }, []);

  useEffect(() => {
    return () => {
      geometry.dispose();
      texture.dispose();
    };
  }, [geometry, texture]);

  useFrame((state, delta) => {
    if (matRef.current) {
      matRef.current.color.lerp(targetColor, Math.min(1, delta * 3.5));
    }
    if (reducedMotion || !pointsRef.current) return;

    const t = state.clock.elapsedTime;
    const attr = geometry.getAttribute("position") as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;
    for (let i = 0; i < count; i++) {
      const ph = phases[i];
      arr[i * 3] = bases[i * 3] + Math.sin(t * 0.24 + ph) * 0.28;
      arr[i * 3 + 1] = bases[i * 3 + 1] + Math.cos(t * 0.19 + ph * 1.2) * 0.22;
    }
    attr.needsUpdate = true;
  });

  return (
    <points ref={pointsRef} geometry={geometry}>
      <pointsMaterial
        ref={matRef}
        map={texture}
        color={accentHex}
        size={0.28}
        sizeAttenuation
        transparent
        opacity={theme === "dark" ? 0.32 : 0.18}
        blending={theme === "dark" ? THREE.AdditiveBlending : THREE.NormalBlending}
        depthWrite={false}
      />
    </points>
  );
}

export function ConsoleStage3D({
  accentHex,
  theme,
  reducedMotion
}: {
  accentHex: string;
  theme: "dark" | "light";
  reducedMotion: boolean;
}) {
  return (
    <div className="pointer-events-none fixed inset-0 z-0" aria-hidden="true">
      <WebGLErrorBoundary fallback={null}>
        <Canvas
          dpr={[1, 1.5]}
          camera={{ position: [0, 0, 6.5], fov: 45 }}
          gl={{ alpha: true, antialias: false, powerPreference: "low-power" }}
        >
          <AmbientStageField
            accentHex={accentHex}
            theme={theme}
            reducedMotion={reducedMotion}
          />
        </Canvas>
      </WebGLErrorBoundary>
    </div>
  );
}
