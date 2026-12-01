REVOKE INSERT, UPDATE ON public.quiz_scores FROM authenticated, anon;
DROP POLICY IF EXISTS quiz_owner ON public.quiz_scores;
CREATE POLICY quiz_owner_read ON public.quiz_scores FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY quiz_owner_delete ON public.quiz_scores FOR DELETE TO authenticated USING (auth.uid() = user_id);