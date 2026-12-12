import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/integrations/supabase/types";

import { addDays, currentDayIndex, localInstant, nextAllowedAt, type ScheduleDay } from "./plan";

type Db = SupabaseClient<Database>;

// dose_logs.timestamp has no time zone; it is written and read as UTC.
export const toDbTime = (ms: number) => new Date(ms).toISOString().slice(0, -1);
const fromDbTime = (value: string) => Date.parse(/Z|[+-]\d\d:?\d\d$/.test(value) ? value : `${value}Z`);

export async function loadPlanState(supabase: Db, userId: string, localDate: string, utcOffsetMinutes: number) {
  const [{ data: profile }, { data: plan, error: planError }] = await Promise.all([
    supabase.from("profiles").select("first_name").eq("id", userId).maybeSingle(),
    supabase.from("treatment_plans").select("*").eq("user_id", userId).eq("is_active", true).maybeSingle(),
  ]);
  if (planError) throw planError;
  const firstName = profile?.first_name ?? null;
  if (!plan || !plan.start_date) return { needsOnboarding: true, firstName, plan: null, today: null, days: [] };

  const { data: rows, error } = await supabase
    .from("schedule_days")
    .select("day_index, target_pouches, interval_minutes")
    .eq("plan_id", plan.id)
    .order("day_index");
  if (error) throw error;
  const schedule: ScheduleDay[] = rows.map((r) => ({
    dayIndex: r.day_index ?? 0,
    target: r.target_pouches ?? 0,
    intervalMinutes: (r.target_pouches ?? 0) > 0 ? r.interval_minutes : null,
  }));

  const wakeUpTime = (plan.wake_up_time ?? "07:00:00").slice(0, 5);
  const awakeHours = plan.awake_hours ?? 16;
  const dayIndex = currentDayIndex(plan.start_date, localDate);
  const today = schedule.find((d) => d.dayIndex === dayIndex);
  const tomorrow = schedule.find((d) => d.dayIndex === dayIndex + 1);
  const dayStart = localInstant(localDate, "00:00", utcOffsetMinutes);
  const wakeAt = localInstant(localDate, wakeUpTime, utcOffsetMinutes);

  const { data: doses, error: doseError } = await supabase
    .from("dose_logs")
    .select("id, timestamp, craving_level")
    .eq("user_id", userId)
    .gte("timestamp", toDbTime(dayStart))
    .lt("timestamp", toDbTime(dayStart + 86_400_000))
    .order("timestamp");
  if (doseError) throw doseError;
  const last = doses.at(-1);
  const lastDoseAt = last?.timestamp ? fromDbTime(last.timestamp) : null;
  const next = nextAllowedAt({ wakeAt, awakeHours, today, tomorrow, takenToday: doses.length, lastDoseAt });

  // Days already behind us are done.
  if (dayIndex > 0) {
    await supabase.from("schedule_days").update({ completed: true }).eq("plan_id", plan.id).lt("day_index", dayIndex).eq("completed", false);
  }

  const lastDay = schedule.at(-1)?.dayIndex ?? 0;
  return {
    needsOnboarding: false,
    firstName,
    plan: {
      productType: plan.consumption_type,
      startUnitsPerDay: plan.start_units_per_day,
      pace: plan.aggressiveness,
      wakeUpTime,
      awakeHours,
      startDate: plan.start_date,
      endDate: addDays(plan.start_date, lastDay),
    },
    today: {
      dayIndex,
      totalDays: schedule.length,
      target: today?.target ?? 0,
      intervalMinutes: today?.intervalMinutes ?? null,
      taken: doses.length,
      early: doses.filter((d) => (d.craving_level ?? 0) > 0).length,
      status: next.status,
      nextAllowedAt: next.at === null ? null : new Date(next.at).toISOString(),
      lastDoseId: last?.id ?? null,
      lastDoseAt: lastDoseAt === null ? null : new Date(lastDoseAt).toISOString(),
    },
    days: schedule.map((d) => ({ ...d, date: addDays(plan.start_date ?? localDate, d.dayIndex) })),
  };
}
