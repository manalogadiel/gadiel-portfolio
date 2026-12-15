"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { WebGLErrorBoundary } from "./WebGLErrorBoundary";

/* Custom 3D GM-01 Pad D2: Smoked Graphite Monochrome Asymmetric Studio Pocket */
function Gm01PocketMesh({
  pressedButton,
  reducedMotion
}: {
  pressedButton: string | null;
  reducedMotion: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);

  // Build exact asymmetric chamfered silhouette with corner lanyard hole
  const bodyGeo = useMemo(() => {
    const w = 3.24;
    const h = 1.48;
    const hw = w / 2;
    const hh = h / 2;
    const r = 0.2;
    const chamfer = 0.42;

    const shape = new THREE.Shape();
    shape.moveTo(-hw + r, hh);
    shape.lineTo(hw - chamfer, hh);
    shape.lineTo(hw, hh - chamfer);
    shape.lineTo(hw, -hh + r);
    shape.quadraticCurveTo(hw, -hh, hw - r, -hh);
    shape.lineTo(-hw + r, -hh);
    shape.quadraticCurveTo(-hw, -hh, -hw, -hh + r);
    shape.lineTo(-hw, hh - r);
    shape.quadraticCurveTo(-hw, hh, -hw + r, hh);

    // Signature lanyard hole in top-right chamfered corner
    const hole = new THREE.Path();
    hole.absarc(hw - 0.22, hh - 0.34, 0.068, 0, Math.PI * 2, true);
    shape.holes.push(hole);

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.22,
      bevelEnabled: true,
      bevelThickness: 0.032,
      bevelSize: 0.028,
      bevelSegments: 3
    });
    geo.translate(0, 0, -0.11);
    return geo;
  }, []);

  useEffect(() => {
    return () => {
      bodyGeo.dispose();
    };
  }, [bodyGeo]);

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.elapsedTime;
    const targetRotY =
      pressedButton === "left"
        ? -0.34
        : pressedButton === "right"
        ? 0.34
        : reducedMotion
        ? -0.16
        : Math.sin(t * 0.65) * 0.22;
    const targetRotX =
      pressedButton === "up"
        ? -0.16
        : pressedButton === "down"
        ? 0.22
        : 0.14;

    groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetRotY, 0.08);
    groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetRotX, 0.08);
  });

  const btnZ = (name: string) => (pressedButton === name ? 0.125 : 0.16);
  const trigY = (name: string) => (pressedButton === name ? 0.74 : 0.78);

  return (
    <group ref={groupRef} scale={1.12}>
      {/* Asymmetric Smoked-Graphite Body */}
      <mesh geometry={bodyGeo}>
        <meshPhysicalMaterial
          color="#21232b"
          roughness={0.34}
          metalness={0.28}
          clearcoat={0.35}
        />
      </mesh>

      {/* Left Brushed-Silver Shoulder Trigger (-) */}
      <mesh position={[-1.08, trigY("minus"), 0]}>
        <boxGeometry args={[0.62, 0.11, 0.18]} />
        <meshPhysicalMaterial color="#878e9c" roughness={0.28} metalness={0.62} />
      </mesh>

      {/* Right Anodized Blue Shoulder Trigger (+) */}
      <mesh position={[0.74, trigY("plus"), 0]}>
        <boxGeometry args={[0.58, 0.11, 0.18]} />
        <meshPhysicalMaterial
          color="#2b97f5"
          emissive="#1a6dc4"
          emissiveIntensity={0.22}
          roughness={0.24}
          metalness={0.35}
          clearcoat={0.6}
        />
      </mesh>

      {/* Center Smoked-Glass OLED Display */}
      <mesh position={[0, 0.14, 0.146]}>
        <planeGeometry args={[1.18, 0.64]} />
        <meshPhysicalMaterial
          color="#080b12"
          emissive="#132236"
          emissiveIntensity={0.72}
          roughness={0.08}
          clearcoat={1}
        />
      </mesh>

      {/* Center Porcelain-White Circular GM Power Button + Blue Accent Ring */}
      <mesh position={[0, -0.44, 0.142]}>
        <torusGeometry args={[0.175, 0.018, 12, 32]} />
        <meshStandardMaterial color="#45b2ff" emissive="#2b97f5" emissiveIntensity={0.75} />
      </mesh>
      <mesh position={[0, -0.44, btnZ("home")]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.155, 0.155, 0.06, 28]} />
        <meshPhysicalMaterial
          color="#f4f7fb"
          emissive="#d6ecff"
          emissiveIntensity={pressedButton === "home" ? 0.65 : 0.22}
          roughness={0.2}
          clearcoat={0.6}
        />
      </mesh>

      {/* Left Analog Thumbstick + Blue Accent Collar */}
      <mesh position={[-1.12, 0.34, 0.142]}>
        <torusGeometry args={[0.215, 0.016, 10, 28]} />
        <meshStandardMaterial color="#45b2ff" emissive="#2b97f5" emissiveIntensity={0.55} />
      </mesh>
      <mesh position={[-1.12, 0.34, 0.18]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.19, 0.16, 0.12, 24]} />
        <meshStandardMaterial color="#323642" roughness={0.46} metalness={0.18} />
      </mesh>

      {/* Sculpted Raised Cross D-Pad */}
      <mesh position={[-1.12, -0.26, btnZ("up") > btnZ("down") ? btnZ("down") : btnZ("up")]}>
        <boxGeometry args={[0.19, 0.56, 0.065]} />
        <meshStandardMaterial color="#323642" roughness={0.38} metalness={0.15} />
      </mesh>
      <mesh position={[-1.12, -0.26, btnZ("left") > btnZ("right") ? btnZ("right") : btnZ("left")]}>
        <boxGeometry args={[0.56, 0.19, 0.065]} />
        <meshStandardMaterial color="#323642" roughness={0.38} metalness={0.15} />
      </mesh>

      {/* Right Diamond Face Buttons (X, Y, B graphite; A anodized studio blue) */}
      <mesh position={[1.12, 0.06, btnZ("x")]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.105, 0.105, 0.065, 22]} />
        <meshStandardMaterial color="#323642" roughness={0.36} />
      </mesh>
      <mesh position={[0.88, -0.18, btnZ("y")]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.105, 0.105, 0.065, 22]} />
        <meshStandardMaterial color="#323642" roughness={0.36} />
      </mesh>
      <mesh position={[1.36, -0.18, btnZ("a")]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.105, 0.105, 0.065, 22]} />
        <meshPhysicalMaterial
          color="#2b97f5"
          emissive="#1e7fe6"
          emissiveIntensity={pressedButton === "a" ? 0.65 : 0.25}
          roughness={0.22}
          clearcoat={0.55}
        />
      </mesh>
      <mesh position={[1.12, -0.42, btnZ("b")]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.105, 0.105, 0.065, 22]} />
        <meshStandardMaterial color="#323642" roughness={0.36} />
      </mesh>
    </group>
  );
}

export function ControllerModel3D({
  pressedButton,
  reducedMotion
}: {
  pressedButton: string | null;
  reducedMotion: boolean;
}) {
  return (
    <div className="h-[190px] w-full overflow-hidden rounded-[16px] bg-[var(--bg-surface)]">
      <WebGLErrorBoundary
        fallback={
          <div className="flex h-full items-center justify-center text-sm text-[var(--ink-secondary)]">
            3D GM-01 Controller Ready
          </div>
        }
      >
        <Canvas
          dpr={[1, 2]}
          camera={{ position: [0, 0.18, 4.35], fov: 36 }}
          gl={{ alpha: true, antialias: true }}
        >
          <ambientLight intensity={1.1} />
          <directionalLight position={[4, 5, 5]} intensity={1.65} color="#ffffff" />
          <directionalLight position={[-4, -2, 3]} intensity={0.78} color="#5ec2ff" />
          <Gm01PocketMesh pressedButton={pressedButton} reducedMotion={reducedMotion} />
        </Canvas>
      </WebGLErrorBoundary>
    </div>
  );
}
