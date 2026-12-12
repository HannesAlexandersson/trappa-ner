import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { LocalClock } from "@/lib/api-schemas/plan";
import { apiDelete, apiError, apiHandlers, apiPost } from "@/lib/api-route";
import { loadPlanState, toDbTime } from "@/lib/plan-state.server";

export const Route = createFileRoute("/api/public/doses")({
  server: {
    handlers: apiHandlers(
      // Logs one product now. Taking it before the allowed time is accepted and marked as a craving.
      apiPost({
        name: "logDose",
        input: LocalClock,
        output: z.object({ id: z.number(), early: z.boolean() }),
        handler: async ({ input, supabase, userId }) => {
          const state = await loadPlanState(supabase, userId, input.localDate, input.utcOffsetMinutes);
          if (!state.today || state.today.status === "finished") throw apiError(409, "No active plan day");
          const now = Date.now();
          const allowedAt = state.today.nextAllowedAt ? Date.parse(state.today.nextAllowedAt) : null;
          const early = allowedAt === null || now < allowedAt - 30_000;
          const { data, error } = await supabase
            .from("dose_logs")
            .insert({
              user_id: userId,
              timestamp: toDbTime(now),
              scheduled: allowedAt === null ? null : toDbTime(allowedAt),
              craving_level: early ? 1 : null,
            })
            .select("id")
            .single();
          if (error) throw error;
          return { id: data.id, early };
        },
      }),
      apiDelete({
        name: "undoDose",
        input: z.object({ id: z.number().int() }),
        output: z.object({ ok: z.boolean() }),
        handler: async ({ input, supabase, userId }) => {
          const { error } = await supabase.from("dose_logs").delete().eq("id", input.id).eq("user_id", userId);
          if (error) throw error;
          return { ok: true };
        },
      }),
    ),
  },
});
