GRANT SELECT, INSERT, DELETE ON public.dose_logs TO authenticated;
CREATE POLICY "Users can delete their own dose logs" ON public.dose_logs
  FOR DELETE TO authenticated USING ((select auth.uid()) = user_id);

DROP POLICY "Users can view their own schedule days" ON public.schedule_days;
DROP POLICY "Users can insert their own schedule days" ON public.schedule_days;
DROP POLICY "Users can update their own schedule days" ON public.schedule_days;
DROP POLICY "Users can delete their own schedule days" ON public.schedule_days;
CREATE POLICY "Users can view their own schedule days" ON public.schedule_days
  FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.treatment_plans p WHERE p.id = schedule_days.plan_id AND p.user_id = (select auth.uid())));
CREATE POLICY "Users can insert their own schedule days" ON public.schedule_days
  FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.treatment_plans p WHERE p.id = schedule_days.plan_id AND p.user_id = (select auth.uid())));
CREATE POLICY "Users can update their own schedule days" ON public.schedule_days
  FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.treatment_plans p WHERE p.id = schedule_days.plan_id AND p.user_id = (select auth.uid())))
  WITH CHECK (EXISTS (SELECT 1 FROM public.treatment_plans p WHERE p.id = schedule_days.plan_id AND p.user_id = (select auth.uid())));
CREATE POLICY "Users can delete their own schedule days" ON public.schedule_days
  FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.treatment_plans p WHERE p.id = schedule_days.plan_id AND p.user_id = (select auth.uid())));