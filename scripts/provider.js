const I18N = "CALENDAR_FORGE_GOLARION";
const calendarId = "golarion-absalom-reckoning";
const seasonsId = "golarion-inner-sea-seasons";
const moonId = "golarion-somal";
const innerSeaRegionId = "golarion-inner-sea";
const absalomRegionId = "golarion-absalom";

const label = (key) => ({ i18n: `${I18N}.${key}` });
const coreLabel = (key) => ({ i18n: `CALENDAR_FORGE.${key}` });

const AR_YEAR_OFFSET = 2700;

function mondayZeroWeekday(year, month, day) {
  const jsDay = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day))).getUTCDay();
  return (jsDay + 6) % 7;
}

function normalizeClockParts(raw) {
  if (raw == null) return null;

  if (typeof raw === "object" && Number.isFinite(Number(raw.year)) && Number.isFinite(Number(raw.month)) && Number.isFinite(Number(raw.day))) {
    return {
      year: Number(raw.year),
      month: Number(raw.month),
      day: Number(raw.day),
      hour: Number(raw.hour ?? 0),
      minute: Number(raw.minute ?? 0),
      second: Number(raw.second ?? 0),
      weekdayIndex: Number.isFinite(Number(raw.weekday)) ? (Number(raw.weekday) - 1 + 7) % 7 : null
    };
  }

  if (typeof raw === "string") {
    const text = raw.trim();
    if (/^-?\d+(?:\.\d+)?$/.test(text)) return normalizeClockParts(Number(text));
    const match = text.match(/^(\d{4,})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2}))?)?/);
    if (match) {
      return {
        year: Number(match[1]),
        month: Number(match[2]),
        day: Number(match[3]),
        hour: Number(match[4] ?? 0),
        minute: Number(match[5] ?? 0),
        second: Number(match[6] ?? 0),
        weekdayIndex: null
      };
    }
  }

  let milliseconds = null;
  if (raw instanceof Date) milliseconds = raw.getTime();
  else if (typeof raw === "number" && Number.isFinite(raw)) milliseconds = Math.abs(raw) < 100_000_000_000 ? raw * 1000 : raw;
  else if (typeof raw?.toMillis === "function") milliseconds = Number(raw.toMillis());

  if (!Number.isFinite(milliseconds)) return null;
  const date = new Date(milliseconds);
  if (Number.isNaN(date.getTime())) return null;
  return {
    year: date.getUTCFullYear(),
    month: date.getUTCMonth() + 1,
    day: date.getUTCDate(),
    hour: date.getUTCHours(),
    minute: date.getUTCMinutes(),
    second: date.getUTCSeconds(),
    weekdayIndex: (date.getUTCDay() + 6) % 7
  };
}

function toAbsalomYear(year) {
  const numeric = Number(year);
  return numeric >= 4000 ? numeric : numeric + AR_YEAR_OFFSET;
}

export function resolvePf2eWorldClockAnchor({ calendar, worldTime = 0 } = {}) {
  if (globalThis.game?.system?.id !== "pf2e") return null;

  const baseRaw = globalThis.game?.pf2e?.settings?.worldClock?.worldCreatedOn;
  const base = normalizeClockParts(baseRaw);
  if (base) {
    const month = calendar?.months?.[base.month - 1];
    if (!month) return null;
    const weekdaySourceYear = base.year >= 4000 ? base.year - AR_YEAR_OFFSET : base.year;
    return {
      worldTime: 0,
      year: toAbsalomYear(base.year),
      monthId: month.id,
      day: base.day,
      hour: base.hour,
      minute: base.minute,
      second: base.second,
      weekdayIndex: base.weekdayIndex ?? mondayZeroWeekday(weekdaySourceYear, base.month, base.day)
    };
  }

  const components = globalThis.game?.time?.components;
  if (components && Number.isFinite(Number(components.year)) && Number.isFinite(Number(components.month)) && Number.isFinite(Number(components.day))) {
    const monthIndex = Number(components.month);
    const month = calendar?.months?.[monthIndex] ?? calendar?.months?.[monthIndex - 1];
    if (!month) return null;
    const sourceMonth = calendar.months.indexOf(month) + 1;
    const sourceYear = Number(components.year);
    return {
      worldTime: Number(worldTime ?? globalThis.game?.time?.worldTime ?? 0),
      year: toAbsalomYear(sourceYear),
      monthId: month.id,
      day: Number(components.day),
      hour: Number(components.hour ?? 0),
      minute: Number(components.minute ?? 0),
      second: Number(components.second ?? 0),
      weekdayIndex: mondayZeroWeekday(sourceYear >= 4000 ? sourceYear - AR_YEAR_OFFSET : sourceYear, sourceMonth, Number(components.day))
    };
  }

  return null;
}

const months = [
  ["abadius", 31, 0, "January"], ["calistril", 28, 1, "February"], ["pharast", 31, 0, "March"], ["gozran", 30, 0, "April"],
  ["desnus", 31, 0, "May"], ["sarenith", 30, 0, "June"], ["erastus", 31, 0, "July"], ["arodus", 31, 0, "August"],
  ["rova", 30, 0, "September"], ["lamashan", 31, 0, "October"], ["neth", 30, 0, "November"], ["kuthona", 31, 0, "December"]
].map(([id, days, leapDays = 0, earthName]) => ({
  id, days, ...(leapDays ? { leapDays } : {}),
  label: label(`Months.${id}.Name`),
  shortLabel: label(`Months.${id}.Short`),
  alternateLabel: coreLabel(`Months.${earthName}`),
  alternateShortLabel: coreLabel(`Months.${earthName}Short`)
}));

const weekdays = [
  ["moonday", "Monday"], ["toilday", "Tuesday"], ["wealday", "Wednesday"], ["oathday", "Thursday"],
  ["fireday", "Friday"], ["starday", "Saturday"], ["sunday", "Sunday"]
].map(([id, earthName]) => ({
  id,
  label: label(`Weekdays.${id}.Name`),
  shortLabel: label(`Weekdays.${id}.Short`),
  alternateLabel: coreLabel(`Weekdays.${earthName}`),
  alternateShortLabel: coreLabel(`Weekdays.${earthName}Short`)
}));

function holiday(id, monthId, day, { category = "general", regionIds, durationDays = 1 } = {}) {
  return {
    id: `golarion-holiday-${id}`,
    calendarId,
    label: label(`Holidays.${id}.Name`),
    category: label(`Categories.${category}`),
    visibility: "public",
    ...(regionIds ? { regionIds } : {}),
    recurrence: { type: "yearly", monthId, day },
    durationDays
  };
}

export const GOLARION_PROVIDER = Object.freeze({
  id: "calendar-forge-golarion",
  moduleId: "pf2e-calendar-forge-golarion",
  namespace: I18N,
  label: label("Provider.Name"),
  description: label("Provider.Description"),
  schemaVersion: 4,
  contentVersion: "0.2.0",
  compatibility: { api: { min: 5, max: 5 }, schema: { min: 4, max: 4 } },
  checkI18n: true,
  clockAlignment: { calendarId, source: "pf2e-world-clock" },
  anchorResolver: resolvePf2eWorldClockAnchor,

  calendars: [{
    id: calendarId,
    label: label("Calendar.Name"),
    description: label("Calendar.Description"),
    era: label("Calendar.Era"),
    time: { secondsPerMinute: 60, minutesPerHour: 60, hoursPerDay: 24 },
    week: { days: weekdays },
    months,
    leapYear: { type: "interval", interval: 4, offset: 0 },
    dateFormats: {
      date: label("Formats.Date"),
      dateTime: label("Formats.DateTime")
    },
    // worldTime stays canonical. This is only a suggested interpretation anchor.
    // 1 Abadius 1 AR is traditionally treated as a Moonday; the 4726 anchor
    // below therefore lands on weekday index 5 (Starday) with a four-year leap cycle.
    defaultAnchor: {
      worldTime: 0,
      year: 4726,
      monthId: "abadius",
      day: 1,
      hour: 0,
      minute: 0,
      second: 0,
      weekdayIndex: 5
    }
  }],

  seasonProfiles: [{
    id: seasonsId,
    calendarId,
    label: label("Seasons.Profile"),
    seasons: [
      { id: "spring", monthId: "pharast", day: 20, label: label("Seasons.spring"), icon: "fa-seedling" },
      { id: "summer", monthId: "sarenith", day: 20, label: label("Seasons.summer"), icon: "fa-sun" },
      { id: "autumn", monthId: "rova", day: 22, label: label("Seasons.autumn"), icon: "fa-leaf" },
      { id: "winter", monthId: "kuthona", day: 21, label: label("Seasons.winter"), icon: "fa-snowflake" }
    ]
  }],

  moonProfiles: [{
    id: moonId,
    calendarId,
    label: label("Moon.Somal"),
    cycleLengthDays: 29.5,
    // Keep the lunar cycle tied to a calendar date rather than to an arbitrary
    // Foundry worldTime epoch. Calendar Forge 0.5.1 resolves this date through
    // the active world-specific calendar anchor.
    referenceDate: { year: 4712, monthId: "abadius", day: 1, hour: 0, minute: 0, second: 0 },
    referenceProgress: 0.25,
    phases: [
      { id: "new", start: 0.0000, label: label("MoonPhases.new"), icon: "fa-circle", marker: true },
      { id: "waxing-crescent", start: 0.0625, label: label("MoonPhases.waxingCrescent"), icon: "fa-moon", marker: false },
      { id: "first-quarter", start: 0.1875, label: label("MoonPhases.firstQuarter"), icon: "fa-circle-half-stroke", marker: true },
      { id: "waxing-gibbous", start: 0.3125, label: label("MoonPhases.waxingGibbous"), icon: "fa-moon", marker: false },
      { id: "full", start: 0.4375, label: label("MoonPhases.full"), icon: "fa-circle", marker: true },
      { id: "waning-gibbous", start: 0.5625, label: label("MoonPhases.waningGibbous"), icon: "fa-moon", marker: false },
      { id: "last-quarter", start: 0.6875, label: label("MoonPhases.lastQuarter"), icon: "fa-circle-half-stroke", marker: true },
      { id: "waning-crescent", start: 0.8125, label: label("MoonPhases.waningCrescent"), icon: "fa-moon", marker: false }
    ]
  }],

  regionProfiles: [
    {
      id: innerSeaRegionId,
      label: label("Regions.InnerSea"),
      calendarId,
      timeOffsetSeconds: 0,
      seasonProfileId: seasonsId,
      moonProfileIds: [moonId]
    },
    {
      id: absalomRegionId,
      label: label("Regions.Absalom"),
      calendarId,
      timeOffsetSeconds: 0,
      seasonProfileId: seasonsId,
      moonProfileIds: [moonId]
    }
  ],

  astronomyEvents: [],

  holidays: [
    holiday("newYear", "abadius", 1),
    holiday("foundationDay", "abadius", 1, { category: "absalom", regionIds: [absalomRegionId] }),
    holiday("vaultDay", "abadius", 6, { category: "religious" }),
    holiday("merrymead", "calistril", 2),
    holiday("dayOfBones", "pharast", 5, { category: "religious" }),
    holiday("firstbloom", "pharast", 20, { category: "religious" }),
    holiday("plantingWeek", "pharast", 20, { category: "religious", durationDays: 7 }),
    holiday("currentseve", "gozran", 7, { category: "religious" }),
    holiday("taxfest", "gozran", 15, { category: "religious" }),
    holiday("galaOfSails", "gozran", 27, { category: "absalom", regionIds: [absalomRegionId] }),
    holiday("norgorberAscendance", "desnus", 2, { category: "religious" }),
    holiday("burningBlades", "sarenith", 10, { category: "religious" }),
    holiday("ritualOfStardust", "sarenith", 20, { category: "religious" }),
    holiday("archerfeast", "erastus", 3, { category: "religious" }),
    holiday("inheritorAscendance", "arodus", 1, { category: "religious" }),
    holiday("armasse", "arodus", 16, { category: "religious" }),
    holiday("dayOfTheInheritor", "rova", 19, { category: "religious" }),
    holiday("harvestFeast", "rova", 22, { category: "religious" }),
    holiday("swallowtailFestival", "rova", 22, { category: "religious" }),
    holiday("iomedaeAscendance", "lamashan", 6, { category: "religious" }),
    holiday("krakenFestival", "lamashan", 6, { category: "absalom", regionIds: [absalomRegionId] }),
    holiday("allbirth", "lamashan", 30, { category: "religious" }),
    holiday("abjurantDay", "neth", 8, { category: "religious" }),
    holiday("evokingDay", "neth", 18, { category: "religious" }),
    holiday("transmutatum", "neth", 28, { category: "religious" }),
    holiday("caydenAscendance", "kuthona", 11, { category: "religious" }),
    holiday("winterbloom", "kuthona", 15, { category: "religious" }),
    holiday("crystalhue", "kuthona", 21, { category: "religious" }),
    holiday("nightOfThePale", "kuthona", 31),
    holiday("turningDay", "kuthona", 31, { category: "religious" }),
    holiday("finalDay", "kuthona", 31, { category: "religious" })
  ],

  // Intentionally empty: this package does not ship setting-history chronology.
  historicalEvents: [],

  defaults: {
    calendarId,
    regionId: innerSeaRegionId,
    seasonProfileId: seasonsId,
    moonProfileIds: [moonId],
    alignClock: true
  }
});

if (globalThis.Hooks?.once) {
  Hooks.once("calendarForgeReady", (api) => {
    try {
      api.providers.register(GOLARION_PROVIDER);
      console.info("Calendar Forge: Golarion | Provider registered");
    } catch (error) {
      console.error("Calendar Forge: Golarion | Provider registration failed", error);
      globalThis.ui?.notifications?.error?.("Calendar Forge: Golarion could not register its calendar provider. See console for details.");
    }
  });
}
