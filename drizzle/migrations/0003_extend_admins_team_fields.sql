ALTER TABLE public.admins
  ADD COLUMN IF NOT EXISTS user_code TEXT,
  ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'active',
  ADD COLUMN IF NOT EXISTS last_login TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT now();

CREATE UNIQUE INDEX IF NOT EXISTS admins_user_code_key ON public.admins (user_code) WHERE user_code IS NOT NULL;

DROP TRIGGER IF EXISTS admins_set_updated_at ON public.admins;
CREATE TRIGGER admins_set_updated_at
  BEFORE UPDATE ON public.admins
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP POLICY IF EXISTS "Product admins can read all admins" ON public.admins;
CREATE POLICY "Product admins can read all admins"
  ON public.admins FOR SELECT TO authenticated
  USING (public.is_product_admin(auth.uid()));

GRANT SELECT ON public.admins TO authenticated;
GRANT ALL ON public.admins TO service_role;