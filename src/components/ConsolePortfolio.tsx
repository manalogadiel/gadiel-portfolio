"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  CaretLeft,
  CaretRight,
  GameController,
  GearSix,
  GithubLogo,
  Notebook,
  PaperPlaneTilt,
  Power,
  SpeakerHigh,
  SpeakerSlash,
  SquaresFour,
  Stack,
  WifiHigh
} from "@phosphor-icons/react";
import {
  CATEGORIES,
  HOME_SLOTS,
  OWNER,
  PROJECT_MAP,
  PROJECTS,
  type FolderSlot,
  type ProjectCategory,
  type ProjectItem
} from "@/data/portfolio";
import { consoleAudio } from "@/lib/audio";
import { BootIntro } from "./BootIntro";
import { OverlayModal, type OverlayDescriptor } from "./OverlayModal";
import { VirtualConsolePad, type PadButtonName } from "./VirtualConsolePad";

const ConsoleStage3D = dynamic(
  () => import("./three/ConsoleStage3D").then((m) => m.ConsoleStage3D),
  { ssr: false }
);

const STORAGE_KEY = "gadiel-console-prefs-v1";
const BOOT_SEEN_KEY = "gm-intro-seen";

interface BatteryManagerLike extends EventTarget {
  level: number;
  charging: boolean;
}

type ResolvedSlot =
  | ({ kind: "project" } & ProjectItem)
  | ({ kind: "folder" } & FolderSlot);

function resolveSlot(index: number): ResolvedSlot {
  const slot = HOME_SLOTS[index] || HOME_SLOTS[0];
  if (slot.type === "folder") {
    return { kind: "folder", ...slot };
  }
  const project = PROJECT_MAP.get(slot.id) || PROJECTS[0];
  return { kind: "project", ...project };
}

export function ConsolePortfolio() {
  const [introActive, setIntroActive] = useState(true);
  const [introReady, setIntroReady] = useState(false);
  const [replayKey, setReplayKey] = useState(0);
  const [nudgeSignal, setNudgeSignal] = useState<{ dir: string; seq: number } | null>(null);

  const [view, setView] = useState<"home" | "grid">("home");
  const [focusedSlot, setFocusedSlot] = useState(0);
  const [overlay, setOverlay] = useState<OverlayDescriptor | null>(null);
  const [optionsOpen, setOptionsOpen] = useState(false);
  const [railExpanded, setRailExpanded] = useState(false);

  const [activeFilter, setActiveFilter] = useState<"All" | ProjectCategory>("All");
  const [searchQuery, setSearchQuery] = useState("");

  const [themeMode, setThemeMode] = useState<"dark" | "light" | "system">("dark");
  const [resolvedTheme, setResolvedTheme] = useState<"dark" | "light">("dark");
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [reducedMotionMode, setReducedMotionMode] = useState<"system" | "reduce">("system");
  const [systemReducedMotion, setSystemReducedMotion] = useState(false);

  const [clockText, setClockText] = useState("");
  const [dateText, setDateText] = useState("");
  const [online, setOnline] = useState(true);
  const [batteryPct, setBatteryPct] = useState<number | null>(null);
  const [batteryCharging, setBatteryCharging] = useState(false);

  const [sleepOpen, setSleepOpen] = useState(false);
  const [sleepTaps, setSleepTaps] = useState(0);
  const [gamepadName, setGamepadName] = useState<string | null>(null);
  const [pressedButton, setPressedButton] = useState<string | null>(null);
  const [toasts, setToasts] = useState<Array<{ id: number; text: string }>>([]);

  const tileRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const viewportRef = useRef<HTMLDivElement>(null);
  const overlayBodyRef = useRef<HTMLDivElement>(null);
  const gridScrollRef = useRef<HTMLDivElement>(null);
  const optionsRef = useRef<HTMLDivElement>(null);
  const toastCounter = useRef(0);

  const resolvedReducedMotion = reducedMotionMode === "reduce" || systemReducedMotion;
  const activeSlot = useMemo(() => resolveSlot(focusedSlot), [focusedSlot]);

  const showToast = useCallback((text: string) => {
    const id = ++toastCounter.current;
    setToasts((prev) => [...prev, { id, text }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2400);
  }, []);

  const flashPressed = useCallback((name: string) => {
    setPressedButton(name);
    window.setTimeout(() => {
      setPressedButton((cur) => (cur === name ? null : cur));
    }, 150);
  }, []);

  // Load saved preferences, session boot memory & system media listeners
  useEffect(() => {
    try {
      if (sessionStorage.getItem(BOOT_SEEN_KEY) === "1") {
        setIntroActive(false);
        setIntroReady(false);
      }
    } catch {
      // Ignore restricted sessionStorage
    }

    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw);
        if (["dark", "light", "system"].includes(saved.themeMode)) setThemeMode(saved.themeMode);
        if (typeof saved.soundEnabled === "boolean") setSoundEnabled(saved.soundEnabled);
        if (["system", "reduce"].includes(saved.reducedMotionMode)) {
          setReducedMotionMode(saved.reducedMotionMode);
        }
      }
    } catch {
      // Ignore storage error
    }

    const mqMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    setSystemReducedMotion(mqMotion.matches);
    const onMotion = (e: MediaQueryListEvent) => setSystemReducedMotion(e.matches);
    mqMotion.addEventListener("change", onMotion);
    return () => mqMotion.removeEventListener("change", onMotion);
  }, []);

  // Sync theme, audio, reduced motion tokens and persist
  useEffect(() => {
    const mqLight = window.matchMedia("(prefers-color-scheme: light)");
    const computeTheme = () => {
      const next: "dark" | "light" =
        themeMode === "system" ? (mqLight.matches ? "light" : "dark") : themeMode;
      setResolvedTheme(next);
      document.documentElement.setAttribute("data-theme", next);
    };
    computeTheme();
    mqLight.addEventListener("change", computeTheme);

    document.documentElement.setAttribute(
      "data-reduced-motion",
      reducedMotionMode === "reduce" ? "true" : "false"
    );
    consoleAudio.setEnabled(soundEnabled);

    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ themeMode, soundEnabled, reducedMotionMode })
      );
    } catch {
      // Ignore storage errors
    }

    return () => mqLight.removeEventListener("change", computeTheme);
  }, [themeMode, soundEnabled, reducedMotionMode]);

  // Live clock, network status, and real Battery API
  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setClockText(now.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }));
      setDateText(
        now.toLocaleDateString([], { weekday: "long", month: "long", day: "numeric" })
      );
    };
    updateClock();
    const timer = window.setInterval(updateClock, 15000);

    const updateNet = () => setOnline(navigator.onLine !== false);
    updateNet();
    window.addEventListener("online", updateNet);
    window.addEventListener("offline", updateNet);

    const navWithBattery = navigator as Navigator & {
      getBattery?: () => Promise<BatteryManagerLike>;
    };
    if (typeof navWithBattery.getBattery === "function") {
      navWithBattery
        .getBattery()
        .then((bat) => {
          const sync = () => {
            setBatteryPct(Math.round(bat.level * 100));
            setBatteryCharging(bat.charging);
          };
          sync();
          bat.addEventListener("levelchange", sync);
          bat.addEventListener("chargingchange", sync);
        })
        .catch(() => {});
    }

    return () => {
      window.clearInterval(timer);
      window.removeEventListener("online", updateNet);
      window.removeEventListener("offline", updateNet);
    };
  }, []);

  // Ambient colors are passed directly to the keyed crossfade layer (avoids root CSS var recalc)

  // Close options popover on outside click
  useEffect(() => {
    if (!optionsOpen) return;
    const onDocClick = (e: MouseEvent) => {
      if (optionsRef.current && !optionsRef.current.contains(e.target as Node)) {
        setOptionsOpen(false);
      }
    };
    document.addEventListener("click", onDocClick);
    return () => document.removeEventListener("click", onDocClick);
  }, [optionsOpen]);

  const selectSlot = useCallback(
    (nextIndex: number, silent = false) => {
      const clamped = Math.max(0, Math.min(HOME_SLOTS.length - 1, nextIndex));
      setFocusedSlot((prev) => {
        if (!silent && prev !== clamped) {
          consoleAudio.playTick(clamped - 2);
        }
        return clamped;
      });
      const el = tileRefs.current[clamped];
      if (el) {
        el.scrollIntoView({
          behavior: resolvedReducedMotion ? "auto" : "smooth",
          block: "nearest",
          inline: "center"
        });
      }
    },
    [resolvedReducedMotion]
  );

  const launchActiveSlot = useCallback(() => {
    setOptionsOpen(false);
    if (activeSlot.kind === "folder") {
      consoleAudio.playFolder();
      setOverlay({ type: "folder", id: activeSlot.id });
    } else {
      consoleAudio.playConfirm();
      setOverlay({ type: "project", id: activeSlot.id });
    }
  }, [activeSlot]);

  const switchView = useCallback((next: "home" | "grid", silent = false) => {
    setOptionsOpen(false);
    setView(next);
    if (!silent) consoleAudio.playTick(next === "grid" ? 2 : -1);
  }, []);

  const handleEnterFromIntro = useCallback((after?: () => void) => {
    consoleAudio.playBootEnter();
    try {
      sessionStorage.setItem(BOOT_SEEN_KEY, "1");
    } catch {
      // Ignore restricted sessionStorage
    }
    setIntroActive(false);
    setIntroReady(false);
    if (after) {
      window.setTimeout(after, 60);
    }
  }, []);

  const handleReplayIntro = useCallback(() => {
    try {
      sessionStorage.removeItem(BOOT_SEEN_KEY);
    } catch {
      // Ignore restricted sessionStorage
    }
    setOverlay(null);
    setOptionsOpen(false);
    setIntroReady(false);
    setIntroActive(true);
    setReplayKey((k) => k + 1);
  }, []);

  const advanceSleepWake = useCallback(() => {
    setSleepTaps((prev) => {
      const next = prev + 1;
      consoleAudio.playTick(next);
      if (next >= 3) {
        consoleAudio.playConfirm();
        setSleepOpen(false);
        showToast("Console resumed");
        return 0;
      }
      return next;
    });
  }, [showToast]);

  const toggleThemeQuick = useCallback(() => {
    const next = resolvedTheme === "dark" ? "light" : "dark";
    setThemeMode(next);
    consoleAudio.playConfirm();
    showToast(next === "light" ? "Theme: Basic White" : "Theme: Basic Black");
  }, [resolvedTheme, showToast]);

  // Unified Virtual Pad + Gamepad action router (works from settled intro AND throughout portfolio)
  const handlePadPress = useCallback(
    (btn: PadButtonName) => {
      flashPressed(btn);

      if (introActive) {
        if (!introReady) return;
        if (btn === "a" || btn === "home") {
          handleEnterFromIntro();
        } else if (btn === "x") {
          handleEnterFromIntro(() => setOverlay({ type: "profile" }));
        } else if (btn === "minus") {
          handleEnterFromIntro(() => switchView("grid", true));
        } else if (btn === "plus" || btn === "b") {
          handleReplayIntro();
        } else if (btn === "y") {
          toggleThemeQuick();
        } else if (btn === "left" || btn === "right" || btn === "up" || btn === "down") {
          consoleAudio.playTick(btn === "right" ? 1 : -1);
          setNudgeSignal((prev) => ({ dir: btn, seq: (prev?.seq || 0) + 1 }));
        }
        return;
      }

      if (sleepOpen) {
        advanceSleepWake();
        return;
      }

      if (btn === "left" || btn === "right" || btn === "up" || btn === "down") {
        if (overlay) {
          if (overlay.type === "project" && (btn === "left" || btn === "right")) {
            const idx = PROJECTS.findIndex((p) => p.id === overlay.id);
            const delta = btn === "right" ? 1 : -1;
            const target = PROJECTS[(idx + delta + PROJECTS.length) % PROJECTS.length];
            consoleAudio.playTick(delta);
            setOverlay({ type: "project", id: target.id });
          } else if (btn === "up" || btn === "down") {
            consoleAudio.playTick(btn === "down" ? 1 : -1);
            overlayBodyRef.current?.scrollBy({
              top: btn === "down" ? 180 : -180,
              behavior: "smooth"
            });
          }
          return;
        }
        if (view === "grid") {
          if (btn === "up" || btn === "down") {
            consoleAudio.playTick(btn === "down" ? 1 : -1);
            gridScrollRef.current?.scrollBy({
              top: btn === "down" ? 220 : -220,
              behavior: "smooth"
            });
          } else {
            const idx = CATEGORIES.indexOf(activeFilter);
            const delta = btn === "right" ? 1 : -1;
            setActiveFilter(CATEGORIES[(idx + delta + CATEGORIES.length) % CATEGORIES.length]);
            consoleAudio.playTick(delta);
          }
          return;
        }
        if (btn === "right" || btn === "down") selectSlot(focusedSlot + 1);
        else selectSlot(focusedSlot - 1);
        return;
      }

      if (btn === "a") {
        if (overlay) return;
        if (view === "home") launchActiveSlot();
        return;
      }

      if (btn === "b") {
        if (optionsOpen) {
          setOptionsOpen(false);
          consoleAudio.playBack();
        } else if (overlay) {
          setOverlay(null);
          consoleAudio.playBack();
        } else if (view === "grid") {
          switchView("home");
        } else if (railExpanded) {
          setRailExpanded(false);
        }
        return;
      }

      if (btn === "x") {
        if (overlay?.type === "profile") {
          setOverlay(null);
          consoleAudio.playBack();
        } else {
          consoleAudio.playConfirm();
          setOverlay({ type: "profile" });
        }
        return;
      }

      if (btn === "y") {
        toggleThemeQuick();
        return;
      }

      if (btn === "plus") {
        if (view === "home" && !overlay) {
          setOptionsOpen((v) => !v);
          consoleAudio.playTick(2);
        } else {
          consoleAudio.playConfirm();
          setOverlay({ type: "settings" });
        }
        return;
      }

      if (btn === "minus") {
        if (overlay) setOverlay(null);
        switchView(view === "home" ? "grid" : "home");
        return;
      }

      if (btn === "home") {
        setOptionsOpen(false);
        setOverlay(null);
        if (view !== "home") switchView("home", true);
        consoleAudio.playConfirm();
      }
    },
    [
      activeFilter,
      advanceSleepWake,
      flashPressed,
      focusedSlot,
      handleEnterFromIntro,
      handleReplayIntro,
      introActive,
      introReady,
      launchActiveSlot,
      optionsOpen,
      overlay,
      railExpanded,
      selectSlot,
      sleepOpen,
      switchView,
      toggleThemeQuick,
      view
    ]
  );

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (introActive) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          if (introReady) handleEnterFromIntro();
          else setIntroReady(true);
        } else if (e.key === "Escape") {
          e.preventDefault();
          setIntroReady(true);
        }
        return;
      }

      if (sleepOpen) {
        e.preventDefault();
        advanceSleepWake();
        return;
      }

      const tag = document.activeElement?.tagName || "";
      if (tag === "INPUT" || tag === "TEXTAREA") {
        if (e.key === "Escape") (document.activeElement as HTMLElement).blur();
        return;
      }

      if (e.key === "Escape") {
        handlePadPress("b");
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        handlePadPress("right");
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        handlePadPress("left");
      } else if (e.key === "Home" && view === "home" && !overlay) {
        e.preventDefault();
        selectSlot(0);
      } else if (e.key === "End" && view === "home" && !overlay) {
        e.preventDefault();
        selectSlot(HOME_SLOTS.length - 1);
      } else if (e.key === "Enter" && view === "home" && !overlay && document.activeElement === document.body) {
        e.preventDefault();
        handlePadPress("a");
      } else if (e.key === "g" || e.key === "G" || e.key === "-") {
        e.preventDefault();
        handlePadPress("minus");
      } else if (e.key === "x" || e.key === "X") {
        e.preventDefault();
        handlePadPress("x");
      } else if (e.key === "+" || e.key === "=" || e.key === "o" || e.key === "O") {
        e.preventDefault();
        handlePadPress("plus");
      } else if (e.key === "q" || e.key === "Q") {
        e.preventDefault();
        setRailExpanded((v) => !v);
        consoleAudio.playTick(1);
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [
    advanceSleepWake,
    handleEnterFromIntro,
    handlePadPress,
    introActive,
    introReady,
    overlay,
    selectSlot,
    sleepOpen,
    view
  ]);

  // Real HTML5 Gamepad API polling when connected
  useEffect(() => {
    let rafId: number | null = null;
    let lastMove = 0;
    const prevBtn = new Map<number, boolean>();

    const poll = (now: number) => {
      const pads = navigator.getGamepads
        ? Array.from(navigator.getGamepads()).filter((p): p is Gamepad => Boolean(p))
        : [];
      if (pads.length === 0) {
        rafId = null;
        return;
      }
      const pad = pads[0];
      const axisX = pad.axes[0] || 0;
      const dLeft = pad.buttons[14]?.pressed;
      const dRight = pad.buttons[15]?.pressed;

      if (now - lastMove > 210) {
        if (dRight || axisX > 0.55) {
          handlePadPress("right");
          lastMove = now;
        } else if (dLeft || axisX < -0.55) {
          handlePadPress("left");
          lastMove = now;
        }
      }

      const edge = (i: number) => {
        const down = Boolean(pad.buttons[i]?.pressed);
        const was = prevBtn.get(i) || false;
        prevBtn.set(i, down);
        return down && !was;
      };

      if (edge(0)) handlePadPress("a");
      if (edge(1)) handlePadPress("b");
      if (edge(2)) handlePadPress("x");
      if (edge(3)) handlePadPress("y");
      if (edge(8)) handlePadPress("minus");
      if (edge(9)) handlePadPress("plus");

      rafId = window.requestAnimationFrame(poll);
    };

    const onConnect = (e: GamepadEvent) => {
      setGamepadName(e.gamepad.id);
      showToast("Controller connected");
      if (!rafId) rafId = window.requestAnimationFrame(poll);
    };
    const onDisconnect = () => setGamepadName(null);

    window.addEventListener("gamepadconnected", onConnect);
    window.addEventListener("gamepaddisconnected", onDisconnect);
    return () => {
      window.removeEventListener("gamepadconnected", onConnect);
      window.removeEventListener("gamepaddisconnected", onDisconnect);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [handlePadPress, showToast]);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PROJECTS.filter((p) => {
      const catOk = activeFilter === "All" || p.category === activeFilter;
      if (!catOk) return false;
      if (!q) return true;
      return [p.title, p.summary, p.role, p.category, p.year, ...p.stack]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [activeFilter, searchQuery]);

  const padReadout = useMemo(() => {
    if (introActive) return "Press GM";
    if (sleepOpen) return "Sleep Mode";
    if (overlay) {
      if (overlay.type === "project") return PROJECT_MAP.get(overlay.id)?.title || "Project";
      if (overlay.type === "folder") return "Indie Collection";
      return overlay.type.charAt(0).toUpperCase() + overlay.type.slice(1);
    }
    if (view === "grid") return "All Software";
    return activeSlot.title;
  }, [activeSlot.title, introActive, overlay, sleepOpen, view]);

  const padVisible = !introActive || introReady;

  const activeAmbientAccent =
    activeSlot.kind === "project" ? activeSlot.swatch : "#55a9ff";

  return (
    <>
      <a
        href="#main-stage"
        className="fixed -top-16 left-4 z-[200] rounded-[10px] bg-[var(--accent)] px-4 py-2.5 font-bold text-[var(--ink-on-accent)] transition-[top] duration-150 ease-out focus:top-4"
      >
        Skip to projects
      </a>

      {/* 3D GM Boot Intro Overlay */}
      <AnimatePresence>
        {introActive && (
          <BootIntro
            replayKey={replayKey}
            reducedMotion={resolvedReducedMotion}
            nudgeSignal={nudgeSignal}
            onReadyChange={setIntroReady}
            onEnter={() => handleEnterFromIntro()}
          />
        )}
      </AnimatePresence>

      <div className="relative isolate grid min-h-[100dvh] w-full grid-cols-[minmax(0,1fr)] bg-[var(--bg-canvas)] pb-[74px] md:grid-cols-[84px_minmax(0,1fr)] md:pb-0">
        {/* Dynamic Ambient Backdrop: GPU-only crossfade on project switch (interruptible, no root var recalc) */}
        <div className="pointer-events-none fixed inset-0 -z-[1] overflow-hidden bg-[var(--bg-canvas)]" aria-hidden="true">
          <AnimatePresence initial={false}>
            <motion.div
              key={activeSlot.id}
              initial={{
                opacity: 0,
                transform: resolvedReducedMotion ? "scale(1.06)" : "scale(1.03)"
              }}
              animate={{
                opacity: 1,
                transform: "scale(1.06)"
              }}
              exit={{
                opacity: 0,
                transform: resolvedReducedMotion ? "scale(1.06)" : "scale(1.08)"
              }}
              transition={{
                duration: resolvedReducedMotion ? 0.01 : 0.34,
                ease: [0.23, 1, 0.32, 1]
              }}
              className="absolute inset-0 will-change-[transform,opacity]"
            >
              {activeSlot.kind === "project" && activeSlot.cover && (
                <div
                  className="absolute -inset-10 bg-cover bg-[center_22%] blur-[52px] saturate-[1.15]"
                  style={{
                    backgroundImage: `url("${activeSlot.cover}")`,
                    opacity: resolvedTheme === "light" ? 0.1 : 0.22
                  }}
                />
              )}
              <div
                className="absolute inset-0"
                style={{
                  background: `radial-gradient(64% 58% at 54% 18%, ${activeSlot.ambientA} 0%, transparent 72%), radial-gradient(50% 48% at 78% 76%, ${activeSlot.ambientB} 0%, transparent 76%)`,
                  opacity: resolvedTheme === "light" ? 0.16 : 0.72
                }}
              />
            </motion.div>
          </AnimatePresence>
          <div
            className="absolute inset-0"
            style={{
              background:
                resolvedTheme === "light"
                  ? "linear-gradient(180deg, rgba(234,236,239,0.45) 0%, rgba(234,236,239,0.72) 60%, rgba(234,236,239,0.92) 100%)"
                  : "linear-gradient(180deg, rgba(16,16,18,0.42) 0%, rgba(18,18,20,0.62) 55%, rgba(16,16,18,0.9) 100%)"
            }}
          />
        </div>

        {/* Real 3D Subtle Stage Atmosphere behind Carousel (active after entering portfolio) */}
        {!introActive && (
          <ConsoleStage3D
            accentHex={activeAmbientAccent}
            theme={resolvedTheme}
            reducedMotion={resolvedReducedMotion}
          />
        )}

        {/* Left Console Rail (Mobile Bottom Icon Dock) */}
        <aside
          aria-label="Console navigation"
          className={`fixed right-0 bottom-0 left-0 z-30 flex h-[74px] flex-row items-center justify-between border-t border-[var(--divider)] bg-[var(--bg-rail)] px-2.5 py-2 shadow-[0_-10px_28px_rgba(0,0,0,0.25)] md:sticky md:top-0 md:h-[100dvh] md:flex-col md:rounded-r-[24px] md:border-t-0 md:px-3 md:py-5 md:shadow-none ${
            railExpanded ? "md:w-[212px] md:items-stretch md:shadow-[18px_0_40px_rgba(0,0,0,0.35)]" : "md:w-[84px]"
          } transition-[width] duration-200 ease-out`}
        >
          {/* Desktop Profile Avatar */}
          <div className="hidden w-full justify-center md:flex">
            <button
              type="button"
              data-panel="profile"
              aria-label="Open Gadiel Manalo profile"
              title="Gadiel Manalo (X)"
              onClick={() => {
                consoleAudio.playConfirm();
                setOverlay((cur) => (cur?.type === "profile" ? null : { type: "profile" }));
              }}
              className={`inline-flex items-center gap-3 rounded-full p-1 transition-[background-color,transform,box-shadow] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] pointer-hover:hover:bg-[var(--bg-rail-btn)] active:scale-[0.96] ${
                railExpanded ? "w-full rounded-[14px] pr-2.5" : ""
              } ${overlay?.type === "profile" ? "shadow-[0_0_0_2.5px_var(--accent)]" : ""}`}
            >
              <img
                src={OWNER.avatar}
                alt="Gadiel Manalo avatar"
                width={48}
                height={48}
                className="h-12 w-12 shrink-0 rounded-full bg-[var(--bg-rail-btn)] object-cover shadow-[0_4px_14px_rgba(0,0,0,0.32)]"
              />
              {railExpanded && (
                <span className="whitespace-nowrap text-[0.9rem] font-semibold">Profile</span>
              )}
            </button>
          </div>

          {/* System Rail Buttons */}
          <nav
            aria-label="System menu"
            className={`flex w-full flex-row items-center justify-around gap-1 md:flex-col md:gap-3 ${
              railExpanded ? "md:items-stretch" : "md:items-center"
            }`}
          >
            {(
              [
                {
                  key: "activity",
                  label: "Build Log",
                  tint: "text-[#f07676]",
                  icon: <Notebook size={20} weight="fill" aria-hidden="true" />
                },
                {
                  key: "stack",
                  label: "Tech Stack",
                  tint: "text-[#f0b956]",
                  icon: <Stack size={20} weight="fill" aria-hidden="true" />
                },
                {
                  key: "grid",
                  label: "All Projects",
                  tint: "text-[#55a9ff]",
                  icon: <SquaresFour size={20} weight="fill" aria-hidden="true" />
                },
                {
                  key: "controls",
                  label: "Controls",
                  tint: "text-[var(--ink-secondary)]",
                  icon: <GameController size={20} weight="fill" aria-hidden="true" />
                },
                {
                  key: "settings",
                  label: "Settings",
                  tint: "text-[var(--ink-secondary)]",
                  icon: <GearSix size={20} weight="fill" aria-hidden="true" />
                },
                {
                  key: "connect",
                  label: "Connect",
                  tint: "text-[var(--ink-secondary)]",
                  icon: <Power size={20} weight="bold" aria-hidden="true" />
                }
              ] as const
            ).map((item) => {
              const isActive =
                item.key === "grid" ? view === "grid" : overlay?.type === item.key;

              return (
                <button
                  key={item.key}
                  type="button"
                  data-panel={item.key === "grid" ? undefined : item.key}
                  aria-label={item.label}
                  title={item.label}
                  onClick={() => {
                    if (item.key === "grid") {
                      setOverlay(null);
                      switchView(view === "home" ? "grid" : "home");
                    } else if (overlay?.type === item.key) {
                      setOverlay(null);
                      consoleAudio.playBack();
                    } else {
                      consoleAudio.playConfirm();
                      setOverlay({ type: item.key });
                    }
                  }}
                  className={`inline-flex h-[46px] w-[46px] items-center justify-center gap-3 rounded-full bg-[var(--bg-rail-btn)] transition-[background-color,transform,box-shadow] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] pointer-hover:hover:bg-[var(--bg-rail-btn-hover)] active:scale-95 md:h-12 md:w-12 ${
                    railExpanded ? "md:w-full md:justify-start md:rounded-[14px] md:px-3" : ""
                  } ${isActive ? "shadow-[0_0_0_2.5px_var(--accent)]" : ""}`}
                >
                  <span className={`inline-flex shrink-0 ${item.tint}`} aria-hidden="true">
                    {item.icon}
                  </span>
                  {railExpanded && (
                    <span className="hidden whitespace-nowrap text-[0.9rem] font-semibold md:inline">
                      {item.label}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Desktop ZL Expand Toggle */}
          <div className="hidden w-full justify-center md:flex">
            <button
              type="button"
              aria-expanded={railExpanded}
              aria-label="Expand console sidebar labels"
              title="Toggle sidebar labels (Q)"
              onClick={() => {
                setRailExpanded((v) => !v);
                consoleAudio.playTick(railExpanded ? -1 : 1);
              }}
              className="inline-flex min-h-[44px] min-w-[48px] items-center justify-center gap-1.5 rounded-[10px] px-2.5 py-1.5 text-[var(--ink-secondary)] transition-[background-color,color,transform] duration-150 ease-out pointer-hover:hover:bg-[var(--bg-rail-btn)] pointer-hover:hover:text-[var(--ink-primary)] active:scale-95"
            >
              <span className="rounded-[7px] bg-[var(--cap-bg)] px-2 py-0.5 text-[0.72rem] font-extrabold text-[var(--cap-ink)]">
                ZL
              </span>
              <CaretRight
                size={13}
                weight="bold"
                aria-hidden="true"
                className={`transition-transform duration-150 ${railExpanded ? "rotate-180" : ""}`}
              />
            </button>
          </div>
        </aside>

        {/* Main Console Stage */}
        <main
          id="main-stage"
          tabIndex={-1}
          className="relative z-[1] grid min-h-[calc(100dvh-74px)] w-full min-w-0 grid-rows-[60px_minmax(0,1fr)] md:h-[100dvh] md:min-h-[100dvh] md:grid-rows-[64px_minmax(0,1fr)_62px] md:overflow-hidden"
        >
          {/* Top Status Bar */}
          <header className="flex items-center justify-between gap-2 px-3.5 md:px-8">
            <div className="flex min-w-0 items-center md:hidden">
              <button
                type="button"
                aria-label="Open Gadiel Manalo profile"
                onClick={() => {
                  consoleAudio.playConfirm();
                  setOverlay({ type: "profile" });
                }}
                className="inline-flex min-h-[44px] items-center gap-2 py-1 pr-1"
              >
                <img
                  src={OWNER.avatar}
                  alt="Gadiel Manalo"
                  width={34}
                  height={34}
                  className="h-[34px] w-[34px] shrink-0 rounded-full object-cover"
                />
                <span className="whitespace-nowrap text-[0.86rem] font-bold">
                  {OWNER.name}
                </span>
              </button>
            </div>

            <div className="hidden items-center gap-3 md:flex">
              <span className="text-[0.94rem] font-bold tracking-[-0.01em]">{OWNER.name}</span>
              <span className="text-[0.84rem] font-medium text-[var(--ink-secondary)]">
                Full-Stack &amp; Mobile
              </span>
            </div>

            <div className="flex shrink-0 items-center gap-1.5 md:gap-3">
              <a
                href={OWNER.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden min-h-[38px] items-center gap-1.5 rounded-[9px] px-2.5 py-1.5 text-[0.82rem] font-semibold text-[var(--ink-secondary)] transition-[background-color,color,transform] duration-150 ease-out pointer-hover:hover:bg-[var(--bg-rail-btn)] pointer-hover:hover:text-[var(--ink-primary)] active:scale-[0.97] md:inline-flex"
              >
                <GithubLogo size={16} weight="bold" aria-hidden="true" />
                <span>GitHub</span>
              </a>

              <button
                type="button"
                onClick={() => {
                  consoleAudio.playConfirm();
                  setOverlay({ type: "connect" });
                }}
                className="hidden min-h-[38px] items-center gap-1.5 rounded-[9px] bg-[var(--bg-rail-btn)] px-3 py-1.5 text-[0.82rem] font-bold text-[var(--ink-primary)] transition-[background-color,transform] duration-150 ease-out pointer-hover:hover:bg-[var(--bg-rail-btn-hover)] active:scale-[0.97] md:inline-flex"
              >
                <PaperPlaneTilt size={15} weight="fill" aria-hidden="true" />
                <span>Connect</span>
              </button>

              <button
                type="button"
                aria-pressed={soundEnabled}
                aria-label="Toggle console UI sound effects"
                title={soundEnabled ? "Sound Effects: On" : "Sound Effects: Muted"}
                onClick={() => {
                  const next = !soundEnabled;
                  setSoundEnabled(next);
                  consoleAudio.setEnabled(next);
                  if (next) consoleAudio.playConfirm();
                  showToast(next ? "UI sound effects enabled" : "UI sound effects muted");
                }}
                className="inline-flex h-11 w-9 items-center justify-center rounded-full text-[var(--ink-secondary)] transition-[background-color,color,transform] duration-150 ease-out pointer-hover:hover:bg-[var(--bg-rail-btn)] pointer-hover:hover:text-[var(--ink-primary)] active:scale-95 md:w-10"
              >
                {soundEnabled ? (
                  <SpeakerHigh size={18} weight="fill" aria-hidden="true" />
                ) : (
                  <SpeakerSlash size={18} weight="fill" aria-hidden="true" />
                )}
              </button>

              {clockText && (
                <time className="whitespace-nowrap text-[0.82rem] font-semibold tabular-nums md:text-[0.92rem]">
                  {clockText}
                </time>
              )}

              <span
                title={online ? "Connected (Online)" : "Offline"}
                className={online ? "inline-flex" : "inline-flex text-[#f07676]"}
              >
                <WifiHigh size={18} weight="bold" aria-hidden="true" />
              </span>

              <span
                title={
                  batteryPct !== null
                    ? batteryCharging
                      ? `Charging (${batteryPct}%)`
                      : `Battery ${batteryPct}%`
                    : "Console Power"
                }
                className="inline-flex items-center gap-1.5 text-[0.8rem] font-semibold tabular-nums md:text-[0.9rem]"
              >
                {batteryPct !== null && <span>{batteryPct}%</span>}
                <span className="relative flex h-[13px] w-[26px] items-center rounded-[3.5px] border-[1.8px] border-current p-[2px]">
                  <span
                    className="h-full rounded-[1.5px] bg-current"
                    style={{ width: `${batteryPct !== null ? Math.max(8, batteryPct) : 100}%` }}
                  />
                  <span className="absolute -right-[4px] top-1/2 h-[6px] w-[2.5px] -translate-y-1/2 rounded-r-[2px] bg-current" />
                </span>
              </span>
            </div>
          </header>

          {/* VIEW 1: Home Switch Carousel */}
          {view === "home" ? (
            <section
              id="home-view"
              aria-label="Featured software carousel"
              className="flex min-h-0 min-w-0 flex-col justify-center gap-[clamp(18px,3vh,30px)] pt-1 pb-2"
            >
              <motion.div
                key={activeSlot.id}
                initial={{ opacity: 0.4, transform: "translateY(4px)" }}
                animate={{ opacity: 1, transform: "translateY(0px)" }}
                transition={{ duration: resolvedReducedMotion ? 0.01 : 0.18, ease: [0.23, 1, 0.32, 1] }}
                className="mx-auto max-w-[760px] px-4.5 text-center md:px-8"
                aria-live="polite"
              >
                <h1
                  id="hero-title"
                  className="text-[clamp(1.65rem,4.1vw,3.25rem)] font-extrabold leading-[1.08] tracking-[-0.035em]"
                >
                  {activeSlot.title}
                </h1>
                <div className="mt-2.5 inline-flex flex-wrap items-center justify-center gap-2 text-[0.84rem] font-semibold text-[var(--ink-secondary)] md:gap-2.5 md:text-[0.95rem]">
                  {(activeSlot.kind === "folder" ? activeSlot.meta : activeSlot.badgeMeta).map(
                    (part, i) => (
                      <span key={part} className="inline-flex items-center gap-2 md:gap-2.5">
                        {i > 0 && (
                          <span
                            className="h-1 w-1 rounded-full bg-current opacity-70"
                            aria-hidden="true"
                          />
                        )}
                        <span>{part}</span>
                      </span>
                    )
                  )}
                </div>
                <p className="mx-auto mt-2.5 max-w-[56ch] text-[0.88rem] leading-[1.5] text-[var(--ink-secondary)] md:text-[0.96rem]">
                  {activeSlot.summary}
                </p>
              </motion.div>

              <div className="relative w-full min-w-0">
                <button
                  type="button"
                  id="carousel-prev"
                  aria-label="Previous project"
                  disabled={focusedSlot === 0}
                  onClick={() => selectSlot(focusedSlot - 1)}
                  className="absolute top-1/2 left-3.5 z-12 hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-[var(--bg-surface-elevated)] text-[var(--ink-primary)] opacity-90 shadow-[var(--shadow-tile)] transition-[transform,opacity] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] pointer-hover:hover:scale-105 pointer-hover:hover:opacity-100 active:scale-95 disabled:pointer-events-none disabled:opacity-0 md:grid"
                >
                  <CaretLeft size={20} weight="bold" aria-hidden="true" />
                </button>

                <div
                  ref={viewportRef}
                  role="region"
                  aria-label="Project library"
                  onWheel={(e) => {
                    if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && viewportRef.current) {
                      viewportRef.current.scrollLeft += e.deltaY * 1.1;
                    }
                  }}
                  className="no-scrollbar w-full snap-x snap-proximity overflow-x-auto overflow-y-visible px-5 pt-4 pb-6 md:snap-none md:px-9 md:pt-6.5 md:pb-7"
                >
                  <div className="flex w-max items-end gap-3.5 pr-6 md:gap-5 md:pr-12" role="listbox" aria-label="Featured projects">
                    {HOME_SLOTS.map((slot, idx) => {
                      const focused = idx === focusedSlot;
                      if (slot.type === "folder") {
                        const preview = slot.projectIds
                          .slice(0, 4)
                          .map((id) => PROJECT_MAP.get(id))
                          .filter((p): p is ProjectItem => Boolean(p));

                        return (
                          <button
                            key={slot.id}
                            ref={(el) => {
                              tileRefs.current[idx] = el;
                            }}
                            type="button"
                            role="option"
                            aria-selected={focused}
                            aria-label={`${slot.title}, ${slot.projectIds.length} projects`}
                            onClick={() => {
                              setOptionsOpen(false);
                              if (focused) launchActiveSlot();
                              else selectSlot(idx);
                            }}
                            className={`game-tile relative aspect-[3/4] w-[184px] flex-none origin-bottom snap-center text-left transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] md:w-[clamp(192px,17.5vw,238px)] ${
                              focused ? "z-[4] -translate-y-1 scale-[1.045]" : "scale-[0.96] pointer-hover:hover:-translate-y-0.5 pointer-hover:hover:scale-[0.99]"
                            }`}
                          >
                            <span className="flex h-full w-full flex-col">
                              <span
                                className={`h-[18px] w-[44%] rounded-t-[11px] transition-colors ${
                                  focused ? "bg-[var(--accent)]" : "bg-[var(--bg-folder-tab)]"
                                }`}
                              />
                              <span
                                className={`flex flex-1 flex-col justify-between rounded-r-[16px] rounded-bl-[16px] bg-[var(--bg-folder)] p-3.5 transition-shadow ${
                                  focused
                                    ? "shadow-[0_0_0_3.5px_var(--accent),0_0_26px_var(--accent-glow),var(--shadow-tile-active)]"
                                    : "shadow-[var(--shadow-tile)]"
                                }`}
                              >
                                <span className="grid grid-cols-2 gap-2" aria-hidden="true">
                                  {preview.map((p) => (
                                    <span
                                      key={p.id}
                                      className="relative aspect-[4/3] overflow-hidden rounded-[8px] bg-[#141416]"
                                    >
                                      <img
                                        src={p.cover}
                                        alt=""
                                        className="h-full w-full object-cover object-center"
                                      />
                                    </span>
                                  ))}
                                </span>
                                <span className="flex flex-col gap-1">
                                  <span className="text-[1.12rem] font-bold tracking-[-0.02em] text-[var(--ink-primary)]">
                                    {slot.title}
                                  </span>
                                  <span className="text-[0.84rem] font-semibold text-[var(--ink-secondary)]">
                                    {slot.projectIds.length} Projects
                                  </span>
                                </span>
                              </span>
                            </span>
                          </button>
                        );
                      }

                      const project = PROJECT_MAP.get(slot.id);
                      if (!project) return null;

                      return (
                        <button
                          key={project.id}
                          ref={(el) => {
                            tileRefs.current[idx] = el;
                          }}
                          type="button"
                          role="option"
                          aria-selected={focused}
                          aria-label={`${project.title}, ${project.tileSubtitle}`}
                          onClick={() => {
                            setOptionsOpen(false);
                            if (focused) launchActiveSlot();
                            else selectSlot(idx);
                          }}
                          className={`game-tile relative aspect-[3/4] w-[184px] flex-none origin-bottom snap-center overflow-hidden rounded-[16px] bg-[var(--bg-surface)] text-left transition-[transform,box-shadow] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] md:w-[clamp(192px,17.5vw,238px)] ${
                            focused
                              ? "z-[4] -translate-y-1 scale-[1.045] shadow-[0_0_0_3.5px_var(--accent),0_0_26px_var(--accent-glow),var(--shadow-tile-active)]"
                              : "scale-[0.96] shadow-[var(--shadow-tile)] pointer-hover:hover:-translate-y-0.5 pointer-hover:hover:scale-[0.99]"
                          }`}
                        >
                          {project.cover && (
                            <img
                              src={project.cover}
                              alt={`${project.title} app icon`}
                              className={`absolute inset-0 h-full w-full object-cover ${project.coverPosition || "object-center"}`}
                            />
                          )}
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0"
                            style={{
                              background:
                                "linear-gradient(180deg, rgba(10,12,20,0) 58%, rgba(9,11,18,0.84) 100%)"
                            }}
                          />
                          <span className="absolute inset-x-0 bottom-0 z-[2] px-4 pt-4 pb-3.5">
                            <span className="block text-[1.14rem] font-extrabold leading-[1.15] tracking-[-0.025em] text-[#f8fafc]">
                              {project.title}
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <button
                  type="button"
                  id="carousel-next"
                  aria-label="Next project"
                  disabled={focusedSlot === HOME_SLOTS.length - 1}
                  onClick={() => selectSlot(focusedSlot + 1)}
                  className="absolute top-1/2 right-3.5 z-12 hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-[var(--bg-surface-elevated)] text-[var(--ink-primary)] opacity-90 shadow-[var(--shadow-tile)] transition-[transform,opacity] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] pointer-hover:hover:scale-105 pointer-hover:hover:opacity-100 active:scale-95 disabled:pointer-events-none disabled:opacity-0 md:grid"
                >
                  <CaretRight size={20} weight="bold" aria-hidden="true" />
                </button>
              </div>

              {/* Mobile Primary Action Row */}
              <div className="flex items-center justify-center gap-2.5 px-4.5 pb-3 md:hidden">
                <button
                  type="button"
                  onClick={launchActiveSlot}
                  className="min-h-[46px] rounded-[10px] bg-[var(--accent)] px-5.5 py-2.5 text-[0.94rem] font-bold text-[var(--ink-on-accent)] transition-transform duration-150 ease-out active:scale-[0.97]"
                >
                  {activeSlot.kind === "folder" ? "Open Folder" : "Open Project"}
                </button>
                <button
                  type="button"
                  onClick={() => switchView("grid")}
                  className="min-h-[46px] rounded-[10px] bg-[var(--bg-btn-secondary)] px-4.5 py-2.5 text-[0.92rem] font-semibold text-[var(--ink-primary)] transition-transform duration-150 ease-out active:scale-[0.97]"
                >
                  All {PROJECTS.length} Projects
                </button>
              </div>
            </section>
          ) : (
            /* VIEW 2: All Software Grid */
            <section
              id="grid-view"
              aria-label="All software catalog"
              className="flex min-h-0 flex-col gap-4.5 px-4 pt-2 pb-4 md:px-8"
            >
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h1 className="text-[clamp(1.5rem,2.5vw,2.1rem)] font-extrabold tracking-[-0.03em]">
                    All Software
                  </h1>
                  <p className="mt-1 text-[0.9rem] text-[var(--ink-secondary)]">
                    {filteredProjects.length === PROJECTS.length
                      ? `${PROJECTS.length} real projects indexed from local repositories`
                      : `Showing ${filteredProjects.length} of ${PROJECTS.length} projects`}
                  </p>
                </div>

                <div className="flex w-full flex-wrap items-end gap-3.5 md:w-auto">
                  <div className="flex w-full flex-col gap-1.5 md:w-auto">
                    <label
                      htmlFor="project-search"
                      className="text-[0.78rem] font-semibold text-[var(--ink-secondary)]"
                    >
                      Search projects or stack
                    </label>
                    <div className="relative flex items-center">
                      <input
                        id="project-search"
                        type="search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search projects or stack..."
                        autoComplete="off"
                        className="min-h-[44px] w-full rounded-[10px] border-[1.5px] border-[var(--divider-strong)] bg-[var(--bg-input)] py-2.5 pr-16 pl-3.5 text-[0.92rem] md:w-[280px]"
                      />
                      {searchQuery && (
                        <button
                          type="button"
                          onClick={() => setSearchQuery("")}
                          className="absolute right-2 rounded-[7px] px-2.5 py-1.5 text-[0.78rem] font-bold text-[var(--ink-secondary)] hover:bg-[var(--bg-rail-btn)]"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter projects by category">
                    {CATEGORIES.map((cat) => {
                      const count =
                        cat === "All"
                          ? PROJECTS.length
                          : PROJECTS.filter((p) => p.category === cat).length;
                      const active = activeFilter === cat;
                      return (
                        <button
                          key={cat}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => {
                            consoleAudio.playTick(1);
                            setActiveFilter(cat);
                          }}
                          className={`min-h-[44px] rounded-[10px] px-3.5 py-2 text-[0.86rem] font-semibold transition-colors active:scale-[0.97] ${
                            active
                              ? "bg-[var(--accent)] font-bold text-[var(--ink-on-accent)]"
                              : "bg-[var(--bg-surface)] text-[var(--ink-secondary)]"
                          }`}
                        >
                          {cat} ({count})
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div ref={gridScrollRef} className="console-scroll flex-1 overflow-y-auto px-0.5 pt-1.5 pb-48">
                {filteredProjects.length === 0 ? (
                  <div className="mx-auto my-12 max-w-[460px] rounded-[20px] bg-[var(--bg-surface)] p-7 text-center">
                    <h2 className="text-[1.2rem] font-bold">No matching projects</h2>
                    <p className="mt-2 mb-4.5 text-[0.92rem] leading-[1.5] text-[var(--ink-secondary)]">
                      No projects match &ldquo;{searchQuery}&rdquo; in{" "}
                      {activeFilter === "All" ? "all categories" : activeFilter}. Clear the query or switch categories.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveFilter("All");
                        setSearchQuery("");
                      }}
                      className="min-h-[46px] rounded-[10px] bg-[var(--accent)] px-5 py-2.5 text-[0.92rem] font-bold text-[var(--ink-on-accent)]"
                    >
                      Reset Filters
                    </button>
                  </div>
                ) : (
                  <div
                    role="list"
                    className="grid grid-cols-1 gap-4.5 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5"
                  >
                    {filteredProjects.map((project) => (
                      <button
                        key={project.id}
                        type="button"
                        role="listitem"
                        onClick={() => {
                          consoleAudio.playConfirm();
                          setOverlay({ type: "project", id: project.id });
                        }}
                        className="grid-card flex flex-col overflow-hidden rounded-[16px] bg-[var(--bg-surface)] text-left shadow-[var(--shadow-tile)] transition-[transform,box-shadow] duration-[180ms] ease-[cubic-bezier(0.23,1,0.32,1)] pointer-hover:hover:-translate-y-0.5 pointer-hover:hover:shadow-[0_0_0_2.5px_var(--accent),var(--shadow-tile-active)] active:scale-[0.98]"
                      >
                        <span
                          className="relative block aspect-[16/10] w-full overflow-hidden bg-[#141416]"
                        >
                          <img
                            src={project.cover}
                            alt={`${project.title} app icon`}
                            className={`h-full w-full object-cover ${project.coverPosition || "object-center"}`}
                          />
                        </span>
                        <span className="flex flex-1 flex-col gap-1.5 p-4">
                          <span className="flex items-baseline justify-between gap-2">
                            <span className="text-[1.02rem] font-bold text-[var(--ink-primary)]">
                              {project.title}
                            </span>
                            <span className="text-[0.78rem] font-semibold tabular-nums text-[var(--ink-muted)]">
                              {project.year}
                            </span>
                          </span>
                          <span className="text-[0.84rem] leading-[1.45] text-[var(--ink-secondary)]">
                            {project.summary}
                          </span>
                          <span className="mt-auto pt-2 text-[0.76rem] font-semibold text-[var(--ink-muted)]">
                            {project.stack.slice(0, 4).join(" · ")}
                          </span>
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </section>
          )}

          {/* Desktop Bottom Controller Prompt Bar */}
          <footer
            aria-label="Controller actions"
            className="hidden items-center justify-between gap-4 border-t border-[var(--divider)] px-8 md:flex"
          >
            <div className="flex items-center gap-3 text-[0.84rem] font-semibold tabular-nums text-[var(--ink-secondary)]">
              <span id="slot-counter">
                {view === "grid"
                  ? `${PROJECTS.length} Total Projects`
                  : `${focusedSlot + 1} / ${HOME_SLOTS.length}`}
              </span>
              {gamepadName && (
                <span className="rounded-[8px] bg-[var(--accent-soft)] px-2.5 py-1 text-[0.76rem] font-bold text-[var(--accent)]">
                  Controller Ready
                </span>
              )}
            </div>

            <div className="flex items-center gap-3">
              {view === "home" && (
                <button
                  type="button"
                  id="prompt-open"
                  onClick={launchActiveSlot}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-[10px] px-2.5 py-1.5 text-[0.9rem] font-semibold hover:bg-[var(--bg-rail-btn)] active:scale-[0.96]"
                >
                  <span className="inline-grid h-6 w-6 place-items-center rounded-full bg-[var(--cap-bg)] text-[0.76rem] font-extrabold text-[var(--cap-ink)]">
                    A
                  </span>
                  <span>{activeSlot.kind === "folder" ? "Open Folder" : "Open Project"}</span>
                </button>
              )}

              <button
                type="button"
                id="prompt-profile"
                onClick={() => {
                  consoleAudio.playConfirm();
                  setOverlay({ type: "profile" });
                }}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-[10px] px-2.5 py-1.5 text-[0.9rem] font-semibold hover:bg-[var(--bg-rail-btn)] active:scale-[0.96]"
              >
                <span className="inline-grid h-6 w-6 place-items-center rounded-full bg-[var(--cap-bg)] text-[0.76rem] font-extrabold text-[var(--cap-ink)]">
                  X
                </span>
                <span>Profile</span>
              </button>

              {view === "home" && (
                <div ref={optionsRef} className="relative">
                  <button
                    type="button"
                    id="prompt-options"
                    aria-haspopup="menu"
                    aria-expanded={optionsOpen}
                    onClick={() => {
                      setOptionsOpen((v) => !v);
                      consoleAudio.playTick(2);
                    }}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-[10px] px-2.5 py-1.5 text-[0.9rem] font-semibold hover:bg-[var(--bg-rail-btn)] active:scale-[0.96]"
                  >
                    <span className="inline-grid h-6 w-6 place-items-center rounded-full bg-[var(--cap-bg)] text-[0.76rem] font-extrabold text-[var(--cap-ink)]">
                      +
                    </span>
                    <span>Options</span>
                  </button>

                  {optionsOpen && (
                    <div
                      role="menu"
                      className="absolute right-0 bottom-[calc(100%+10px)] z-45 flex min-w-[232px] origin-bottom-right flex-col gap-1 rounded-[14px] bg-[var(--bg-popover)] p-2 shadow-[var(--shadow-popover)]"
                    >
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setOptionsOpen(false);
                          launchActiveSlot();
                        }}
                        className="flex min-h-[44px] items-center justify-between gap-3 rounded-[9px] px-3 text-left text-[0.88rem] font-semibold hover:bg-[var(--bg-rail-btn)]"
                      >
                        <span>
                          {activeSlot.kind === "folder"
                            ? "Open Indie Collection"
                            : `Inspect 3D Case: ${activeSlot.title}`}
                        </span>
                        <span className="text-[0.75rem] text-[var(--ink-muted)]">Enter</span>
                      </button>

                      {activeSlot.kind === "project" &&
                        activeSlot.links.map((lnk) => (
                          <a
                            key={lnk.url}
                            href={lnk.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            role="menuitem"
                            onClick={() => setOptionsOpen(false)}
                            className="flex min-h-[44px] items-center justify-between gap-3 rounded-[9px] px-3 text-[0.88rem] font-semibold hover:bg-[var(--bg-rail-btn)]"
                          >
                            <span>{lnk.label}</span>
                            <span className="text-[0.75rem] text-[var(--ink-muted)]">External</span>
                          </a>
                        ))}

                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setOptionsOpen(false);
                          consoleAudio.playConfirm();
                          setOverlay({ type: "settings" });
                        }}
                        className="flex min-h-[44px] items-center justify-between gap-3 rounded-[9px] px-3 text-left text-[0.88rem] font-semibold hover:bg-[var(--bg-rail-btn)]"
                      >
                        <span>System Settings</span>
                        <span className="text-[0.75rem] text-[var(--ink-muted)]">Theme</span>
                      </button>
                    </div>
                  )}
                </div>
              )}

              <button
                type="button"
                id="prompt-grid"
                onClick={() => switchView(view === "home" ? "grid" : "home")}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-[10px] px-2.5 py-1.5 text-[0.9rem] font-semibold hover:bg-[var(--bg-rail-btn)] active:scale-[0.96]"
              >
                <span className="inline-grid h-6 w-6 place-items-center rounded-full bg-[var(--cap-bg)] text-[0.76rem] font-extrabold text-[var(--cap-ink)]">
                  -
                </span>
                <span>{view === "grid" ? "Home Row" : "Grid View"}</span>
              </button>
            </div>
          </footer>
        </main>
      </div>

      {/* Blurred Overlay Sheets (with 3D Switch Case & 3D Controller) */}
      <AnimatePresence>
        {overlay && (
          <OverlayModal
            overlay={overlay}
            bodyRef={overlayBodyRef}
            themeMode={themeMode}
            soundEnabled={soundEnabled}
            reducedMotionMode={reducedMotionMode}
            resolvedReducedMotion={resolvedReducedMotion}
            view={view}
            gamepadName={gamepadName}
            pressedButton={pressedButton}
            onClose={() => {
              setOverlay(null);
              consoleAudio.playBack();
            }}
            onOpenOverlay={(next) => setOverlay(next)}
            onJumpStack={(tech) => {
              setOverlay(null);
              setActiveFilter("All");
              setSearchQuery(tech);
              switchView("grid", true);
              consoleAudio.playConfirm();
              showToast(`Filtered by ${tech}`);
            }}
            onSetThemeMode={(mode) => {
              setThemeMode(mode);
              consoleAudio.playConfirm();
            }}
            onSetSound={(en) => {
              setSoundEnabled(en);
              consoleAudio.setEnabled(en);
              if (en) consoleAudio.playConfirm();
            }}
            onSetMotion={(m) => {
              setReducedMotionMode(m);
              consoleAudio.playTick(1);
            }}
            onSetView={(v) => switchView(v)}
            onReplayIntro={handleReplayIntro}
            onEnterSleep={() => {
              setOverlay(null);
              consoleAudio.playBack();
              setSleepTaps(0);
              setSleepOpen(true);
            }}
            onToast={showToast}
          />
        )}
      </AnimatePresence>

      {/* Switch Sleep Mode Overlay */}
      {sleepOpen && (
        <div
          id="sleep-screen"
          role="dialog"
          aria-modal="true"
          aria-label="Console sleep screen"
          className="fixed inset-0 z-[190] grid place-items-center bg-[#0e0e10] p-6 text-center text-[#f5f5f7]"
        >
          <div>
            <time className="block text-[clamp(3rem,9vw,5.25rem)] font-extrabold tracking-[-0.04em] tabular-nums">
              {clockText}
            </time>
            <p className="mt-1.5 text-[1.05rem] text-[#b4b4bc]">{dateText}</p>
            <p className="mt-7 mb-4.5 text-[0.92rem] text-[#96969f]">
              Press any key or tap the button three times to wake
            </p>
            <button
              type="button"
              id="sleep-wake-btn"
              onClick={advanceSleepWake}
              className="inline-flex min-h-[52px] items-center gap-3 rounded-[14px] bg-[#242428] px-5.5 py-3 font-bold text-[#f5f5f7] active:scale-[0.96]"
            >
              <span className="inline-flex gap-1.5" aria-hidden="true">
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    className={`h-2.5 w-2.5 rounded-full transition-[transform,background-color] duration-150 ${
                      i < sleepTaps ? "scale-115 bg-[#1ad1f5]" : "bg-[#3b445b]"
                    }`}
                  />
                ))}
              </span>
              <span>Tap to Wake ({sleepTaps} / 3)</span>
            </button>
          </div>
        </div>
      )}

      {/* Draggable Usable Bottom-Right Virtual Console (auto-minimized on mobile/tablet & modals) */}
      <VirtualConsolePad
        visible={padVisible}
        readout={padReadout}
        pressedButton={pressedButton}
        forceMinimized={Boolean(overlay)}
        onPress={handlePadPress}
      />

      {/* Toast Region */}
      <div
        className="pointer-events-none fixed right-3.5 bottom-[84px] left-3.5 z-[195] flex flex-col items-center gap-2 md:right-6 md:bottom-[78px] md:left-auto md:items-end"
        aria-live="polite"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className="rounded-[12px] bg-[var(--bg-popover)] px-4 py-2.5 text-[0.86rem] font-semibold text-[var(--ink-primary)] shadow-[var(--shadow-popover)]"
          >
            {t.text}
          </div>
        ))}
      </div>
    </>
  );
}
