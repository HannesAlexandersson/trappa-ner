<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## Architecture
- The product is the Expo phone app in `expo/`; the web app only hosts its API. Why: the user chose a phone app.
- The phone reads and writes data only through operations in `src/routes/api/public/` via the generated `expo/lib/api.gen.ts`; never `supabase.from()` in phone code. Why: installed builds depend on that contract.
- All treatment-plan maths lives in `src/lib/plan.ts` (pure, tested in `src/test/plan.test.ts`); the phone has no plan formula and shows what the server returns. Why: two diverging formulas caused the original bugs.
- The phone sends its local date and UTC offset with plan and dose calls; the server never guesses the user's day. Why: plan days and wake-up times are local.
- `dose_logs.timestamp` has no time zone: write and read it as UTC (`toDbTime` in `src/lib/plan-state.server.ts`).
- `treatment_plans.user_id` is unique: starting over replaces the plan row and its `schedule_days`.
- Backend is the user's own Supabase project; schema changes go through migrations, forum deletes through the `soft_delete_forum_*` functions.
- Every text the phone shows comes from the dictionaries in `expo/locales/` through `useI18n().t` (or `t` from `expo/lib/i18n.ts` outside components); never hardcode user-facing text. Why: a new language must be one new JSON file plus one line in `expo/locales/index.ts`.
- Dictionary keys are flat; counted texts end in `_one`/`_other`, and texts that name the product have a `.snus` and a `.cigarettes` key instead of interpolating a noun. Why: grammar differs per language. `bun test` in `expo/` checks every dictionary against `en.json`.
- Forum posts, names and category names are shown as stored, never translated.
