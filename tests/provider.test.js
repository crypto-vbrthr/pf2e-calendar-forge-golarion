import test from "node:test";
import assert from "node:assert/strict";
import { GOLARION_PROVIDER, resolvePf2eWorldClockAnchor } from "../scripts/provider.js";

function flattenKeys(value, prefix = "", out = new Set()) {
  for (const [key, child] of Object.entries(value ?? {})) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (child && typeof child === "object" && !Array.isArray(child)) flattenKeys(child, path, out);
    else out.add(path);
  }
  return out;
}

function referencedI18n(value, out = new Set()) {
  if (!value || typeof value !== "object") return out;
  if (typeof value.i18n === "string") out.add(value.i18n);
  for (const child of Object.values(value)) referencedI18n(child, out);
  return out;
}

test("provider targets Calendar Forge API 5 / schema 4", () => {
  assert.equal(GOLARION_PROVIDER.schemaVersion, 4);
  assert.deepEqual(GOLARION_PROVIDER.compatibility, { api: { min: 5, max: 5 }, schema: { min: 4, max: 4 } });
});

test("Golarion calendar follows the Remaster calendar structure", () => {
  const calendar = GOLARION_PROVIDER.calendars[0];
  assert.equal(calendar.months.length, 12);
  assert.equal(calendar.week.days.length, 7);
  assert.equal(calendar.time.hoursPerDay, 24);
  assert.equal(calendar.leapYear.type, "interval");
  assert.equal(calendar.leapYear.interval, 4);
  const calistril = calendar.months.find((m) => m.id === "calistril");
  assert.equal(calistril.days, 28);
  assert.equal(calistril.leapDays, 1);
});


test("Golarion months and weekdays expose Earth equivalents as alternate localized names", () => {
  const calendar = GOLARION_PROVIDER.calendars[0];
  assert.equal(calendar.months.find((m) => m.id === "rova").alternateLabel.i18n, "CALENDAR_FORGE.Months.September");
  assert.equal(calendar.week.days.find((d) => d.id === "starday").alternateLabel.i18n, "CALENDAR_FORGE.Weekdays.Saturday");
});

test("Somal provides eight ordered phases and major markers", () => {
  const moon = GOLARION_PROVIDER.moonProfiles[0];
  assert.equal(moon.cycleLengthDays, 29.5);
  assert.deepEqual(moon.referenceDate, { year: 4712, monthId: "abadius", day: 1, hour: 0, minute: 0, second: 0 });
  assert.equal(moon.referenceProgress, 0.25);
  assert.equal(moon.phases.length, 8);
  const starts = moon.phases.map((p) => p.start);
  assert.deepEqual([...starts].sort((a,b) => a-b), starts);
  for (const phase of moon.phases) assert.ok(phase.start >= 0 && phase.start < 1);
  const marked = moon.phases.filter((p) => p.marker).map((p) => p.id);
  assert.deepEqual(marked, ["new", "first-quarter", "full", "last-quarter"]);
});

test("holidays are recurring metadata and history is intentionally empty", () => {
  assert.ok(GOLARION_PROVIDER.holidays.length >= 25);
  assert.deepEqual(GOLARION_PROVIDER.historicalEvents, []);
  const calendar = GOLARION_PROVIDER.calendars[0];
  for (const holiday of GOLARION_PROVIDER.holidays) {
    assert.equal(holiday.recurrence.type, "yearly");
    const month = calendar.months.find((m) => m.id === holiday.recurrence.monthId);
    assert.ok(month, holiday.id);
    assert.ok(holiday.recurrence.day >= 1 && holiday.recurrence.day <= month.days + (month.leapDays ?? 0), holiday.id);
    assert.ok(holiday.durationDays >= 1, holiday.id);
  }
});

test("regional defaults reference provider-owned definitions", () => {
  const ids = {
    calendars: new Set(GOLARION_PROVIDER.calendars.map((x) => x.id)),
    seasons: new Set(GOLARION_PROVIDER.seasonProfiles.map((x) => x.id)),
    moons: new Set(GOLARION_PROVIDER.moonProfiles.map((x) => x.id)),
    regions: new Set(GOLARION_PROVIDER.regionProfiles.map((x) => x.id))
  };
  assert.ok(ids.calendars.has(GOLARION_PROVIDER.defaults.calendarId));
  assert.ok(ids.seasons.has(GOLARION_PROVIDER.defaults.seasonProfileId));
  assert.ok(ids.regions.has(GOLARION_PROVIDER.defaults.regionId));
  for (const id of GOLARION_PROVIDER.defaults.moonProfileIds) assert.ok(ids.moons.has(id));
});


test("PF2e world clock alignment maps worldCreatedOn to Absalom Reckoning at worldTime zero", () => {
  globalThis.game = {
    system: { id: "pf2e" },
    pf2e: { settings: { worldClock: { worldCreatedOn: "2026-08-20T16:20:00.000Z" } } },
    time: { worldTime: 987654 }
  };
  const calendar = GOLARION_PROVIDER.calendars[0];
  const anchor = resolvePf2eWorldClockAnchor({ calendar, worldTime: 987654 });
  assert.deepEqual(anchor, {
    worldTime: 0, year: 4726, monthId: "arodus", day: 20, hour: 16, minute: 20, second: 0, weekdayIndex: 3
  });
});

test("PF2e clock resolver does not activate outside PF2e", () => {
  globalThis.game = { system: { id: "dnd5e" }, time: { worldTime: 0 } };
  assert.equal(resolvePf2eWorldClockAnchor({ calendar: GOLARION_PROVIDER.calendars[0] }), null);
});
