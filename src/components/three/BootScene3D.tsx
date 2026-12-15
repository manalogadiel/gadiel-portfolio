"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { WebGLErrorBoundary } from "./WebGLErrorBoundary";

export interface BootPointerState {
  x: number; // NDC -1 (left) to +1 (right)
  y: number; // NDC -1 (bottom) to +1 (top)
  vx: number; // NDC delta X per pointer move
  vy: number; // NDC delta Y per pointer move
  active: boolean;
}

function createSoftBokehTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0, "rgba(255, 255, 255, 1)");
    grad.addColorStop(0.24, "rgba(234, 244, 255, 0.78)");
    grad.addColorStop(0.58, "rgba(94, 178, 255, 0.22)");
    grad.addColorStop(1, "rgba(43, 151, 245, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

const CAMERA_Z = 6.8;
const CAMERA_FOV = 42;
const TAN_HALF_FOV = Math.tan(THREE.MathUtils.degToRad(CAMERA_FOV) * 0.5);

/* Carbon Monochrome + Cool Studio Blue dust wave with strictly localized cursor air-wake */
function CarbonDustWave({
  visible,
  reducedMotion,
  pointerRef
}: {
  visible: boolean;
  reducedMotion: boolean;
  pointerRef: React.MutableRefObject<BootPointerState>;
}) {
  const nearMatRef = useRef<THREE.PointsMaterial>(null);
  const farMatRef = useRef<THREE.PointsMaterial>(null);

  const texture = useMemo(() => createSoftBokehTexture(), []);

  const buildLayer = (count: number, zMin: number, zMax: number, spreadY: number) => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const baseX = new Float32Array(count);
    const offsetY = new Float32Array(count);
    const baseZ = new Float32Array(count);
    const speeds = new Float32Array(count);
    const phases = new Float32Array(count);
    const dispX = new Float32Array(count);
    const dispY = new Float32Array(count);
    const velX = new Float32Array(count);
    const velY = new Float32Array(count);

    const pureFrost = new THREE.Color("#ffffff");
    const brushedSilver = new THREE.Color("#d7dde8");
    const iceBlue = new THREE.Color("#63c4ff");
    const studioBlue = new THREE.Color("#2b97f5");

    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * 16.5;
      const bandSlope = x * 0.14 - 0.45;
      const inBand = Math.random() < 0.76;
      const oy = inBand
        ? (Math.random() - 0.5) * spreadY + (Math.random() - 0.5) * spreadY * 0.6
        : (Math.random() - 0.5) * 7.6;
      const z = zMin + Math.random() * (zMax - zMin);

      baseX[i] = x;
      offsetY[i] = oy;
      baseZ[i] = z;
      speeds[i] = 0.08 + Math.random() * 0.14;
      phases[i] = Math.random() * Math.PI * 2;

      positions[i * 3] = x;
      positions[i * 3 + 1] = bandSlope + oy;
      positions[i * 3 + 2] = z;

      const roll = Math.random();
      const c =
        roll < 0.42
          ? pureFrost
          : roll < 0.72
          ? brushedSilver
          : roll < 0.9
          ? iceBlue
          : studioBlue;
      const intensity = 0.38 + Math.random() * 0.58;
      colors[i * 3] = c.r * intensity;
      colors[i * 3 + 1] = c.g * intensity;
      colors[i * 3 + 2] = c.b * intensity;
    }

    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return { geo, baseX, offsetY, baseZ, speeds, phases, dispX, dispY, velX, velY, count };
  };

  const nearLayer = useMemo(() => buildLayer(180, -1.2, 2.3, 1.9), []);
  const farLayer = useMemo(() => buildLayer(90, -4.4, -1.2, 3.2), []);

  useEffect(() => {
    return () => {
      nearLayer.geo.dispose();
      farLayer.geo.dispose();
      texture.dispose();
    };
  }, [nearLayer, farLayer, texture]);

  const opacityProgress = useRef(0);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    const targetOp = visible ? 1 : 0;
    opacityProgress.current = THREE.MathUtils.lerp(
      opacityProgress.current,
      targetOp,
      Math.min(1, dt * 1.45)
    );

    if (nearMatRef.current) nearMatRef.current.opacity = opacityProgress.current * 0.82;
    if (farMatRef.current) farMatRef.current.opacity = opacityProgress.current * 0.38;

    if (reducedMotion || opacityProgress.current < 0.005) return;

    const ptr = pointerRef.current;
    const ndcX = ptr.x;
    const ndcY = ptr.y;
    const ndcVx = ptr.vx;
    const ndcVy = ptr.vy;
    const isActive = ptr.active;

    // Decay pointer velocity so resting cursor stops adding wake momentum
    ptr.vx *= 0.72;
    ptr.vy *= 0.72;

    const aspect = state.size.width / Math.max(1, state.size.height);
    const drag = Math.exp(-3.4 * dt);
    const settle = Math.exp(-0.92 * dt);

    const updateLayer = (
      layer: typeof nearLayer,
      waveAmp: number,
      waveFreq: number,
      wakeRadius: number,
      wakeScale: number
    ) => {
      const attr = layer.geo.getAttribute("position") as THREE.BufferAttribute;
      const arr = attr.array as Float32Array;
      const radiusSq = wakeRadius * wakeRadius;

      for (let i = 0; i < layer.count; i++) {
        layer.baseX[i] += layer.speeds[i] * dt;
        if (layer.baseX[i] > 8.4) {
          layer.baseX[i] = -8.4;
          layer.dispX[i] = 0;
          layer.dispY[i] = 0;
          layer.velX[i] = 0;
          layer.velY[i] = 0;
        }

        const bx = layer.baseX[i];
        const ph = layer.phases[i];
        const by =
          bx * 0.14 -
          0.45 +
          Math.sin(bx * 0.38 + t * waveFreq + ph * 0.35) * waveAmp +
          Math.cos(t * 0.28 + ph) * 0.18 +
          layer.offsetY[i];
        const pz = layer.baseZ[i] + Math.sin(t * 0.22 + ph) * 0.18;

        const curX = bx + layer.dispX[i];
        const curY = by + layer.dispY[i];

        // Strictly localized cursor wake: ONLY dust inside the cursor's immediate path moves
        if (isActive) {
          const depth = CAMERA_Z - pz;
          const halfH = depth * TAN_HALF_FOV;
          const halfW = halfH * aspect;
          const cursorX = ndcX * halfW;
          const cursorY = ndcY * halfH;

          const dx = curX - cursorX;
          const dy = curY - cursorY;
          const distSq = dx * dx + dy * dy;

          if (distSq < radiusSq) {
            const dist = Math.sqrt(distSq) || 0.001;
            const falloff = 1 - dist / wakeRadius;
            const weight = falloff * falloff;
            const worldVx = ndcVx * halfW;
            const worldVy = ndcVy * halfH;
            const moveSpeed = Math.min(2.2, Math.hypot(worldVx, worldVy) * 16);

            const outwardPush = (0.45 + moveSpeed * 2.4) * weight * wakeScale * dt * 5.8;
            layer.velX[i] += (dx / dist) * outwardPush + worldVx * weight * wakeScale * 2.1;
            layer.velY[i] += (dy / dist) * outwardPush + worldVy * weight * wakeScale * 2.1;
          }
        }

        layer.velX[i] *= drag;
        layer.velY[i] *= drag;
        layer.dispX[i] = (layer.dispX[i] + layer.velX[i] * dt) * settle;
        layer.dispY[i] = (layer.dispY[i] + layer.velY[i] * dt) * settle;

        // Clamp max offset so particles float gracefully instead of flying off-screen
        const maxDisp = wakeRadius * 1.45;
        const dispMag = Math.hypot(layer.dispX[i], layer.dispY[i]);
        if (dispMag > maxDisp) {
          const clamp = maxDisp / dispMag;
          layer.dispX[i] *= clamp;
          layer.dispY[i] *= clamp;
        }

        arr[i * 3] = bx + layer.dispX[i];
        arr[i * 3 + 1] = by + layer.dispY[i];
        arr[i * 3 + 2] = pz;
      }
      attr.needsUpdate = true;
    };

    updateLayer(nearLayer, 0.42, 0.32, 0.88, 1.0);
    updateLayer(farLayer, 0.28, 0.2, 1.05, 0.48);
  });

  return (
    <>
      <points geometry={farLayer.geo}>
        <pointsMaterial
          ref={farMatRef}
          map={texture}
          size={0.38}
          sizeAttenuation
          transparent
          opacity={0}
          vertexColors
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>
      <points geometry={nearLayer.geo}>
        <pointsMaterial
          ref={nearMatRef}
          map={texture}
          size={0.14}
          sizeAttenuation
          transparent
          opacity={0}
          vertexColors
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>
    </>
  );
}

export function BootScene3D({
  showDust,
  reducedMotion,
  pointerRef
}: {
  showDust: boolean;
  reducedMotion: boolean;
  pointerRef: React.MutableRefObject<BootPointerState>;
}) {
  return (
    <div className="pointer-events-none absolute inset-0 z-[2]" aria-hidden="true">
      <WebGLErrorBoundary fallback={null}>
        <Canvas
          dpr={[1, 2]}
          camera={{ position: [0, 0, CAMERA_Z], fov: CAMERA_FOV }}
          gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
        >
          <CarbonDustWave
            visible={showDust}
            reducedMotion={reducedMotion}
            pointerRef={pointerRef}
          />
        </Canvas>
      </WebGLErrorBoundary>
    </div>
  );
}
