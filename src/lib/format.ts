const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export const dateParts = (d: string) => {
  const x = new Date(`${d}T00:00:00Z`);
  return { dow: DAYS[x.getUTCDay()], day: x.getUTCDate(), month: MONTHS[x.getUTCMonth()] };
};
export const prettyDate = (d: string) => { const p = dateParts(d); return `${p.dow} ${p.day} ${p.month}`; };
const LONG_MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** "2026-12" -> "December 2026" */
export const monthTitle = (month: string) => { const [y, m] = month.split("-").map(Number); return `${LONG_MONTHS[m - 1]} ${y}`; };

/** The weeks of "2026-12" as ISO dates, Monday first, with null outside the month. */
export function monthGrid(month: string): (string | null)[][] {
  const [y, m] = month.split("-").map(Number);
  const lead = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7;
  const length = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const cells = [...Array<null>(lead).fill(null), ...Array.from({ length }, (_, i) => `${month}-${String(i + 1).padStart(2, "0")}`)];
  return Array.from({ length: Math.ceil(cells.length / 7) }, (_, w) => Array.from({ length: 7 }, (_, d) => cells[w * 7 + d] ?? null));
}

/** The wall-clock time `mins` after "HH:MM". */
export const addMinutes = (t: string, mins: number) => {
  const [h, m] = t.split(":").map(Number);
  const total = (h * 60 + m + mins) % 1440;
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
};

export const t12 = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
};

/** Booking times are studio (Adelaide) wall-clock. Convert to a real instant, whatever zone the phone is in. */
export function studioInstant(date: string, time: string, timeZone: string): Date {
  const guess = Date.parse(`${date}T${time}:00Z`);
  try {
    const p = Object.fromEntries(
      new Intl.DateTimeFormat("en-CA", { timeZone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" })
        .formatToParts(new Date(guess)).map((x) => [x.type, x.value]),
    );
    const wall = Date.parse(`${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:00Z`);
    return new Date(guess - (wall - guess));
  } catch {
    return new Date(`${date}T${time}:00`); // engine without time-zone data: assume the phone is on studio time
  }
}

const hours = (mins: number) => String(Math.round((mins / 60) * 10) / 10);
/** The spread of a service's durations: [80, 240] -> "1–4 h". Unpriced add-ons don't count. */
export function hourRange(variants: { mins: number; price: number | null }[]) {
  const priced = variants.filter((v) => v.price !== null);
  const mins = (priced.length ? priced : variants).map((v) => v.mins).filter((m, _, all) => m >= 60 || all.every((x) => x < 60));
  const lo = String(Math.max(0.25, Math.floor(Math.min(...mins) / 60))), hi = hours(Math.max(...mins));
  return lo === hi ? `${lo} h` : `${lo}–${hi} h`;
}
/** A single duration in short form: 300 -> "5 h", 90 -> "1.5 h", 80 -> "1 h 20 min", 15 -> "15 min". */
export const shortDuration = (mins: number) =>
  mins < 60 ? `${mins} min` : mins % 30 === 0 ? `${hours(mins)} h` : `${Math.floor(mins / 60)} h ${mins % 60} min`;
