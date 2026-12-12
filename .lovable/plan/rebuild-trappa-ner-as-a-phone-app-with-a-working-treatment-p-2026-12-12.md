# Rebuild Trappa ner as a phone app with a working treatment plan

## What the database shows today
- 2 users, 2 treatment plans (both snus, 20 pouches/day, 6% reduction, 07:00 wake-up, 16 awake hours), 92 plan days, and 0 logged doses.
- The days already get longer gaps (51 → 53 → 56 → 60 min), but the times are fixed from 07:00. No doses have ever been logged, so the countdown never reacts to what the user actually does.

## Goal
Onboarding collects the user's habits and how fast they want to cut down. The app then builds one plan where the wait between each product gets longer day by day. After each logged product it counts down to the next allowed one and sends a reminder when that time comes.

## Steps
1. **Phone app setup** — a phone app in this project connected to the existing database and sign-in, so current accounts keep working.
2. **Onboarding** — product type (snus/cigarettes), amount per day, strength, wake-up time, awake hours, and pace (gentle / normal / fast). A summary at the end shows the start gap, the gap in week 2, and the quit date before the user confirms.
3. **One plan formula** — a single shared calculation replaces the two that disagree today. The pace sets the daily reduction (e.g. 3% / 6% / 10%), the gap = awake time ÷ allowed amount, with a floor of 0 per day on the last day. Covered by tests.
4. **Moving through the plan** — the home screen picks today's plan day from the start date instead of always reading day 0, and marks past days as done.
5. **Countdown from the last dose** — "Take one now" logs a dose; the next allowed time is the last dose + today's gap (or wake-up time if nothing is logged yet). Logging early is allowed but marked as a craving. This fixes issue #40.
6. **Reminders** — after each logged dose the app schedules a local phone notification for the next allowed time and cancels the old one. No reminders outside awake hours.
7. **Change plan** — the user can restart onboarding; the old plan is set inactive and a new one created.
8. **Forum** — kept as a tab, including the delete features from earlier.

## Technical details
- Expo (React Native + Expo Router), Supabase JS client, expo-notifications (local scheduling only, no push server).
- Plan logic in a pure module `lib/plan.ts` (generateSchedule, currentDayIndex, nextAllowedAt) with Vitest tests.
- Database: reuse `treatment_plans`, `schedule_days`, `dose_logs`; add an `aggressiveness` column to `treatment_plans`. Check that row-level security on these tables lets each user read and write only their own rows, and add policies if missing.
- Existing plans stay; they are read with the new day logic.

## Optional ideas
- Stats screen (doses vs. target per day, money saved).
- Push reminders from the server so they work after reinstalling.
