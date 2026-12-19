import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

function walkFiles(dir: string, exts: string[]): string[] {
  const out: string[] = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkFiles(full, exts));
    else if (exts.some((ext) => entry.name.endsWith(ext))) out.push(full);
  }
  return out;
}

test("no AI-slop CSS or removed legacy files remain in src/", () => {
  assert.equal(
    fs.existsSync(path.join(process.cwd(), "src/components/CustomCursor.tsx")),
    false,
    "CustomCursor.tsx must be deleted"
  );
  assert.equal(
    fs.existsSync(path.join(process.cwd(), "src/app/home-variations")),
    false,
    "Unused home-variations route must be deleted"
  );
  assert.equal(
    fs.existsSync(path.join(process.cwd(), "public/assets/covers")),
    false,
    "Old AI covers directory must be deleted"
  );

  const files = walkFiles(path.join(process.cwd(), "src"), [".ts", ".tsx", ".css"]);
  for (const file of files) {
    const content = fs.readFileSync(file, "utf8");
    const rel = path.relative(process.cwd(), file);
    assert.equal(content.includes("transition-all"), false, `transition-all found in ${rel}`);
    assert.equal(content.includes("cursor: none"), false, `cursor: none found in ${rel}`);
    assert.equal(content.includes("psThrobRing"), false, `psThrobRing found in ${rel}`);
    assert.equal(content.includes("padGmPulse"), false, `padGmPulse found in ${rel}`);
    assert.equal(content.includes("CustomCursor"), false, `CustomCursor ref found in ${rel}`);
    assert.equal(content.includes("\u2014"), false, `Em dash found in ${rel}`);
  }
});
