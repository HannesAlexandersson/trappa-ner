import { describe, expect, it } from "vitest";

import { currentDayIndex, generateSchedule, localInstant, nextAllowedAt, PACES } from "@/lib/plan";

const MIN = 60_000;
const normal = generateSchedule({ startUnits: 20, rate: PACES.normal, awakeHours: 16 });

describe("treatment plan", () => {
  it("starts at the user's current amount and ends on a day with none", () => {
    expect(normal[0]).toEqual({ dayIndex: 0, target: 20, intervalMinutes: 48 });
    expect(normal.at(-1)?.target).toBe(0);
  });

  it("makes the time between products grow and never shrink", () => {
    const gaps = normal.flatMap((d) => (d.intervalMinutes === null ? [] : [d.intervalMinutes]));
    for (let i = 1; i < gaps.length; i++) expect(gaps[i]!).toBeGreaterThanOrEqual(gaps[i - 1]!);
    expect(gaps.at(-1)!).toBeGreaterThan(gaps[0]!);
  });

  it("finishes sooner the more aggressive the pace", () => {
    const len = (rate: number) => generateSchedule({ startUnits: 20, rate, awakeHours: 16 }).length;
    expect(len(PACES.fast)).toBeLessThan(len(PACES.normal));
    expect(len(PACES.normal)).toBeLessThan(len(PACES.gentle));
  });

  it("moves to the next plan day each calendar day", () => {
    expect(currentDayIndex("2026-12-10", "2026-12-10")).toBe(0);
    expect(currentDayIndex("2026-12-10", "2026-12-12")).toBe(2);
    expect(currentDayIndex("2026-11-30", "2026-12-02")).toBe(2);
  });
});

describe("next allowed product", () => {
  const wakeAt = localInstant("2026-12-12", "07:00", 60); // 06:00 UTC
  const base = { wakeAt, awakeHours: 16, today: normal[3], tomorrow: normal[4], takenToday: 0, lastDoseAt: null };
  const gap = normal[3]!.intervalMinutes! * MIN;

  it("is wake-up time before anything is logged", () => {
    expect(wakeAt).toBe(Date.UTC(2026, 11, 12, 6, 0));
    expect(nextAllowedAt(base)).toEqual({ at: wakeAt, status: "open" });
  });

  it("counts from the last logged product, not from fixed times", () => {
    const late = wakeAt + 137 * MIN;
    expect(nextAllowedAt({ ...base, takenToday: 1, lastDoseAt: late })).toEqual({ at: late + gap, status: "open" });
  });

  it("waits until tomorrow's wake-up once today's amount is used", () => {
    const r = nextAllowedAt({ ...base, takenToday: normal[3]!.target, lastDoseAt: wakeAt + 600 * MIN });
    expect(r).toEqual({ at: wakeAt + 24 * 60 * MIN, status: "doneToday" });
  });

  it("never lands after bedtime", () => {
    const r = nextAllowedAt({ ...base, takenToday: 2, lastDoseAt: wakeAt + 15.8 * 60 * MIN });
    expect(r.status).toBe("doneToday");
  });

  it("allows nothing once the plan is over", () => {
    expect(nextAllowedAt({ ...base, today: normal.at(-1), tomorrow: undefined })).toEqual({ at: null, status: "finished" });
  });
});
