ALTER TABLE public.treatment_plans ADD COLUMN IF NOT EXISTS aggressiveness text;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.schedule_days TO authenticated;
GRANT ALL ON public.schedule_days TO service_role;
ALTER TABLE public.schedule_days ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own schedule days" ON public.schedule_days
  FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.treatment_plans p WHERE p.id = schedule_days.plan_id AND p.user_id = auth.uid()));
CREATE POLICY "Users can insert their own schedule days" ON public.schedule_days
  FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.treatment_plans p WHERE p.id = schedule_days.plan_id AND p.user_id = auth.uid()));
CREATE POLICY "Users can update their own schedule days" ON public.schedule_days
  FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.treatment_plans p WHERE p.id = schedule_days.plan_id AND p.user_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM public.treatment_plans p WHERE p.id = schedule_days.plan_id AND p.user_id = auth.uid()));
CREATE POLICY "Users can delete their own schedule days" ON public.schedule_days
  FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.treatment_plans p WHERE p.id = schedule_days.plan_id AND p.user_id = auth.uid()));