import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { GOLARION_PROVIDER } from "../scripts/provider.js";

function flatten(value, prefix = "", out = new Set()) {
  for (const [key, child] of Object.entries(value ?? {})) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (child && typeof child === "object" && !Array.isArray(child)) flatten(child, path, out);
    else out.add(path);
  }
  return out;
}
function refs(value, out = new Set()) {
  if (!value || typeof value !== "object") return out;
  if (typeof value.i18n === "string") out.add(value.i18n);
  for (const child of Object.values(value)) refs(child, out);
  return out;
}

test("German and English localization keys are identical and complete", () => {
  const de = JSON.parse(fs.readFileSync(new URL("../lang/de.json", import.meta.url)));
  const en = JSON.parse(fs.readFileSync(new URL("../lang/en.json", import.meta.url)));
  const deKeys = flatten(de);
  const enKeys = flatten(en);
  assert.deepEqual([...deKeys].sort(), [...enKeys].sort());
  for (const key of refs(GOLARION_PROVIDER)) {
    if (key.startsWith("CALENDAR_FORGE.")) continue; // Supplied by the required Calendar Forge core module.
    assert.ok(deKeys.has(key), `DE missing ${key}`);
    assert.ok(enKeys.has(key), `EN missing ${key}`);
  }
});
