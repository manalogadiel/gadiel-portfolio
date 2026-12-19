"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import type { ProjectItem } from "@/data/portfolio";
import { consoleAudio } from "@/lib/audio";

const ProjectCase3D = dynamic(
  () => import("./three/ProjectCase3D").then((m) => m.ProjectCase3D),
  { ssr: false }
);

interface ProjectShowcaseProps {
  project: ProjectItem;
  reducedMotion: boolean;
}

export function ProjectShowcase({ project, reducedMotion }: ProjectShowcaseProps) {
  const [mode, setMode] = useState<"screenshots" | "case3d">("screenshots");
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    setActiveIdx(0);
    setMode("screenshots");
  }, [project.id]);

  const shots = project.screenshots;
  const activeShot = shots[activeIdx] || shots[0];

  return (
    <div className="flex flex-col gap-3">
      {/* Mode switcher: Real UI screenshots first, interactive 3D Switch Case on demand */}
      <div
        role="tablist"
        aria-label={`${project.title} preview mode`}
        className="grid grid-cols-2 gap-1 rounded-[12px] bg-[var(--bg-surface-elevated)] p-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === "screenshots"}
          onClick={() => {
            if (mode !== "screenshots") {
              consoleAudio.playTick(-1);
              setMode("screenshots");
            }
          }}
          className={`min-h-[38px] rounded-[9px] px-3 text-[0.82rem] font-bold transition-[background-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] ${
            mode === "screenshots"
              ? "bg-[var(--accent)] text-[var(--ink-on-accent)]"
              : "text-[var(--ink-secondary)] pointer-hover:hover:text-[var(--ink-primary)]"
          }`}
        >
          Real UI ({shots.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "case3d"}
          onClick={() => {
            if (mode !== "case3d") {
              consoleAudio.playTick(1);
              setMode("case3d");
            }
          }}
          className={`min-h-[38px] rounded-[9px] px-3 text-[0.82rem] font-bold transition-[background-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] ${
            mode === "case3d"
              ? "bg-[var(--accent)] text-[var(--ink-on-accent)]"
              : "text-[var(--ink-secondary)] pointer-hover:hover:text-[var(--ink-primary)]"
          }`}
        >
          3D Case
        </button>
      </div>

      {mode === "screenshots" && activeShot ? (
        <div className="flex flex-col gap-2.5">
          <figure className="overflow-hidden rounded-[14px] bg-[var(--bg-surface-elevated)] shadow-[var(--shadow-tile)]">
            <div className="relative aspect-[16/11] w-full overflow-hidden bg-[#141416]">
              <img
                src={activeShot.src}
                alt={`${project.title}: ${activeShot.caption}`}
                className="h-full w-full object-contain"
              />
            </div>
            <figcaption className="px-3.5 py-2.5 text-[0.78rem] leading-[1.45] text-[var(--ink-secondary)]">
              {activeShot.caption}
            </figcaption>
          </figure>

          {shots.length > 1 && (
            <div
              role="group"
              aria-label="Select screenshot"
              className="grid grid-cols-3 gap-2"
            >
              {shots.map((shot, i) => {
                const selected = i === activeIdx;
                return (
                  <button
                    key={shot.src}
                    type="button"
                    aria-label={`View screenshot ${i + 1}: ${shot.caption}`}
                    aria-pressed={selected}
                    onClick={() => {
                      consoleAudio.playTick(i - activeIdx);
                      setActiveIdx(i);
                    }}
                    className={`relative aspect-[16/10] overflow-hidden rounded-[9px] bg-[#0c1018] transition-[transform,box-shadow,opacity] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.96] ${
                      selected
                        ? "opacity-100 shadow-[0_0_0_2.5px_var(--accent)]"
                        : "opacity-70 pointer-hover:hover:opacity-100"
                    }`}
                  >
                    <img
                      src={shot.src}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  </button>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        <ProjectCase3D project={project} reducedMotion={reducedMotion} />
      )}
    </div>
  );
}
