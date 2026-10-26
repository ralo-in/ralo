CREATE TABLE public.administrators (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE,
  email text NOT NULL,
  full_name text NOT NULL,
  role text NOT NULL CHECK (role IN ('product_administrator','callback_administrator')),
  user_code text,
  status text NOT NULL DEFAULT 'active',
  last_login timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, UPDATE ON public.administrators TO authenticated;
GRANT ALL ON public.administrators TO service_role;
ALTER TABLE public.administrators ENABLE ROW LEVEL SECURITY;

INSERT INTO public.administrators (id, user_id, email, full_name, role, user_code, status, last_login, created_at, updated_at)
SELECT id, user_id, email, full_name,
  CASE role WHEN 'product_admin' THEN 'product_administrator' ELSE 'callback_administrator' END,
  user_code, status, last_login, created_at, updated_at
FROM public.admins;

CREATE TRIGGER administrators_set_updated_at BEFORE UPDATE ON public.administrators
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE OR REPLACE FUNCTION public.is_any_administrator(_user_id uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.administrators WHERE user_id = _user_id AND status = 'active');
$$;
CREATE OR REPLACE FUNCTION public.is_product_administrator(_user_id uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.administrators WHERE user_id = _user_id AND role = 'product_administrator' AND status = 'active');
$$;
CREATE OR REPLACE FUNCTION public.administrator_role(_user_id uuid) RETURNS text
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT role FROM public.administrators WHERE user_id = _user_id LIMIT 1;
$$;

CREATE POLICY "Administrators can read own row" ON public.administrators FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Product administrators can read all administrators" ON public.administrators FOR SELECT TO authenticated USING (public.is_product_administrator(auth.uid()));
CREATE POLICY "Administrators can update own row" ON public.administrators FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid() AND role = public.administrator_role(auth.uid()));

CREATE POLICY "Product administrators can read all products" ON public.products FOR SELECT TO authenticated USING (public.is_product_administrator(auth.uid()));
CREATE POLICY "Product administrators can insert products" ON public.products FOR INSERT TO authenticated WITH CHECK (public.is_product_administrator(auth.uid()));
CREATE POLICY "Product administrators can update products" ON public.products FOR UPDATE TO authenticated USING (public.is_product_administrator(auth.uid())) WITH CHECK (public.is_product_administrator(auth.uid()));
CREATE POLICY "Product administrators can delete products" ON public.products FOR DELETE TO authenticated USING (public.is_product_administrator(auth.uid()));
CREATE POLICY "Administrators can read contacts" ON public.contacts FOR SELECT TO authenticated USING (public.is_any_administrator(auth.uid()));
CREATE POLICY "Administrators can update contacts" ON public.contacts FOR UPDATE TO authenticated USING (public.is_any_administrator(auth.uid())) WITH CHECK (public.is_any_administrator(auth.uid()));

COMMENT ON TABLE public.admins IS 'DEPRECATED: replaced by public.administrators';