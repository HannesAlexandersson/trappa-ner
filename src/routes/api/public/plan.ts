import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { LocalClock, PlanInput, PlanState } from "@/lib/api-schemas/plan";
import { apiGet, apiHandlers, apiPost } from "@/lib/api-route";
import { addDays, generateSchedule, PACES, scheduleTimes } from "@/lib/plan";
import { loadPlanState } from "@/lib/plan-state.server";

export const Route = createFileRoute("/api/public/plan")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getPlanState",
        input: LocalClock,
        output: PlanState,
        handler: ({ input, supabase, userId }) =>
          loadPlanState(supabase, userId, input.localDate, input.utcOffsetMinutes),
      }),
      // Creates the user's plan, or replaces it when they start over (one plan per user).
      apiPost({
        name: "savePlan",
        input: PlanInput.extend({ localDate: LocalClock.shape.localDate }),
        output: z.object({ ok: z.boolean() }),
        handler: async ({ input, supabase, userId }) => {
          const rate = PACES[input.pace];
          const schedule = generateSchedule({ startUnits: input.unitsPerDay, rate, awakeHours: input.awakeHours });
          const lastDay = schedule.at(-1)?.dayIndex ?? 0;

          const { error: profileError } = await supabase.from("profiles").upsert({
            id: userId,
            needs_setup: false,
            updated_at: new Date().toISOString(),
            ...(input.firstName ? { first_name: input.firstName } : {}),
          });
          if (profileError) throw profileError;

          const { data: plan, error: planError } = await supabase
            .from("treatment_plans")
            .upsert(
              {
                user_id: userId,
                is_active: true,
                consumption_type: input.productType,
                start_units_per_day: input.unitsPerDay,
                mg_nicotine_per_day: input.strengthMg === undefined ? null : input.strengthMg * input.unitsPerDay,
                reduction_rate: rate,
                aggressiveness: input.pace,
                awake_hours: input.awakeHours,
                wake_up_time: `${input.wakeUpTime}:00`,
                start_date: input.localDate,
                end_date: `${addDays(input.localDate, lastDay)}T00:00:00Z`,
              },
              { onConflict: "user_id" },
            )
            .select("id")
            .single();
          if (planError) throw planError;

          const { error: clearError } = await supabase.from("schedule_days").delete().eq("plan_id", plan.id);
          if (clearError) throw clearError;
          const { error: daysError } = await supabase.from("schedule_days").insert(
            schedule.map((d) => ({
              plan_id: plan.id,
              day_index: d.dayIndex,
              target_pouches: d.target,
              interval_minutes: d.intervalMinutes,
              schedule_times: scheduleTimes(input.wakeUpTime, d),
            })),
          );
          if (daysError) throw daysError;

          await supabase.from("usage_profiles").insert({
            user_id: userId,
            product_type: input.productType,
            pouches_per_day: input.unitsPerDay,
            mg_per_pouch: input.strengthMg === undefined ? null : Math.round(input.strengthMg),
            awake_hours: input.awakeHours,
          });
          return { ok: true };
        },
      }),
    ),
  },
});
