"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { motion } from "motion/react";
import {
  ACTIVITY_LOG,
  HOME_SLOTS,
  OWNER,
  PROJECT_MAP,
  PROJECTS,
  STACK_GROUPS,
  type FolderSlot
} from "@/data/portfolio";
import { consoleAudio } from "@/lib/audio";
import { ProjectShowcase } from "./ProjectShowcase";

const ControllerModel3D = dynamic(
  () => import("./three/ControllerModel3D").then((m) => m.ControllerModel3D),
  { ssr: false }
);

export type OverlayDescriptor =
  | { type: "project"; id: string }
  | { type: "folder"; id: string }
  | { type: "profile" }
  | { type: "activity" }
  | { type: "stack" }
  | { type: "controls" }
  | { type: "settings" }
  | { type: "connect" };

interface OverlayModalProps {
  overlay: OverlayDescriptor;
  bodyRef: React.RefObject<HTMLDivElement | null>;
  themeMode: "dark" | "light" | "system";
  soundEnabled: boolean;
  reducedMotionMode: "system" | "reduce";
  resolvedReducedMotion: boolean;
  view: "home" | "grid";
  gamepadName: string | null;
  pressedButton: string | null;
  onClose: () => void;
  onOpenOverlay: (next: OverlayDescriptor) => void;
  onJumpStack: (tech: string) => void;
  onSetThemeMode: (mode: "dark" | "light" | "system") => void;
  onSetSound: (enabled: boolean) => void;
  onSetMotion: (mode: "system" | "reduce") => void;
  onSetView: (view: "home" | "grid") => void;
  onReplayIntro: () => void;
  onEnterSleep: () => void;
  onToast: (message: string) => void;
}

export function OverlayModal({
  overlay,
  bodyRef,
  themeMode,
  soundEnabled,
  reducedMotionMode,
  resolvedReducedMotion,
  view,
  gamepadName,
  pressedButton,
  onClose,
  onOpenOverlay,
  onJumpStack,
  onSetThemeMode,
  onSetSound,
  onSetMotion,
  onSetView,
  onReplayIntro,
  onEnterSleep,
  onToast
}: OverlayModalProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<{ name?: string; email?: string; message?: string }>({});
  const [formFeedback, setFormFeedback] = useState<string | null>(null);

  const copyText = (text: string, label: string) => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(text)
        .then(() => {
          consoleAudio.playConfirm();
          onToast(label);
        })
        .catch(() => onToast(text));
    } else {
      onToast(text);
    }
  };

  const validateForm = () => {
    const next: { name?: string; email?: string; message?: string } = {};
    if (!name.trim()) next.name = "Please enter your name.";
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = "Enter a valid email address so Gadiel can reply.";
    }
    if (message.trim().length < 6) {
      next.message = "Write a brief message (at least 6 characters).";
    }
    setErrors(next);
    setFormFeedback(null);
    return Object.keys(next).length === 0;
  };

  let breadcrumb = "";
  if (overlay.type === "project") {
    const p = PROJECT_MAP.get(overlay.id);
    breadcrumb = p ? `${p.category} Software · ${p.year}` : "Project";
  } else if (overlay.type === "folder") {
    const folder = HOME_SLOTS.find(
      (s): s is FolderSlot => s.type === "folder" && s.id === overlay.id
    );
    breadcrumb = folder ? `Folder · ${folder.projectIds.length} Projects` : "Folder";
  } else if (overlay.type === "profile") breadcrumb = "User Profile";
  else if (overlay.type === "activity") breadcrumb = "Build Log · 2026";
  else if (overlay.type === "stack") breadcrumb = "Tech Stack";
  else if (overlay.type === "controls") breadcrumb = "Controls & 3D Pad";
  else if (overlay.type === "settings") breadcrumb = "System Settings";
  else if (overlay.type === "connect") breadcrumb = "Connect & Power";

  return (
    <div id="overlay-layer" className="fixed inset-0 z-[80] grid place-items-center p-2.5 md:p-6">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: resolvedReducedMotion ? 0.01 : 0.18 }}
        className="absolute inset-0 bg-[var(--bg-overlay)] backdrop-blur-[18px]"
        onClick={onClose}
      />

      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="overlay-heading"
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.97 }}
        transition={{ duration: resolvedReducedMotion ? 0.01 : 0.21, ease: [0.23, 1, 0.32, 1] }}
        className="relative z-[1] flex max-h-[92dvh] w-[min(980px,100%)] flex-col overflow-hidden rounded-[20px] bg-[var(--bg-surface)] shadow-[var(--shadow-popover)] md:max-h-[min(88dvh,780px)]"
      >
        <div className="flex items-center justify-between gap-3 border-b border-[var(--divider)] px-5 py-4">
          <span className="text-[0.86rem] font-bold text-[var(--ink-secondary)]">
            {breadcrumb}
          </span>
          <button
            type="button"
            id="overlay-close-btn"
            aria-label="Close overlay (Escape)"
            onClick={onClose}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-[10px] px-3 py-1.5 text-[0.88rem] font-bold text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-rail-btn)] active:scale-[0.96]"
          >
            <span className="inline-grid h-[22px] w-[22px] place-items-center rounded-full bg-[var(--cap-bg)] text-[0.72rem] font-extrabold text-[var(--cap-ink)]">
              B
            </span>
            <span>Close</span>
          </button>
        </div>

        <div ref={bodyRef} className="console-scroll flex-1 overflow-y-auto p-5 md:p-7">
          {overlay.type === "project" &&
            (() => {
              const idx = PROJECTS.findIndex((p) => p.id === overlay.id);
              const project = PROJECTS[idx];
              if (!project) return null;
              const prev = PROJECTS[(idx - 1 + PROJECTS.length) % PROJECTS.length];
              const next = PROJECTS[(idx + 1) % PROJECTS.length];

              return (
                <div className="grid grid-cols-1 items-start gap-7 md:grid-cols-[340px_minmax(0,1fr)]">
                  <div className="mx-auto flex w-full max-w-[380px] flex-col gap-3.5 md:mx-0 md:max-w-none">
                    {/* Real App Screenshot Gallery + Optional Interactive 3D Case */}
                    <ProjectShowcase project={project} reducedMotion={resolvedReducedMotion} />

                    <div className="flex flex-col gap-2.5">
                      {project.links.length > 0 ? (
                        project.links.map((lnk) => (
                          <a
                            key={lnk.url}
                            href={lnk.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={
                              lnk.primary
                                ? "inline-flex min-h-[46px] items-center justify-center rounded-[10px] bg-[var(--accent)] px-5 py-2.5 text-[0.92rem] font-bold text-[var(--ink-on-accent)] active:scale-[0.97]"
                                : "inline-flex min-h-[46px] items-center justify-center rounded-[10px] bg-[var(--bg-btn-secondary)] px-4 py-2.5 text-[0.9rem] font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-btn-secondary-hover)] active:scale-[0.97]"
                            }
                          >
                            {lnk.label}
                          </a>
                        ))
                      ) : (
                        <div className="rounded-[10px] bg-[var(--bg-surface-elevated)] px-3.5 py-3 text-center text-[0.84rem] font-semibold text-[var(--ink-secondary)]">
                          {project.accessNote || "Private build"}
                        </div>
                      )}
                    </div>
                  </div>

                  <div>
                    <h2
                      id="overlay-heading"
                      className="text-[clamp(1.6rem,3vw,2.25rem)] font-extrabold leading-[1.12] tracking-[-0.03em]"
                    >
                      {project.title}
                    </h2>
                    <div className="mt-2 flex flex-wrap gap-x-3.5 gap-y-1 text-[0.9rem] font-semibold text-[var(--ink-secondary)]">
                      <span>{project.role}</span>
                      <span>{project.year}</span>
                      <span>{project.category}</span>
                    </div>
                    <p className="mt-4 max-w-[62ch] text-[0.98rem] leading-[1.65] text-[var(--ink-primary)]">
                      {project.description}
                    </p>

                    <div className="mt-5">
                      <h3 className="mb-2.5 text-[0.94rem] font-bold">What was built</h3>
                      <ul className="flex list-disc flex-col gap-2 pl-5 text-[0.92rem] leading-[1.55] text-[var(--ink-secondary)]">
                        {project.highlights.map((h) => (
                          <li key={h}>{h}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-5">
                      <h3 className="mb-2.5 text-[0.94rem] font-bold">
                        Stack (select a technology to filter library)
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {project.stack.map((tech) => (
                          <button
                            key={tech}
                            type="button"
                            onClick={() => onJumpStack(tech)}
                            className="min-h-[36px] rounded-[8px] bg-[var(--bg-surface-elevated)] px-3 py-1.5 text-[0.82rem] font-semibold text-[var(--ink-primary)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--ink-on-accent)] active:scale-[0.96]"
                          >
                            {tech}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="mt-6 flex flex-wrap justify-between gap-3 border-t border-[var(--divider)] pt-4">
                      <button
                        type="button"
                        onClick={() => {
                          consoleAudio.playTick(-1);
                          onOpenOverlay({ type: "project", id: prev.id });
                        }}
                        className="min-h-[46px] rounded-[10px] bg-[var(--bg-btn-secondary)] px-4 py-2 text-[0.9rem] font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-btn-secondary-hover)] active:scale-[0.97]"
                      >
                        Previous: {prev.title}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          consoleAudio.playTick(1);
                          onOpenOverlay({ type: "project", id: next.id });
                        }}
                        className="min-h-[46px] rounded-[10px] bg-[var(--bg-btn-secondary)] px-4 py-2 text-[0.9rem] font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-btn-secondary-hover)] active:scale-[0.97]"
                      >
                        Next: {next.title}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })()}

          {overlay.type === "folder" &&
            (() => {
              const folder = HOME_SLOTS.find(
                (s): s is FolderSlot => s.type === "folder" && s.id === overlay.id
              );
              if (!folder) return null;

              return (
                <div>
                  <h2 id="overlay-heading" className="text-[1.65rem] font-extrabold tracking-[-0.03em]">
                    {folder.title}
                  </h2>
                  <p className="mt-1.5 text-[0.94rem] text-[var(--ink-secondary)]">
                    {folder.summary}
                  </p>
                  <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                    {folder.projectIds.map((pid) => {
                      const p = PROJECT_MAP.get(pid);
                      if (!p) return null;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => {
                            consoleAudio.playConfirm();
                            onOpenOverlay({ type: "project", id: p.id });
                          }}
                          className="folder-project-card flex flex-col overflow-hidden rounded-[16px] bg-[var(--bg-surface-elevated)] text-left transition-[transform,box-shadow] duration-[180ms] ease-[cubic-bezier(0.23,1,0.32,1)] pointer-hover:hover:-translate-y-0.5 pointer-hover:hover:shadow-[0_0_0_2px_var(--accent)] active:scale-[0.98]"
                        >
                          <span className="relative block aspect-[16/10] w-full overflow-hidden bg-[#141416]">
                            <img
                              src={p.cover}
                              alt={`${p.title} app icon`}
                              className="h-full w-full object-cover object-center"
                            />
                          </span>
                          <span className="flex flex-1 flex-col gap-1.5 p-4">
                            <span className="flex w-full items-baseline justify-between gap-2">
                              <strong className="text-[1rem] font-bold text-[var(--ink-primary)]">
                                {p.title}
                              </strong>
                              <span className="text-[0.76rem] font-semibold text-[var(--ink-muted)]">
                                {p.year} · {p.category}
                              </span>
                            </span>
                            <span className="text-[0.84rem] leading-[1.45] text-[var(--ink-secondary)]">
                              {p.summary}
                            </span>
                            <span className="mt-auto pt-1 text-[0.76rem] font-semibold text-[var(--ink-muted)]">
                              {p.stack.slice(0, 3).join(" · ")}
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })()}

          {overlay.type === "profile" && (
            <div>
              <div className="mb-6 flex items-center gap-5">
                <img
                  src={OWNER.avatar}
                  alt={OWNER.fullName}
                  className="h-[84px] w-[84px] shrink-0 rounded-full bg-[var(--bg-surface-elevated)] object-cover shadow-[var(--shadow-tile)]"
                />
                <div>
                  <h2 id="overlay-heading" className="text-[1.65rem] font-extrabold tracking-[-0.03em]">
                    {OWNER.fullName}
                  </h2>
                  <p className="mt-1 text-[0.94rem] text-[var(--ink-secondary)]">
                    {OWNER.role} · {OWNER.location}
                  </p>
                </div>
              </div>
              <p className="max-w-[62ch] text-[0.95rem] leading-[1.6] text-[var(--ink-secondary)]">
                {OWNER.bio}
              </p>
              <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
                {OWNER.focusAreas.map((area) => (
                  <div key={area.title} className="rounded-[16px] bg-[var(--bg-surface-elevated)] p-4.5">
                    <h3 className="mb-2 text-[0.94rem] font-bold">{area.title}</h3>
                    <p className="text-[0.88rem] leading-[1.55] text-[var(--ink-secondary)]">
                      {area.text}
                    </p>
                  </div>
                ))}
              </div>
              <div className="mt-5 flex flex-wrap gap-2.5">
                <a
                  href={OWNER.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[46px] items-center justify-center rounded-[10px] bg-[var(--accent)] px-5 py-2.5 text-[0.92rem] font-bold text-[var(--ink-on-accent)] active:scale-[0.97]"
                >
                  GitHub (@{OWNER.githubHandle})
                </a>
                <button
                  type="button"
                  onClick={() => copyText(OWNER.email, "Email address copied")}
                  className="inline-flex min-h-[46px] items-center justify-center rounded-[10px] bg-[var(--bg-btn-secondary)] px-4 py-2.5 text-[0.9rem] font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-btn-secondary-hover)] active:scale-[0.97]"
                >
                  Copy Email ({OWNER.email})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    consoleAudio.playConfirm();
                    onOpenOverlay({ type: "connect" });
                  }}
                  className="inline-flex min-h-[46px] items-center justify-center rounded-[10px] bg-[var(--bg-btn-secondary)] px-4 py-2.5 text-[0.9rem] font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-btn-secondary-hover)] active:scale-[0.97]"
                >
                  Send a Message
                </button>
              </div>
            </div>
          )}

          {overlay.type === "activity" && (
            <div>
              <h2 id="overlay-heading" className="text-[1.65rem] font-extrabold tracking-[-0.03em]">
                Recent Engineering Milestones
              </h2>
              <p className="mt-2 max-w-[62ch] text-[0.94rem] text-[var(--ink-secondary)]">
                Verified build dates and releases pulled from repository history. Select any milestone to open its 3D project sheet.
              </p>
              <div className="mt-5 flex flex-col gap-3">
                {ACTIVITY_LOG.map((entry) => (
                  <button
                    key={`${entry.date}-${entry.projectId}`}
                    type="button"
                    onClick={() => {
                      consoleAudio.playConfirm();
                      onOpenOverlay({ type: "project", id: entry.projectId });
                    }}
                    className="grid w-full grid-cols-1 items-start gap-2 rounded-[16px] bg-[var(--bg-surface-elevated)] p-4 text-left transition-shadow hover:shadow-[0_0_0_2px_var(--accent)] md:grid-cols-[118px_minmax(0,1fr)] md:gap-4"
                  >
                    <span className="text-[0.8rem] font-bold tabular-nums text-[var(--accent)]">
                      {entry.date}
                    </span>
                    <span>
                      <span className="block text-[0.96rem] font-bold text-[var(--ink-primary)]">
                        {entry.title}
                      </span>
                      <span className="mt-1 block text-[0.86rem] leading-[1.5] text-[var(--ink-secondary)]">
                        {entry.detail}
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {overlay.type === "stack" && (
            <div>
              <h2 id="overlay-heading" className="text-[1.65rem] font-extrabold tracking-[-0.03em]">
                Languages, Frameworks & Tools
              </h2>
              <p className="mt-2 max-w-[62ch] text-[0.94rem] text-[var(--ink-secondary)]">
                Technologies actively shipped across the {PROJECTS.length} projects in this portfolio. Pick any item to filter matching builds.
              </p>
              <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
                {STACK_GROUPS.map((grp) => (
                  <div key={grp.group} className="rounded-[16px] bg-[var(--bg-surface-elevated)] p-4.5">
                    <h3 className="mb-3 text-[0.94rem] font-bold">{grp.group}</h3>
                    <div className="flex flex-wrap gap-2">
                      {grp.items.map((tech) => (
                        <button
                          key={tech}
                          type="button"
                          onClick={() => onJumpStack(tech)}
                          className="min-h-[36px] rounded-[8px] bg-[var(--bg-surface)] px-3 py-1.5 text-[0.82rem] font-semibold text-[var(--ink-primary)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--ink-on-accent)] active:scale-[0.96]"
                        >
                          {tech}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {overlay.type === "controls" && (
            <div>
              <h2 id="overlay-heading" className="text-[1.65rem] font-extrabold tracking-[-0.03em]">
                Navigation Controls
              </h2>
              <p className="mt-2 max-w-[62ch] text-[0.94rem] text-[var(--ink-secondary)]">
                Navigate using the draggable bottom-right GM Pad, keyboard shortcuts, touch swipe, or a connected USB/Bluetooth gamepad.
              </p>

              <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-[16px] bg-[var(--bg-surface-elevated)] p-4.5">
                  <h3 className="mb-3 text-[0.94rem] font-bold">Interactive 3D Handheld</h3>
                  <ControllerModel3D
                    pressedButton={pressedButton}
                    reducedMotion={resolvedReducedMotion}
                  />
                  <p className="mt-3 text-[0.84rem] leading-[1.5] text-[var(--ink-secondary)]">
                    {gamepadName
                      ? `Connected: ${gamepadName}. Use D-Pad or Stick to browse, A to open, B to close.`
                      : "No physical gamepad detected yet. Press keyboard keys or click the bottom-right GM Pad to watch the 3D console respond live."}
                  </p>
                </div>

                <div className="rounded-[16px] bg-[var(--bg-surface-elevated)] p-4.5">
                  <h3 className="mb-2 text-[0.94rem] font-bold">Keyboard Shortcuts</h3>
                  {[
                    ["Browse projects", "← / →"],
                    ["Open selected project", "Enter"],
                    ["Close overlay or popover", "Esc"],
                    ["Toggle Grid View", "G or -"],
                    ["Open Profile", "X"],
                    ["Open Quick Options", "+ or O"],
                    ["Toggle Rail Labels", "Q"]
                  ].map(([label, key]) => (
                    <div
                      key={label}
                      className="flex items-center justify-between border-b border-[var(--divider)] py-2.5 text-[0.88rem] last:border-b-0"
                    >
                      <span>{label}</span>
                      <span className="rounded-[6px] bg-[var(--bg-surface)] px-2.5 py-1 text-[0.78rem] font-bold">
                        {key}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {overlay.type === "settings" && (
            <div>
              <h2 id="overlay-heading" className="text-[1.65rem] font-extrabold tracking-[-0.03em]">
                System Settings
              </h2>
              <p className="mt-2 text-[0.94rem] text-[var(--ink-secondary)]">
                Customize console appearance, audio feedback, motion behavior, or replay the 3D GM boot sequence.
              </p>

              <div className="mt-5 flex flex-col gap-3.5">
                <div className="flex flex-wrap items-center justify-between gap-3.5 rounded-[16px] bg-[var(--bg-surface-elevated)] p-4.5">
                  <div>
                    <strong className="block text-[0.95rem]">Console Theme</strong>
                    <span className="mt-0.5 block text-[0.84rem] text-[var(--ink-secondary)]">
                      Switch between Basic Black, Basic White, or follow your OS setting.
                    </span>
                  </div>
                  <div className="inline-flex gap-1.5 rounded-[12px] bg-[var(--bg-surface)] p-1" role="group" aria-label="Console theme">
                    {(
                      [
                        ["dark", "Basic Black"],
                        ["light", "Basic White"],
                        ["system", "System"]
                      ] as const
                    ).map(([val, lbl]) => (
                      <button
                        key={val}
                        type="button"
                        data-set-theme={val}
                        onClick={() => onSetThemeMode(val)}
                        className={`min-h-[40px] rounded-[8px] px-3.5 text-[0.84rem] font-semibold ${
                          themeMode === val
                            ? "bg-[var(--accent)] font-bold text-[var(--ink-on-accent)]"
                            : "text-[var(--ink-secondary)]"
                        }`}
                      >
                        {lbl}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3.5 rounded-[16px] bg-[var(--bg-surface-elevated)] p-4.5">
                  <div>
                    <strong className="block text-[0.95rem]">UI Sound Effects</strong>
                    <span className="mt-0.5 block text-[0.84rem] text-[var(--ink-secondary)]">
                      Synthesized Switch ticks, folder pops, and confirmation chimes.
                    </span>
                  </div>
                  <div className="inline-flex gap-1.5 rounded-[12px] bg-[var(--bg-surface)] p-1">
                    <button
                      type="button"
                      onClick={() => onSetSound(true)}
                      className={`min-h-[40px] rounded-[8px] px-3.5 text-[0.84rem] font-semibold ${
                        soundEnabled
                          ? "bg-[var(--accent)] font-bold text-[var(--ink-on-accent)]"
                          : "text-[var(--ink-secondary)]"
                      }`}
                    >
                      On
                    </button>
                    <button
                      type="button"
                      onClick={() => onSetSound(false)}
                      className={`min-h-[40px] rounded-[8px] px-3.5 text-[0.84rem] font-semibold ${
                        !soundEnabled
                          ? "bg-[var(--accent)] font-bold text-[var(--ink-on-accent)]"
                          : "text-[var(--ink-secondary)]"
                      }`}
                    >
                      Muted
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3.5 rounded-[16px] bg-[var(--bg-surface-elevated)] p-4.5">
                  <div>
                    <strong className="block text-[0.95rem]">Motion Preference</strong>
                    <span className="mt-0.5 block text-[0.84rem] text-[var(--ink-secondary)]">
                      Reduce animations and 3D particle motion for comfort.
                    </span>
                  </div>
                  <div className="inline-flex gap-1.5 rounded-[12px] bg-[var(--bg-surface)] p-1">
                    <button
                      type="button"
                      onClick={() => onSetMotion("system")}
                      className={`min-h-[40px] rounded-[8px] px-3.5 text-[0.84rem] font-semibold ${
                        reducedMotionMode === "system"
                          ? "bg-[var(--accent)] font-bold text-[var(--ink-on-accent)]"
                          : "text-[var(--ink-secondary)]"
                      }`}
                    >
                      Standard
                    </button>
                    <button
                      type="button"
                      onClick={() => onSetMotion("reduce")}
                      className={`min-h-[40px] rounded-[8px] px-3.5 text-[0.84rem] font-semibold ${
                        reducedMotionMode === "reduce"
                          ? "bg-[var(--accent)] font-bold text-[var(--ink-on-accent)]"
                          : "text-[var(--ink-secondary)]"
                      }`}
                    >
                      Reduced
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3.5 rounded-[16px] bg-[var(--bg-surface-elevated)] p-4.5">
                  <div>
                    <strong className="block text-[0.95rem]">Default View</strong>
                    <span className="mt-0.5 block text-[0.84rem] text-[var(--ink-secondary)]">
                      Switch between the horizontal Switch home menu and the {PROJECTS.length}-project grid.
                    </span>
                  </div>
                  <div className="inline-flex gap-1.5 rounded-[12px] bg-[var(--bg-surface)] p-1">
                    <button
                      type="button"
                      onClick={() => {
                        onSetView("home");
                        onClose();
                      }}
                      className={`min-h-[40px] rounded-[8px] px-3.5 text-[0.84rem] font-semibold ${
                        view === "home"
                          ? "bg-[var(--accent)] font-bold text-[var(--ink-on-accent)]"
                          : "text-[var(--ink-secondary)]"
                      }`}
                    >
                      Home Row
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onSetView("grid");
                        onClose();
                      }}
                      className={`min-h-[40px] rounded-[8px] px-3.5 text-[0.84rem] font-semibold ${
                        view === "grid"
                          ? "bg-[var(--accent)] font-bold text-[var(--ink-on-accent)]"
                          : "text-[var(--ink-secondary)]"
                      }`}
                    >
                      All Grid
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3.5 rounded-[16px] bg-[var(--bg-surface-elevated)] p-4.5">
                  <div>
                    <strong className="block text-[0.95rem]">3D Boot Sequence</strong>
                    <span className="mt-0.5 block text-[0.84rem] text-[var(--ink-secondary)]">
                      Replay the Three.js GM converging-light and bokeh intro.
                    </span>
                  </div>
                  <button
                    type="button"
                    id="replay-intro-btn"
                    onClick={onReplayIntro}
                    className="min-h-[46px] rounded-[10px] bg-[var(--bg-btn-secondary)] px-4.5 py-2.5 text-[0.9rem] font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-btn-secondary-hover)] active:scale-[0.97]"
                  >
                    Replay Intro
                  </button>
                </div>
              </div>
            </div>
          )}

          {overlay.type === "connect" && (
            <div>
              <h2 id="overlay-heading" className="text-[1.65rem] font-extrabold tracking-[-0.03em]">
                Connect with Gadiel
              </h2>
              <p className="mt-2 text-[0.94rem] text-[var(--ink-secondary)]">
                Reach out for internships, collaborations, or project inquiries, or put the console into Sleep Mode.
              </p>

              <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-[1.15fr_0.85fr]">
                <form
                  id="contact-form"
                  noValidate
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!validateForm()) {
                      consoleAudio.playBack();
                      return;
                    }
                    consoleAudio.playConfirm();
                    setFormFeedback("Opening your mail client with the prepared draft.");
                    const subject = encodeURIComponent(`Portfolio Inquiry from ${name.trim()}`);
                    const body = encodeURIComponent(
                      `From: ${name.trim()} (${email.trim()})\n\n${message.trim()}`
                    );
                    window.location.href = `mailto:${OWNER.email}?subject=${subject}&body=${body}`;
                  }}
                  className="flex flex-col gap-3.5 rounded-[16px] bg-[var(--bg-surface-elevated)] p-5"
                >
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="contact-name" className="text-[0.78rem] font-semibold text-[var(--ink-secondary)]">
                      Your Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your Name"
                      className="w-full rounded-[10px] border-[1.5px] border-[var(--divider-strong)] bg-[var(--bg-input)] px-3.5 py-2.5 text-[0.92rem]"
                    />
                    {errors.name && (
                      <span id="error-name" className="text-[0.8rem] font-semibold text-[#f07676]">
                        {errors.name}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="contact-email" className="text-[0.78rem] font-semibold text-[var(--ink-secondary)]">
                      Your Email
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="email@example.com"
                      className="w-full rounded-[10px] border-[1.5px] border-[var(--divider-strong)] bg-[var(--bg-input)] px-3.5 py-2.5 text-[0.92rem]"
                    />
                    {errors.email && (
                      <span id="error-email" className="text-[0.8rem] font-semibold text-[#f07676]">
                        {errors.email}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="contact-message" className="text-[0.78rem] font-semibold text-[var(--ink-secondary)]">
                      Message
                    </label>
                    <textarea
                      id="contact-message"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Tell me about the project or role..."
                      className="min-h-[96px] w-full resize-y rounded-[10px] border-[1.5px] border-[var(--divider-strong)] bg-[var(--bg-input)] px-3.5 py-2.5 text-[0.92rem]"
                    />
                    {errors.message && (
                      <span id="error-message" className="text-[0.8rem] font-semibold text-[#f07676]">
                        {errors.message}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2.5">
                    <button
                      type="submit"
                      className="min-h-[46px] rounded-[10px] bg-[var(--accent)] px-5 py-2.5 text-[0.92rem] font-bold text-[var(--ink-on-accent)] active:scale-[0.97]"
                    >
                      Draft Email in Mail App
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (!validateForm()) {
                          consoleAudio.playBack();
                          return;
                        }
                        const txt = `To: ${OWNER.email}\nFrom: ${name.trim()} (${email.trim()})\n\n${message.trim()}`;
                        copyText(txt, "Message draft copied to clipboard");
                        setFormFeedback("Draft copied to clipboard.");
                      }}
                      className="min-h-[46px] rounded-[10px] bg-[var(--bg-btn-secondary)] px-4 py-2.5 text-[0.9rem] font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-btn-secondary-hover)] active:scale-[0.97]"
                    >
                      Copy Message
                    </button>
                  </div>
                  {formFeedback && (
                    <div className="text-[0.86rem] font-semibold text-[var(--accent)]" aria-live="polite">
                      {formFeedback}
                    </div>
                  )}
                </form>

                <div className="flex flex-col gap-3.5">
                  <div className="rounded-[16px] bg-[var(--bg-surface-elevated)] p-4.5">
                    <h3 className="mb-3 text-[0.94rem] font-bold">Direct Links</h3>
                    <div className="flex flex-col gap-2.5">
                      <button
                        type="button"
                        onClick={() => copyText(OWNER.email, "Email address copied")}
                        className="min-h-[46px] rounded-[10px] bg-[var(--bg-btn-secondary)] px-4 py-2.5 text-[0.9rem] font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-btn-secondary-hover)] active:scale-[0.97]"
                      >
                        Copy {OWNER.email}
                      </button>
                      <a
                        href={`mailto:${OWNER.email}`}
                        className="inline-flex min-h-[46px] items-center justify-center rounded-[10px] bg-[var(--bg-btn-secondary)] px-4 py-2.5 text-[0.9rem] font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-btn-secondary-hover)] active:scale-[0.97]"
                      >
                        Open Email Client
                      </a>
                      <a
                        href={OWNER.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[46px] items-center justify-center rounded-[10px] bg-[var(--bg-btn-secondary)] px-4 py-2.5 text-[0.9rem] font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-btn-secondary-hover)] active:scale-[0.97]"
                      >
                        GitHub (@{OWNER.githubHandle})
                      </a>
                    </div>
                  </div>

                  <div className="rounded-[16px] bg-[var(--bg-surface-elevated)] p-4.5">
                    <h3 className="mb-1.5 text-[0.94rem] font-bold">Console Power</h3>
                    <p className="mb-3 text-[0.86rem] leading-[1.5] text-[var(--ink-secondary)]">
                      Dim the portfolio into a Switch-style Sleep Screen. Press any key or tap three times to wake.
                    </p>
                    <button
                      type="button"
                      id="enter-sleep-btn"
                      onClick={onEnterSleep}
                      className="min-h-[46px] rounded-[10px] bg-[var(--bg-btn-secondary)] px-4 py-2.5 text-[0.9rem] font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-btn-secondary-hover)] active:scale-[0.97]"
                    >
                      Enter Sleep Mode
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
