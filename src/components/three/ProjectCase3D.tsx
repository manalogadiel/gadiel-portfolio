"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { ProjectItem } from "@/data/portfolio";
import { WebGLErrorBoundary } from "./WebGLErrorBoundary";

function createProceduralCoverTexture(project: ProjectItem): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 768;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 512, 768);
    grad.addColorStop(0, project.swatch);
    grad.addColorStop(1, project.ambientB);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 768);

    // Subtle geometric accent arc
    ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
    ctx.beginPath();
    ctx.arc(410, 150, 210, 0, Math.PI * 2);
    ctx.fill();

    // Monogram code
    ctx.fillStyle = "#ffffff";
    ctx.font = "800 132px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(project.shortCode, 256, 310);

    // Bottom dark gradient + crisp title
    const scrim = ctx.createLinearGradient(0, 480, 0, 768);
    scrim.addColorStop(0, "rgba(8, 11, 19, 0)");
    scrim.addColorStop(1, "rgba(8, 11, 19, 0.92)");
    ctx.fillStyle = scrim;
    ctx.fillRect(0, 480, 512, 288);

    ctx.textAlign = "left";
    ctx.font = "800 48px sans-serif";
    ctx.fillStyle = "#f8fafc";
    ctx.fillText(project.title, 40, 648);

    ctx.font = "600 24px sans-serif";
    ctx.fillStyle = "rgba(241, 245, 249, 0.8)";
    ctx.fillText(project.tileSubtitle, 40, 696);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createBackCoverTexture(project: ProjectItem): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 768;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    ctx.fillStyle = "#121726";
    ctx.fillRect(0, 0, 512, 768);

    // Top accent stripe matching project palette
    ctx.fillStyle = project.swatch;
    ctx.fillRect(0, 0, 512, 110);

    ctx.fillStyle = "#ffffff";
    ctx.font = "800 34px sans-serif";
    ctx.fillText(project.title, 36, 68);

    ctx.fillStyle = "#aeb7cc";
    ctx.font = "600 22px sans-serif";
    ctx.fillText(`${project.category} · ${project.year}`, 36, 168);
    ctx.fillText(project.role, 36, 206);

    ctx.fillStyle = "#f4f6fa";
    ctx.font = "700 24px sans-serif";
    ctx.fillText("STACK", 36, 284);

    ctx.fillStyle = "#c7d1e4";
    ctx.font = "600 21px sans-serif";
    project.stack.slice(0, 6).forEach((tech, idx) => {
      ctx.fillText(`• ${tech}`, 40, 326 + idx * 38);
    });

    // Bottom console mark
    ctx.fillStyle = "#1ad1f5";
    ctx.font = "800 22px sans-serif";
    ctx.fillText("GM CONSOLE EDITION", 36, 706);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSpineTexture(project: ProjectItem): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 96;
  canvas.height = 768;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    ctx.fillStyle = "#d9323f";
    ctx.fillRect(0, 0, 96, 768);

    // Top GM badge square
    ctx.fillStyle = "#ffffff";
    ctx.font = "800 26px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("GM", 48, 56);

    // Rotated vertical project title on spine
    ctx.save();
    ctx.translate(48, 410);
    ctx.rotate(Math.PI / 2);
    ctx.fillStyle = "#ffffff";
    ctx.font = "800 32px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(project.title.toUpperCase(), 0, 10);
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function SwitchGameCaseMesh({
  project,
  dragRotation,
  reducedMotion
}: {
  project: ProjectItem;
  dragRotation: React.MutableRefObject<{ y: number; x: number; dragging: boolean }>;
  reducedMotion: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const [frontTex, setFrontTex] = useState<THREE.Texture | null>(null);

  const fallbackFront = useMemo(() => createProceduralCoverTexture(project), [project]);
  const backTex = useMemo(() => createBackCoverTexture(project), [project]);
  const spineTex = useMemo(() => createSpineTexture(project), [project]);

  useEffect(() => {
    let active = true;
    if (!project.cover) {
      setFrontTex(null);
      return;
    }
    const loader = new THREE.TextureLoader();
    let loadedTex: THREE.Texture | null = null;
    loader.load(
      project.cover,
      (tex) => {
        if (!active) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 4;
        loadedTex = tex;
        setFrontTex(tex);
      },
      undefined,
      () => {
        if (active) setFrontTex(null);
      }
    );
    return () => {
      active = false;
      if (loadedTex) loadedTex.dispose();
    };
  }, [project.cover]);

  useEffect(() => {
    return () => {
      fallbackFront.dispose();
      backTex.dispose();
      spineTex.dispose();
    };
  }, [fallbackFront, backTex, spineTex]);

  useFrame((state, delta) => {
    const grp = groupRef.current;
    if (!grp) return;

    if (!dragRotation.current.dragging && !reducedMotion) {
      dragRotation.current.y += delta * 0.28;
      dragRotation.current.x = THREE.MathUtils.lerp(dragRotation.current.x, 0.06, 0.04);
      grp.position.y = Math.sin(state.clock.elapsedTime * 1.6) * 0.055;
    }

    grp.rotation.y = THREE.MathUtils.lerp(grp.rotation.y, dragRotation.current.y, 0.14);
    grp.rotation.x = THREE.MathUtils.lerp(grp.rotation.x, dragRotation.current.x, 0.14);
  });

  const activeFront = frontTex || fallbackFront;

  return (
    <group ref={groupRef} rotation={[0.06, 0.36, 0]}>
      {/* Main Switch Case Body (Authentic tall narrow Switch box proportions) */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[1.95, 2.88, 0.26]} />
        {/* +X right edge */}
        <meshPhysicalMaterial
          attach="material-0"
          color="#1e2536"
          roughness={0.28}
          metalness={0.08}
          clearcoat={0.7}
        />
        {/* -X left Switch red spine */}
        <meshPhysicalMaterial
          attach="material-1"
          map={spineTex}
          roughness={0.26}
          metalness={0.05}
          clearcoat={0.75}
        />
        {/* +Y top polycarbonate rim */}
        <meshPhysicalMaterial
          attach="material-2"
          color="#242c40"
          roughness={0.24}
          metalness={0.08}
          clearcoat={0.8}
        />
        {/* -Y bottom rim */}
        <meshPhysicalMaterial
          attach="material-3"
          color="#171c29"
          roughness={0.3}
          metalness={0.08}
          clearcoat={0.6}
        />
        {/* +Z glossy front cover artwork */}
        <meshPhysicalMaterial
          attach="material-4"
          map={activeFront}
          roughness={0.2}
          metalness={0.04}
          clearcoat={0.9}
          clearcoatRoughness={0.14}
        />
        {/* -Z back cover specs */}
        <meshPhysicalMaterial
          attach="material-5"
          map={backTex}
          roughness={0.26}
          metalness={0.04}
          clearcoat={0.75}
        />
      </mesh>
    </group>
  );
}

export function ProjectCase3D({
  project,
  reducedMotion
}: {
  project: ProjectItem;
  reducedMotion: boolean;
}) {
  const dragRotation = useRef({ y: 0.36, x: 0.06, dragging: false });
  const lastPos = useRef({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);

  const fallback2D = (
    <div
      className="relative aspect-[3/4] w-full overflow-hidden rounded-[16px] shadow-[var(--shadow-tile)]"
      style={{ background: `linear-gradient(150deg, ${project.swatch}, ${project.ambientB})` }}
    >
      {project.cover ? (
        <img
          src={project.cover}
          alt={`${project.title} cover artwork`}
          className="h-full w-full object-cover"
        />
      ) : (
        <div className="flex h-full w-full flex-col justify-between p-5 text-white">
          <span className="text-4xl font-extrabold tracking-tight">{project.shortCode}</span>
          <div>
            <strong className="block text-lg">{project.title}</strong>
            <span className="text-xs opacity-80">{project.tileSubtitle}</span>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="flex flex-col gap-2">
      <div
        className={`relative aspect-[3/4] w-full overflow-hidden rounded-[16px] bg-[var(--bg-surface-elevated)] touch-none select-none ${
          isDragging ? "cursor-grabbing" : "cursor-grab"
        }`}
        onPointerDown={(e) => {
          dragRotation.current.dragging = true;
          setIsDragging(true);
          lastPos.current = { x: e.clientX, y: e.clientY };
          try {
            e.currentTarget.setPointerCapture(e.pointerId);
          } catch {
            // Safe fallback
          }
        }}
        onPointerMove={(e) => {
          if (!dragRotation.current.dragging) return;
          const dx = e.clientX - lastPos.current.x;
          const dy = e.clientY - lastPos.current.y;
          lastPos.current = { x: e.clientX, y: e.clientY };
          dragRotation.current.y += dx * 0.012;
          dragRotation.current.x = Math.max(
            -0.55,
            Math.min(0.55, dragRotation.current.x + dy * 0.008)
          );
        }}
        onPointerUp={(e) => {
          dragRotation.current.dragging = false;
          setIsDragging(false);
          try {
            if (e.currentTarget.hasPointerCapture(e.pointerId)) {
              e.currentTarget.releasePointerCapture(e.pointerId);
            }
          } catch {
            // Safe fallback
          }
        }}
        onPointerCancel={() => {
          dragRotation.current.dragging = false;
          setIsDragging(false);
        }}
        aria-label={`Interactive 3D game case for ${project.title}. Drag to rotate.`}
      >
        <WebGLErrorBoundary fallback={fallback2D}>
          <Canvas
            dpr={[1, 2]}
            camera={{ position: [0, 0, 5.55], fov: 36 }}
            gl={{ alpha: true, antialias: true }}
          >
            <ambientLight intensity={0.95} />
            <directionalLight position={[4, 5, 6]} intensity={1.7} color="#ffffff" />
            <directionalLight position={[-4, -2, 3]} intensity={0.65} color={project.swatch} />
            <pointLight position={[0, 3, -3]} intensity={0.8} color="#1ad1f5" />
            <SwitchGameCaseMesh
              project={project}
              dragRotation={dragRotation}
              reducedMotion={reducedMotion}
            />
          </Canvas>
        </WebGLErrorBoundary>
      </div>
      <p className="text-center text-xs font-medium text-[var(--ink-muted)]">
        Drag to spin 3D Switch case
      </p>
    </div>
  );
}
