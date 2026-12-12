import { z } from "zod/v4";

export const LocalClock = z.object({
  /** The phone's calendar date, YYYY-MM-DD. */
  localDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  /** Minutes the phone's clock is ahead of UTC. */
  utcOffsetMinutes: z.number().int().min(-840).max(840),
});

export const PlanInput = z.object({
  firstName: z.string().trim().max(60).optional(),
  productType: z.enum(["snus", "cigarettes"]),
  unitsPerDay: z.number().int().min(1).max(80),
  strengthMg: z.number().min(0).max(100).optional(),
  wakeUpTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
  awakeHours: z.number().int().min(8).max(20),
  pace: z.enum(["gentle", "normal", "fast"]),
});

export const PlanDay = z.object({
  dayIndex: z.number(),
  date: z.string(),
  target: z.number(),
  intervalMinutes: z.number().nullable(),
});

export const PlanPreview = z.object({
  totalDays: z.number(),
  endDate: z.string(),
  startGapMinutes: z.number(),
  weekTwoGapMinutes: z.number().nullable(),
  weekTwoUnits: z.number().nullable(),
});

export const PlanState = z.object({
  needsOnboarding: z.boolean(),
  firstName: z.string().nullable(),
  plan: z
    .object({
      productType: z.string(),
      startUnitsPerDay: z.number(),
      pace: z.string().nullable(),
      wakeUpTime: z.string(),
      awakeHours: z.number(),
      startDate: z.string(),
      endDate: z.string(),
    })
    .nullable(),
  today: z
    .object({
      dayIndex: z.number(),
      totalDays: z.number(),
      target: z.number(),
      intervalMinutes: z.number().nullable(),
      taken: z.number(),
      early: z.number(),
      status: z.string(),
      nextAllowedAt: z.iso.datetime().nullable(),
      lastDoseId: z.number().nullable(),
      lastDoseAt: z.iso.datetime().nullable(),
    })
    .nullable(),
  days: z.array(PlanDay),
});
