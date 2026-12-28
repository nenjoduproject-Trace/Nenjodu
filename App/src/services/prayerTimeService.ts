export type PrayerTimeKey =
  | "fajr"
  | "dhuhur"
  | "asr"
  | "maghrib"
  | "isha";

export type PrayerTimes = Record<PrayerTimeKey, string>;

export const DEFAULT_PRAYER_TIMES: PrayerTimes = {
  fajr: "05:45",
  dhuhur: "12:34",
  asr: "15:40",
  maghrib: "18:01",
  isha: "19:31",
};

export const PRAYER_TIME_FIELDS: ReadonlyArray<{
  key: PrayerTimeKey;
  label: string;
}> = [
  { key: "fajr", label: "Fajr" },
  { key: "dhuhur", label: "Dhuhur" },
  { key: "asr", label: "Asr" },
  { key: "maghrib", label: "Maghrib" },
  { key: "isha", label: "Isha" },
];

const STORAGE_KEY = "nenjodu-prayer-times";
const TIME_PATTERN = /^(?:[01]\d|2[0-3]):[0-5]\d$/;

function isPrayerTimes(value: unknown): value is PrayerTimes {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const record = value as Record<string, unknown>;
  return PRAYER_TIME_FIELDS.every(
    ({ key }) => typeof record[key] === "string" && TIME_PATTERN.test(record[key]),
  );
}

export function getPrayerTimes(): PrayerTimes {
  const savedTimes = localStorage.getItem(STORAGE_KEY);
  if (savedTimes === null) {
    return { ...DEFAULT_PRAYER_TIMES };
  }

  try {
    const parsed: unknown = JSON.parse(savedTimes);
    if (isPrayerTimes(parsed)) {
      return { ...parsed };
    }

    console.error("Saved prayer times are invalid; using the default schedule.");
  } catch (error) {
    console.error("Saved prayer times could not be read; using the default schedule.", error);
  }

  return { ...DEFAULT_PRAYER_TIMES };
}

export function savePrayerTimes(times: PrayerTimes): void {
  if (!isPrayerTimes(times)) {
    throw new Error("Prayer times must use valid 24-hour HH:MM values.");
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(times));
  window.dispatchEvent(new Event("prayer-times-change"));
}

export function getPrayerTimeMinutes(time: string): number {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

export function formatPrayerTime(time: string): string {
  const [hours, minutes] = time.split(":").map(Number);
  const hour12 = hours % 12 || 12;
  const period = hours < 12 ? "am" : "pm";
  return `${hour12}:${String(minutes).padStart(2, "0")} ${period}`;
}
