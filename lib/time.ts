// Presidency University runs on Bangladesh time (UTC+6, no daylight saving).
const OFFSET = 6 * 60 * 60 * 1000;

export const dhaka = (d: Date | string) => new Date(new Date(d).getTime() + OFFSET);

export const todayDhaka = () => dhaka(new Date()).toISOString().slice(0, 10);

export const isValidDate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(+new Date(`${s}T00:00:00+06:00`));

export function minutesOfDay(iso: string) {
  const d = dhaka(iso);
  return d.getUTCHours() * 60 + d.getUTCMinutes();
}

export const dayStartIso = (date: string) => new Date(`${date}T00:00:00+06:00`).toISOString();
export const dayEndIso = (date: string) => new Date(`${date}T23:59:59.999+06:00`).toISOString();

export function addDays(date: string, n: number) {
  const d = new Date(`${date}T00:00:00+06:00`);
  d.setUTCDate(d.getUTCDate() + n);
  return dhaka(d).toISOString().slice(0, 10);
}

export const fmtTime = (iso: string) =>
  new Date(iso).toLocaleTimeString("en-GB", { timeZone: "Asia/Dhaka", hour: "2-digit", minute: "2-digit" });

export const fmtDay = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { timeZone: "Asia/Dhaka", weekday: "short", day: "numeric", month: "short" });

export const fmtDateLabel = (date: string) =>
  new Date(`${date}T12:00:00+06:00`).toLocaleDateString("en-GB", {
    timeZone: "Asia/Dhaka", weekday: "short", day: "numeric", month: "short",
  });

export const fmtWhen = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", { timeZone: "Asia/Dhaka", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

export const initials = (name?: string) =>
  (name ?? "?").split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]?.toUpperCase()).join("") || "?";
