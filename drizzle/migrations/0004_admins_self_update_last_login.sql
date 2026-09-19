DROP POLICY IF EXISTS "Admins can update own row" ON public.admins;
CREATE POLICY "Admins can update own row"
  ON public.admins FOR UPDATE TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

GRANT UPDATE ON public.admins TO authenticated;