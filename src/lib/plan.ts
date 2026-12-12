// The one treatment-plan formula. Pure: no database, no clock of its own, so it can be tested.

/** How much of yesterday's amount is cut each day, by the pace chosen in onboarding. */
export const PACES = { gentle: 0.03, normal: 0.06, fast: 0.1 } as const;
export type Pace = keyof typeof PACES;

export interface ScheduleDay {
  dayIndex: number;
  /** Products allowed that day; 0 on the last day. */
  target: number;
  /** Minutes to wait between two products; null on a day with none. */
  intervalMinutes: number | null;
}

const MAX_DAYS = 400;
const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;

/** Day 0 is the user's current amount; each day allows a little less, so the gap grows, until a final day of 0. */
export function generateSchedule(input: { startUnits: number; rate: number; awakeHours: number }): ScheduleDay[] {
  const awakeMinutes = input.awakeHours * 60;
  const days: ScheduleDay[] = [];
  for (let d = 0; d < MAX_DAYS; d++) {
    const raw = input.startUnits * Math.pow(1 - input.rate, d);
    if (raw < 1) break;
    const target = Math.max(1, Math.round(raw));
    days.push({ dayIndex: d, target, intervalMinutes: Math.round(awakeMinutes / target) });
  }
  days.push({ dayIndex: days.length, target: 0, intervalMinutes: null });
  return days;
}

/** "HH:MM" clock times across the awake day, starting at wake-up. */
export function scheduleTimes(wakeUpTime: string, day: ScheduleDay): string[] {
  if (!day.intervalMinutes) return [];
  const start = clockMinutes(wakeUpTime);
  return Array.from({ length: day.target }, (_, i) => {
    const m = (start + i * (day.intervalMinutes ?? 0)) % (24 * 60);
    return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
  });
}

export function clockMinutes(time: string): number {
  const [h = "0", m = "0"] = time.split(":");
  return Number(h) * 60 + Number(m);
}

function dateNumber(date: string): number {
  const [y = "1970", m = "1", d = "1"] = date.split("-");
  return Date.UTC(Number(y), Number(m) - 1, Number(d));
}

/** Which plan day a calendar date is: the start date is day 0. Never negative. */
export function currentDayIndex(startDate: string, localDate: string): number {
  return Math.max(0, Math.round((dateNumber(localDate) - dateNumber(startDate)) / DAY));
}

export function addDays(date: string, days: number): string {
  return new Date(dateNumber(date) + days * DAY).toISOString().slice(0, 10);
}

/** The instant (ms) of a wall-clock time on a local date, for a phone `utcOffsetMinutes` east of UTC. */
export function localInstant(localDate: string, time: string, utcOffsetMinutes: number): number {
  return dateNumber(localDate) + (clockMinutes(time) - utcOffsetMinutes) * MINUTE;
}

export type DoseStatus = "open" | "doneToday" | "finished";

/**
 * When the next product is allowed. It counts from the last logged one, not from fixed clock times:
 * nothing logged since wake-up -> wake-up time; otherwise last one + today's gap.
 * Today's amount used up, or the gap ends after bedtime -> tomorrow's wake-up. Plan over -> null.
 */
export function nextAllowedAt(input: {
  wakeAt: number;
  awakeHours: number;
  today: ScheduleDay | undefined;
  tomorrow: ScheduleDay | undefined;
  takenToday: number;
  lastDoseAt: number | null;
}): { at: number | null; status: DoseStatus } {
  const { today, tomorrow, wakeAt } = input;
  if (!today || today.target === 0 || today.intervalMinutes === null) return { at: null, status: "finished" };
  const nextDay = (): { at: number | null; status: DoseStatus } =>
    tomorrow && tomorrow.target > 0 ? { at: wakeAt + DAY, status: "doneToday" } : { at: null, status: "doneToday" };
  if (input.takenToday >= today.target) return nextDay();
  const at =
    input.lastDoseAt === null || input.lastDoseAt < wakeAt
      ? wakeAt
      : input.lastDoseAt + today.intervalMinutes * MINUTE;
  if (at > wakeAt + input.awakeHours * 60 * MINUTE) return nextDay();
  return { at, status: "open" };
}
