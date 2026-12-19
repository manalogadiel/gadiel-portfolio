"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { BootPointerState } from "./three/BootScene3D";

const BootScene3D = dynamic(
  () => import("./three/BootScene3D").then((m) => m.BootScene3D),
  { ssr: false }
);

interface BootIntroProps {
  replayKey: number;
  reducedMotion: boolean;
  nudgeSignal: { dir: string; seq: number } | null;
  onReadyChange: (ready: boolean) => void;
  onEnter: () => void;
}

type BootPhase = "emblem" | "glow" | "prompt";

export function BootIntro({
  replayKey,
  reducedMotion,
  nudgeSignal,
  onReadyChange,
  onEnter
}: BootIntroProps) {
  const [phase, setPhase] = useState<BootPhase>(reducedMotion ? "prompt" : "emblem");
  const pointerRef = useRef<BootPointerState>({ x: 0, y: 0, vx: 0, vy: 0, active: false });
  const circleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (reducedMotion) {
      setPhase("prompt");
      onReadyChange(true);
      return;
    }

    setPhase("emblem");
    onReadyChange(false);

    // Beat 1 (0.0s -> 0.7s): Matte carbon + GM monogram
    const t1 = window.setTimeout(() => {
      setPhase("glow");
    }, 700);

    // Beat 2 (0.7s -> 1.4s): Studio wash settles quickly into crisp GM power prompt
    const t2 = window.setTimeout(() => {
      setPhase("prompt");
      onReadyChange(true);
    }, 1400);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [replayKey, reducedMotion, onReadyChange]);

  // Tactile pulse when nudging the controller D-pad or stick before entering
  useEffect(() => {
    if (!nudgeSignal || phase !== "prompt" || reducedMotion || !circleRef.current) return;
    circleRef.current.style.transform = "scale(1.07)";
    const timer = window.setTimeout(() => {
      if (circleRef.current) circleRef.current.style.transform = "";
    }, 180);
    return () => window.clearTimeout(timer);
  }, [nudgeSignal, phase, reducedMotion]);

  const handleSkip = () => {
    setPhase("prompt");
    onReadyChange(true);
  };

  const isPrompt = phase === "prompt";
  const isGlowOrPrompt = phase === "glow" || phase === "prompt";

  return (
    <motion.section
      id="boot-intro"
      role="dialog"
      aria-modal="true"
      aria-label="Gadiel Manalo GM-01 portfolio boot intro"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.02 }}
      transition={{ duration: reducedMotion ? 0.01 : 0.24, ease: [0.23, 1, 0.32, 1] }}
      className="fixed inset-0 z-[160] grid place-items-center overflow-hidden bg-[#050608] px-5 py-7 text-[#f4f6fa]"
      onPointerMove={(e) => {
        const nx = (e.clientX / window.innerWidth) * 2 - 1;
        const ny = -((e.clientY / window.innerHeight) * 2 - 1);
        const prev = pointerRef.current;
        const vx = prev.active ? Math.max(-0.14, Math.min(0.14, nx - prev.x)) : 0;
        const vy = prev.active ? Math.max(-0.14, Math.min(0.14, ny - prev.y)) : 0;
        pointerRef.current = { x: nx, y: ny, vx, vy, active: true };
      }}
      onPointerLeave={() => {
        pointerRef.current.active = false;
        pointerRef.current.vx = 0;
        pointerRef.current.vy = 0;
      }}
    >
      {/* Layer 1: Carbon Monochrome + Cool Steel-Blue circular radial swell */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[0] transition-opacity duration-500 ease-out"
        style={{
          opacity: isGlowOrPrompt ? 1 : 0,
          background:
            "radial-gradient(62% 58% at 50% 48%, rgba(28, 40, 56, 0.54) 0%, rgba(15, 20, 29, 0.44) 48%, rgba(5, 6, 8, 0.96) 100%)"
        }}
      />

      {/* Layer 2: Silver-white top-left studio wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] transition-opacity duration-500 ease-out"
        style={{ opacity: isPrompt ? 1 : 0 }}
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(58% 64% at 8% 0%, rgba(236, 243, 252, 0.18) 0%, rgba(92, 168, 232, 0.06) 48%, transparent 78%)"
          }}
        />
      </div>

      {/* Layer 3: Subtle Three.js monochrome bokeh dust */}
      <BootScene3D
        showDust={isPrompt}
        reducedMotion={reducedMotion}
        pointerRef={pointerRef}
      />

      {/* Layer 4: Foreground GM-01 Boot Prompt (WCAG AA/AAA contrast on #050608) */}
      <div className="relative z-[3] flex w-full max-w-[540px] flex-col items-center text-center">
        <AnimatePresence mode="wait">
          {phase === "emblem" && (
            <motion.div
              key="emblem-stage"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.02 }}
              transition={{ duration: reducedMotion ? 0.01 : 0.28, ease: [0.23, 1, 0.32, 1] }}
              className="flex flex-col items-center"
            >
              <img
                src="/assets/logo/gm-logo.png"
                alt="GM monogram"
                width={156}
                height={156}
                className="block h-[min(156px,40vw)] w-[min(156px,40vw)] object-contain"
              />
            </motion.div>
          )}

          {phase === "glow" && (
            <motion.div
              key="glow-stage"
              initial={{ opacity: 0, transform: "translateY(4px)" }}
              animate={{ opacity: 1, transform: "translateY(0px)" }}
              exit={{ opacity: 0, transform: "translateY(-4px)" }}
              transition={{ duration: reducedMotion ? 0.01 : 0.26, ease: [0.23, 1, 0.32, 1] }}
              className="flex flex-col items-center"
            >
              <p className="text-[1rem] font-semibold tracking-[0.02em] text-[#e2e8f4]">
                GM-01 · Gadiel Manalo
              </p>
            </motion.div>
          )}

          {phase === "prompt" && (
            <motion.div
              key="prompt-stage"
              initial={{ opacity: 0, transform: "translateY(6px)" }}
              animate={{ opacity: 1, transform: "translateY(0px)" }}
              transition={{ duration: reducedMotion ? 0.01 : 0.24, ease: [0.23, 1, 0.32, 1] }}
              className="flex flex-col items-center"
            >
              <h1
                id="boot-name"
                className="text-[clamp(1.15rem,2.4vw,1.45rem)] font-bold tracking-[-0.015em] text-[#f4f6fa]"
              >
                Press GM to power on.
              </h1>

              {/* Solid High-Contrast GM Power Button with Single Calm Settle Halo */}
              <div className="relative mt-11 flex items-center justify-center">
                {!reducedMotion && <span className="gm-halo-settle" aria-hidden="true" />}

                <button
                  ref={circleRef}
                  type="button"
                  id="boot-enter-btn"
                  aria-label="Press GM to power on Gadiel Manalo portfolio"
                  onClick={onEnter}
                  className="group relative z-[2] grid h-[68px] w-[68px] place-items-center rounded-full bg-[#f4f6fa] shadow-[0_8px_28px_rgba(0,0,0,0.5),0_0_0_2px_rgba(255,255,255,0.2)] transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] pointer-hover:hover:scale-[1.06] active:scale-[0.95] focus-visible:outline-[2.5px] focus-visible:outline-offset-[6px] focus-visible:outline-[#1ad1f5]"
                >
                  <span
                    aria-hidden="true"
                    className="gm-mask-dark block h-[40px] w-[40px]"
                  />
                </button>
              </div>

              <p className="mt-9 text-[0.96rem] font-semibold tracking-[0.01em] text-[#c5cfe0]">
                Gadiel Manalo
              </p>

              <button
                type="button"
                onClick={onEnter}
                className="mt-3 min-h-[44px] rounded-[10px] bg-white/10 px-4.5 py-2 text-[0.86rem] font-semibold text-[#eef2fa] transition-[background-color,transform] duration-150 ease-out pointer-hover:hover:bg-white/18 active:scale-[0.97]"
              >
                Enter Portfolio
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Skip button during initial 1.4s intro */}
      <button
        type="button"
        id="boot-skip-btn"
        onClick={handleSkip}
        className={`fixed right-6 bottom-5 z-[4] min-h-[44px] rounded-[10px] px-3.5 py-2 text-[0.88rem] font-semibold text-[#c5cfe0] transition-[opacity,background-color,color] duration-150 ease-out pointer-hover:hover:bg-white/12 pointer-hover:hover:text-[#f4f6fa] ${
          isPrompt ? "pointer-events-none opacity-0" : "opacity-100"
        }`}
      >
        Skip Intro
      </button>
    </motion.section>
  );
}
