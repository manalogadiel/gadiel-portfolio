import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  ACTIVITY_LOG,
  HOME_SLOTS,
  OWNER,
  PROJECT_MAP,
  PROJECTS,
  STACK_GROUPS
} from "../src/data/portfolio.ts";

test("featured lineup matches locked 6 + 8 Indie Collection (14 total)", () => {
  assert.equal(PROJECTS.length, 14);
  const homeProjectIds = HOME_SLOTS.filter((s) => s.type === "project").map((s) => s.id);
  assert.deepEqual(homeProjectIds, [
    "noggin",
    "sockrates",
    "lola-gateway",
    "taptrack",
    "clippass",
    "stewardie"
  ]);
  const folder = HOME_SLOTS.find((s) => s.type === "folder");
  assert.ok(folder && folder.type === "folder");
  assert.deepEqual(folder.projectIds, [
    "schediel",
    "ifbbc",
    "paldo",
    "gismo",
    "gupai",
    "issa",
    "studiel",
    "orch"
  ]);
});

test("every project has a real cover and >= 1 screenshot existing under public/", () => {
  for (const p of PROJECTS) {
    assert.ok(
      typeof p.cover === "string" && p.cover.startsWith("/assets/projects/"),
      `${p.id} missing real project cover under /assets/projects/`
    );
    const coverDisk = path.join(process.cwd(), "public", p.cover);
    assert.ok(
      fs.existsSync(coverDisk) && fs.statSync(coverDisk).size > 1500,
      `Missing or empty cover file: ${coverDisk}`
    );
    const screenshots = (p as { screenshots?: Array<{ src: string; caption: string }> }).screenshots;
    assert.ok(
      Array.isArray(screenshots) && screenshots.length >= 1,
      `${p.id} needs >= 1 real screenshot`
    );
    for (const shot of screenshots) {
      const shotDisk = path.join(process.cwd(), "public", shot.src);
      assert.ok(fs.existsSync(shotDisk), `Missing screenshot file: ${shotDisk}`);
      assert.ok(shot.caption.trim().length > 0, `${p.id} screenshot caption empty`);
    }
  }
});

test("Dec 2026 milestones and URLs are accurate and free of em dashes (R-02)", () => {
  const serialized = JSON.stringify({
    OWNER,
    HOME_SLOTS,
    PROJECTS,
    ACTIVITY_LOG,
    STACK_GROUPS
  });
  assert.equal(serialized.includes("\u2014"), false, "Em dash forbidden by R-02");

  const sockrates = PROJECT_MAP.get("sockrates");
  assert.ok(
    sockrates?.summary.includes("2nd Place") ||
      sockrates?.badgeMeta.some((b) => b.includes("2nd Place")),
    "SOCKRATES must highlight 2nd Place Wackathon award"
  );

  const lola = PROJECT_MAP.get("lola-gateway");
  assert.ok(
    lola?.links.some((l) => l.url === "https://lola-gateway.web.app"),
    "Lola Gateway must include live PWA link"
  );

  const ifbbc = PROJECT_MAP.get("ifbbc");
  assert.ok(
    ifbbc?.links.some((l) => l.url === "https://github.com/manalogadiel/ifbbc"),
    "IFBBC must be included with verified GitHub link"
  );

  for (const entry of ACTIVITY_LOG) {
    assert.ok(PROJECT_MAP.has(entry.projectId), `Invalid ACTIVITY_LOG projectId: ${entry.projectId}`);
  }
});
