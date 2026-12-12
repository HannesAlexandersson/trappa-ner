import { createFileRoute } from "@tanstack/react-router";

import { LocalClock, PlanInput, PlanPreview } from "@/lib/api-schemas/plan";
import { apiHandlers, apiPost } from "@/lib/api-route";
import { addDays, generateSchedule, PACES } from "@/lib/plan";

export const Route = createFileRoute("/api/public/plan/preview")({
  server: {
    handlers: apiHandlers(
      // What a plan would look like, shown before the user confirms. Saves nothing.
      apiPost({
        name: "previewPlan",
        input: PlanInput.extend({ localDate: LocalClock.shape.localDate }),
        output: PlanPreview,
        handler: ({ input }) => {
          const days = generateSchedule({
            startUnits: input.unitsPerDay,
            rate: PACES[input.pace],
            awakeHours: input.awakeHours,
          });
          const weekTwo = days[7];
          return {
            totalDays: days.length,
            endDate: addDays(input.localDate, days.at(-1)?.dayIndex ?? 0),
            startGapMinutes: days[0]?.intervalMinutes ?? 0,
            weekTwoGapMinutes: weekTwo?.intervalMinutes ?? null,
            weekTwoUnits: weekTwo && weekTwo.target > 0 ? weekTwo.target : null,
          };
        },
      }),
    ),
  },
});
