"use client";

import { useEffect, useRef, useState } from "react";
import {
  CaretDown,
  CaretLeft,
  CaretRight,
  CaretUp,
  Minus
} from "@phosphor-icons/react";
import { consoleAudio } from "@/lib/audio";

export type PadButtonName =
  | "left"
  | "right"
  | "up"
  | "down"
  | "a"
  | "b"
  | "x"
  | "y"
  | "plus"
  | "minus"
  | "home";

interface VirtualConsolePadProps {
  visible: boolean;
  readout: string;
  pressedButton: string | null;
  forceMinimized?: boolean;
  onPress: (btn: PadButtonName) => void;
}

export function VirtualConsolePad({
  visible,
  readout,
  pressedButton,
  forceMinimized = false,
  onPress
}: VirtualConsolePadProps) {
  const widgetRef = useRef<HTMLElement>(null);
  const [minimized, setMinimized] = useState(true);
  const [isDragging, setIsDragging] = useState(false);

  const offsetRef = useRef({ x: 0, y: 0 });
  const dragRef = useRef<{
    pointerId: number | null;
    startX: number;
    startY: number;
    baseX: number;
    baseY: number;
    moved: boolean;
  }>({ pointerId: null, startX: 0, startY: 0, baseX: 0, baseY: 0, moved: false });

  const stickCapRef = useRef<HTMLDivElement>(null);
  const stickRef = useRef<{
    pointerId: number | null;
    cx: number;
    cy: number;
    lastStep: number;
  }>({ pointerId: null, cx: 0, cy: 0, lastStep: 0 });

  // Reactive viewport check: open by default on wide desktop (>1024px), auto-minimize on tablet/mobile
  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(max-width: 1024px)");
    const sync = () => {
      setMinimized(mq.matches);
    };
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const applyPosition = (nextX: number, nextY: number) => {
    const el = widgetRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const baseLeft = rect.left - offsetRef.current.x;
    const baseTop = rect.top - offsetRef.current.y;
    const margin = 10;

    const minX = margin - baseLeft;
    const maxX = window.innerWidth - margin - rect.width - baseLeft;
    const minY = margin - baseTop;
    const maxY = window.innerHeight - margin - rect.height - baseTop;

    offsetRef.current.x = Math.max(minX, Math.min(maxX, nextX));
    offsetRef.current.y = Math.max(minY, Math.min(maxY, nextY));
    el.style.transform = `translate3d(${Math.round(offsetRef.current.x)}px, ${Math.round(offsetRef.current.y)}px, 0)`;
  };

  useEffect(() => {
    const onResize = () => applyPosition(offsetRef.current.x, offsetRef.current.y);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const handleDragStart = (e: React.PointerEvent<HTMLElement>, isPill = false) => {
    if (!isPill && (e.target as HTMLElement).closest("button, [data-vc-stick='true']")) return;
    if (dragRef.current.pointerId !== null) return;

    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      baseX: offsetRef.current.x,
      baseY: offsetRef.current.y,
      moved: false
    };
    if (!isPill) setIsDragging(true);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Safe fallback
    }
  };

  const handleDragMove = (e: React.PointerEvent<HTMLElement>, isPill = false) => {
    if (e.pointerId !== dragRef.current.pointerId) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    if (isPill && Math.hypot(dx, dy) <= 6) return;
    dragRef.current.moved = true;
    applyPosition(dragRef.current.baseX + dx, dragRef.current.baseY + dy);
  };

  const handleDragEnd = (e: React.PointerEvent<HTMLElement>, isPill = false) => {
    if (e.pointerId !== dragRef.current.pointerId) return;
    const wasMoved = dragRef.current.moved;
    dragRef.current.pointerId = null;
    setIsDragging(false);
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Safe fallback
    }
    if (isPill && !wasMoved && !forceMinimized) {
      setMinimized(false);
      consoleAudio.playConfirm();
      window.requestAnimationFrame(() => applyPosition(offsetRef.current.x, offsetRef.current.y));
    }
  };

  const btnActive = (name: string) =>
    pressedButton === name ? "scale-[0.88] translate-y-[1.5px] brightness-125" : "";

  const isCollapsed = minimized || forceMinimized;

  return (
    <aside
      ref={widgetRef}
      id="virtual-console"
      aria-label="Draggable GM-01 virtual handheld controller"
      data-minimized={String(isCollapsed)}
      className={`fixed right-2.5 bottom-[84px] z-[175] max-w-[calc(100vw-20px)] select-none touch-none md:right-[22px] md:bottom-[70px] ${
        isDragging ? "cursor-grabbing transition-none" : "transition-opacity duration-200 ease-out"
      } ${
        visible && !forceMinimized
          ? "pointer-events-auto opacity-100"
          : "pointer-events-none opacity-0"
      }`}
    >
      {isCollapsed ? (
        <button
          type="button"
          id="vc-restore-btn"
          aria-label="Open GM-01 virtual controller"
          title="Open GM-01 controller"
          onPointerDown={(e) => handleDragStart(e, true)}
          onPointerMove={(e) => handleDragMove(e, true)}
          onPointerUp={(e) => handleDragEnd(e, true)}
          onPointerCancel={(e) => handleDragEnd(e, true)}
          className="inline-flex min-h-[48px] items-center gap-2.5 rounded-[14px] bg-[#1b1d24] px-4 py-2.5 text-[0.84rem] font-bold text-[#f4f5f7] shadow-[0_14px_30px_rgba(0,0,0,0.52),inset_0_1px_0_rgba(255,255,255,0.16)] transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.96]"
        >
          <span
            className="grid h-[24px] w-[24px] place-items-center rounded-full bg-[#f4f7fb] ring-[1.5px] ring-[#45b2ff]/75"
            aria-hidden="true"
          >
            <span className="gm-mask-dark block h-[14px] w-[14px]" />
          </span>
          <span>GM-01 Pad</span>
        </button>
      ) : (
        /* GM-01 Pad D2: Smoked Graphite Monochrome + Anodized Blue Asymmetric Studio Pocket */
        <div
          id="vc-body"
          className="relative w-[min(354px,calc(100vw-20px))] pt-[13px] md:w-[336px]"
        >
          {/* Physical Top Shoulder Triggers */}
          <button
            type="button"
            data-vc-btn="minus"
            aria-label="Left shoulder minus: Toggle Grid View"
            title="Grid View (-)"
            onClick={() => onPress("minus")}
            className={`touch-manipulation absolute top-0 left-[22px] z-[2] flex h-[22px] w-[62px] items-center justify-center rounded-t-[8px] bg-gradient-to-b from-[#9aa3b2] to-[#687080] pb-[5px] text-[0.82rem] font-black leading-none text-[#10141c] shadow-[inset_0_1px_0_rgba(255,255,255,0.45)] transition-[transform,filter] duration-150 ease-out pointer-hover:hover:brightness-110 active:translate-y-[2px] ${btnActive(
              "minus"
            )}`}
          >
            -
          </button>

          <button
            type="button"
            data-vc-btn="plus"
            aria-label="Right shoulder plus: Open Options"
            title="Options (+)"
            onClick={() => onPress("plus")}
            className={`touch-manipulation absolute top-0 right-[66px] z-[2] flex h-[22px] w-[60px] items-center justify-center rounded-t-[8px] bg-gradient-to-b from-[#4db8ff] to-[#1e7fe6] pb-[5px] text-[0.84rem] font-black leading-none text-[#07131f] shadow-[inset_0_1px_0_rgba(255,255,255,0.45)] transition-[transform,filter] duration-150 ease-out pointer-hover:hover:brightness-110 active:translate-y-[2px] ${btnActive(
              "plus"
            )}`}
          >
            +
          </button>

          {/* Main Asymmetric Chamfered Smoked-Graphite Body */}
          <div
            id="vc-drag-handle"
            title="Drag anywhere on shell to move controller"
            onPointerDown={(e) => handleDragStart(e, false)}
            onPointerMove={(e) => handleDragMove(e, false)}
            onPointerUp={(e) => handleDragEnd(e, false)}
            onPointerCancel={(e) => handleDragEnd(e, false)}
            className="relative z-[3] flex h-[162px] w-full cursor-grab items-stretch justify-between px-3.5 pt-3 pb-3 active:cursor-grabbing md:h-[150px] md:px-3 md:pt-2.5 md:pb-2.5"
          >
            {/* Sculpted SVG Chassis Backdrop */}
            <svg
              viewBox="0 0 336 150"
              preserveAspectRatio="none"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full drop-shadow-[0_20px_36px_rgba(0,0,0,0.68)]"
            >
              <defs>
                <linearGradient id="gm01-d2-shell" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#282c35" />
                  <stop offset="52%" stopColor="#1d2028" />
                  <stop offset="100%" stopColor="#13161d" />
                </linearGradient>
              </defs>
              <path
                d="M18 1H288L335 39V132C335 141.4 327.4 149 318 149H18C8.6 149 1 141.4 1 132V18C1 8.6 8.6 1 18 1Z"
                fill="url(#gm01-d2-shell)"
                stroke="rgba(176,214,255,0.2)"
                strokeWidth="1.2"
              />
              <path
                d="M1.6 116H334.4V132C334.4 141 327 148.4 318 148.4H18C9 148.4 1.6 141 1.6 132V116Z"
                fill="rgba(255,255,255,0.032)"
              />
              <circle
                cx="315"
                cy="34"
                r="6.2"
                fill="#07080b"
                stroke="rgba(176,214,255,0.18)"
                strokeWidth="1"
              />
            </svg>

            {/* LEFT DECK: Spring Thumbstick + Cross D-Pad */}
            <div className="relative z-[2] flex w-[92px] flex-col items-center justify-between md:w-[86px]">
              <div
                id="vc-stick-well"
                data-vc-stick="true"
                title="Drag stick to navigate"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  const r = e.currentTarget.getBoundingClientRect();
                  stickRef.current = {
                    pointerId: e.pointerId,
                    cx: r.left + r.width / 2,
                    cy: r.top + r.height / 2,
                    lastStep: 0
                  };
                  try {
                    e.currentTarget.setPointerCapture(e.pointerId);
                  } catch {
                    // Safe fallback
                  }
                  if (stickCapRef.current) stickCapRef.current.style.transition = "none";
                }}
                onPointerMove={(e) => {
                  if (e.pointerId !== stickRef.current.pointerId) return;
                  const dx = e.clientX - stickRef.current.cx;
                  const dy = e.clientY - stickRef.current.cy;
                  const maxR = 10;
                  const dist = Math.hypot(dx, dy) || 1;
                  const clamped = Math.min(maxR, dist);
                  const nx = (dx / dist) * clamped;
                  const ny = (dy / dist) * clamped;

                  if (stickCapRef.current) {
                    stickCapRef.current.style.transform = `translate3d(${nx.toFixed(1)}px, ${ny.toFixed(1)}px, 0)`;
                  }

                  const now = performance.now();
                  if (clamped >= 5 && now - stickRef.current.lastStep > 220) {
                    const dir: PadButtonName =
                      Math.abs(nx) >= Math.abs(ny)
                        ? nx > 0
                          ? "right"
                          : "left"
                        : ny > 0
                        ? "down"
                        : "up";
                    onPress(dir);
                    stickRef.current.lastStep = now;
                  }
                }}
                onPointerUp={(e) => {
                  if (e.pointerId !== stickRef.current.pointerId) return;
                  stickRef.current.pointerId = null;
                  try {
                    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                      e.currentTarget.releasePointerCapture(e.pointerId);
                    }
                  } catch {
                    // Safe fallback
                  }
                  if (stickCapRef.current) {
                    stickCapRef.current.style.transition =
                      "transform 140ms cubic-bezier(0.23,1,0.32,1)";
                    stickCapRef.current.style.transform = "translate3d(0,0,0)";
                  }
                }}
                onPointerCancel={() => {
                  stickRef.current.pointerId = null;
                  if (stickCapRef.current) {
                    stickCapRef.current.style.transition =
                      "transform 140ms cubic-bezier(0.23,1,0.32,1)";
                    stickCapRef.current.style.transform = "translate3d(0,0,0)";
                  }
                }}
                className="grid h-[42px] w-[42px] cursor-grab place-items-center rounded-full bg-[#0d0f15] shadow-[inset_0_2px_6px_rgba(0,0,0,0.88),0_0_0_1.6px_rgba(69,178,255,0.62)] active:cursor-grabbing md:h-[38px] md:w-[38px]"
              >
                <div
                  ref={stickCapRef}
                  className="pointer-events-none h-[28px] w-[28px] rounded-full shadow-[0_3px_6px_rgba(0,0,0,0.65),inset_0_1px_1px_rgba(255,255,255,0.24)] md:h-[26px] md:w-[26px]"
                  style={{
                    background:
                      "radial-gradient(circle at 34% 30%, #484c58 0%, #242730 74%, #12141a 100%)"
                  }}
                />
              </div>

              {/* Cross D-Pad with Phosphor icons */}
              <div
                className="grid grid-cols-3 grid-rows-3 place-items-center"
                role="group"
                aria-label="Directional D-pad controls"
              >
                <button
                  type="button"
                  data-vc-btn="up"
                  aria-label="Up or scroll up"
                  onClick={() => onPress("up")}
                  className={`touch-manipulation col-start-2 row-start-1 grid h-[28px] w-[28px] place-items-center rounded-t-[7px] bg-[#2e323d] text-[#e6eaf3] shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] transition-[transform,background-color] duration-150 ease-out pointer-hover:hover:bg-[#3a3f4d] active:scale-[0.9] md:h-[25px] md:w-[25px] ${btnActive(
                    "up"
                  )}`}
                >
                  <CaretUp size={12} weight="fill" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  data-vc-btn="left"
                  aria-label="Previous project"
                  onClick={() => onPress("left")}
                  className={`touch-manipulation col-start-1 row-start-2 grid h-[28px] w-[28px] place-items-center rounded-l-[7px] bg-[#2e323d] text-[#e6eaf3] shadow-[0_2px_0_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.15)] transition-[transform,background-color] duration-150 ease-out pointer-hover:hover:bg-[#3a3f4d] active:scale-[0.9] md:h-[25px] md:w-[25px] ${btnActive(
                    "left"
                  )}`}
                >
                  <CaretLeft size={12} weight="fill" aria-hidden="true" />
                </button>
                <span
                  aria-hidden="true"
                  className="col-start-2 row-start-2 grid h-[28px] w-[28px] place-items-center bg-[#282b35] md:h-[25px] md:w-[25px]"
                >
                  <span className="h-[9px] w-[9px] rounded-full bg-[#191b22] shadow-[inset_0_1px_2px_rgba(0,0,0,0.65)]" />
                </span>
                <button
                  type="button"
                  data-vc-btn="right"
                  aria-label="Next project"
                  onClick={() => onPress("right")}
                  className={`touch-manipulation col-start-3 row-start-2 grid h-[28px] w-[28px] place-items-center rounded-r-[7px] bg-[#2e323d] text-[#e6eaf3] shadow-[0_2px_0_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.15)] transition-[transform,background-color] duration-150 ease-out pointer-hover:hover:bg-[#3a3f4d] active:scale-[0.9] md:h-[25px] md:w-[25px] ${btnActive(
                    "right"
                  )}`}
                >
                  <CaretRight size={12} weight="fill" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  data-vc-btn="down"
                  aria-label="Down or scroll down"
                  onClick={() => onPress("down")}
                  className={`touch-manipulation col-start-2 row-start-3 grid h-[28px] w-[28px] place-items-center rounded-b-[7px] bg-[#2e323d] text-[#e6eaf3] shadow-[0_2px_0_rgba(0,0,0,0.5)] transition-[transform,background-color] duration-150 ease-out pointer-hover:hover:bg-[#3a3f4d] active:scale-[0.9] md:h-[25px] md:w-[25px] ${btnActive(
                    "down"
                  )}`}
                >
                  <CaretDown size={12} weight="fill" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* CENTER DECK: Grip Dots + Smoked OLED Readout + Circular GM Power Button */}
            <div className="relative z-[2] flex min-w-0 flex-1 flex-col items-center justify-between px-2">
              <div className="inline-flex gap-1.5 opacity-55" aria-hidden="true">
                <span className="h-[3px] w-[6px] rounded-full bg-[#a2a9b7]" />
                <span className="h-[3px] w-[6px] rounded-full bg-[#a2a9b7]" />
                <span className="h-[3px] w-[6px] rounded-full bg-[#a2a9b7]" />
              </div>

              <div
                className="flex w-full flex-col items-center justify-center gap-0.5 rounded-[10px] bg-[#090a0e] px-2.5 py-2.5 text-center shadow-[inset_0_2px_7px_rgba(0,0,0,0.9),0_1px_0_rgba(255,255,255,0.1)]"
                aria-live="polite"
              >
                <span className="text-[0.56rem] font-extrabold tracking-[0.14em] text-[#52bcff]">
                  GM-01
                </span>
                <span
                  id="vc-screen-readout"
                  className="w-full truncate text-[0.76rem] font-bold text-[#f5f6f8]"
                >
                  {readout}
                </span>
              </div>

              <div className="flex w-full items-center justify-between px-0.5">
                <div className="grid grid-cols-4 gap-[3px] opacity-30" aria-hidden="true">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <span key={i} className="h-[2.4px] w-[2.4px] rounded-full bg-[#dce1eb]" />
                  ))}
                </div>

                <button
                  type="button"
                  data-vc-btn="home"
                  aria-label="GM Button: Power on portfolio or return to home row"
                  title="GM Button (Home)"
                  onClick={() => onPress("home")}
                  className={`touch-manipulation grid h-[38px] w-[38px] place-items-center rounded-full bg-[#f4f7fb] shadow-[0_3px_10px_rgba(0,0,0,0.45),0_0_0_2px_rgba(77,184,255,0.75)] transition-transform duration-150 ease-out pointer-hover:hover:scale-[1.06] active:scale-[0.9] md:h-[34px] md:w-[34px] ${btnActive(
                    "home"
                  )}`}
                >
                  <span
                    aria-hidden="true"
                    className="gm-mask-dark block h-[21px] w-[21px] md:h-[19px] md:w-[19px]"
                  />
                </button>

                <button
                  type="button"
                  id="vc-minimize-btn"
                  aria-label="Minimize virtual controller"
                  title="Minimize pad"
                  onClick={() => {
                    setMinimized(true);
                    consoleAudio.playBack();
                    window.requestAnimationFrame(() =>
                      applyPosition(offsetRef.current.x, offsetRef.current.y)
                    );
                  }}
                  className="touch-manipulation grid h-[32px] w-[32px] place-items-center rounded-[9px] bg-[#292d38] text-[#e2e7f0] shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] transition-[background-color,color,transform] duration-150 ease-out pointer-hover:hover:bg-[#363b49] pointer-hover:hover:text-white active:scale-90 md:h-[28px] md:w-[28px]"
                >
                  <Minus size={14} weight="bold" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* RIGHT DECK: Diamond Face Cluster */}
            <div className="relative z-[2] flex w-[96px] flex-col items-center justify-end pb-1 md:w-[90px]">
              <div
                className="grid grid-cols-[repeat(3,31px)] grid-rows-[repeat(3,31px)] place-items-center md:grid-cols-[repeat(3,29px)] md:grid-rows-[repeat(3,29px)]"
                role="group"
                aria-label="Action buttons"
              >
                <button
                  type="button"
                  data-vc-btn="x"
                  aria-label="X: Open Profile"
                  title="Profile (X)"
                  onClick={() => onPress("x")}
                  className={`touch-manipulation col-start-2 row-start-1 grid h-[31px] w-[31px] place-items-center rounded-full bg-[#2f3340] text-[0.74rem] font-extrabold text-[#f4f5f7] shadow-[0_2.5px_0_rgba(0,0,0,0.52),inset_0_1px_0_rgba(255,255,255,0.2)] transition-[transform,background-color] duration-150 ease-out pointer-hover:hover:bg-[#3c4152] active:scale-[0.88] md:h-[28px] md:w-[28px] md:text-[0.68rem] ${btnActive(
                    "x"
                  )}`}
                >
                  X
                </button>
                <button
                  type="button"
                  data-vc-btn="y"
                  aria-label="Y: Switch Light or Dark Theme"
                  title="Toggle Theme (Y)"
                  onClick={() => onPress("y")}
                  className={`touch-manipulation col-start-1 row-start-2 grid h-[31px] w-[31px] place-items-center rounded-full bg-[#2f3340] text-[0.74rem] font-extrabold text-[#f4f5f7] shadow-[0_2.5px_0_rgba(0,0,0,0.52),inset_0_1px_0_rgba(255,255,255,0.2)] transition-[transform,background-color] duration-150 ease-out pointer-hover:hover:bg-[#3c4152] active:scale-[0.88] md:h-[28px] md:w-[28px] md:text-[0.68rem] ${btnActive(
                    "y"
                  )}`}
                >
                  Y
                </button>
                <button
                  type="button"
                  data-vc-btn="a"
                  aria-label="A: Open selected project"
                  title="Open / Confirm (A)"
                  onClick={() => onPress("a")}
                  className={`touch-manipulation col-start-3 row-start-2 grid h-[31px] w-[31px] place-items-center rounded-full bg-gradient-to-b from-[#45b2ff] to-[#1c7ee6] text-[0.74rem] font-extrabold text-[#ffffff] shadow-[0_2.5px_0_rgba(0,0,0,0.52),inset_0_1px_0_rgba(255,255,255,0.42)] transition-[transform,filter] duration-150 ease-out pointer-hover:hover:brightness-110 active:scale-[0.88] md:h-[28px] md:w-[28px] md:text-[0.68rem] ${btnActive(
                    "a"
                  )}`}
                >
                  A
                </button>
                <button
                  type="button"
                  data-vc-btn="b"
                  aria-label="B: Close or go back"
                  title="Back / Close (B)"
                  onClick={() => onPress("b")}
                  className={`touch-manipulation col-start-2 row-start-3 grid h-[31px] w-[31px] place-items-center rounded-full bg-[#2f3340] text-[0.74rem] font-extrabold text-[#f4f5f7] shadow-[0_2.5px_0_rgba(0,0,0,0.52),inset_0_1px_0_rgba(255,255,255,0.2)] transition-[transform,background-color] duration-150 ease-out pointer-hover:hover:bg-[#3c4152] active:scale-[0.88] md:h-[28px] md:w-[28px] md:text-[0.68rem] ${btnActive(
                    "b"
                  )}`}
                >
                  B
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
