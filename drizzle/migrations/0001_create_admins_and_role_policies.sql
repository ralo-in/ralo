-- Admin metadata table. No passwords here: Supabase Auth owns credentials.
CREATE TABLE public.admins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE,            -- references auth.users(id), managed by Supabase Auth
  email TEXT NOT NULL,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('product_admin','callback_admin')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT ON public.admins TO authenticated;
GRANT ALL ON public.admins TO service_role;

ALTER TABLE public.admins ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can read own row"
ON public.admins FOR SELECT TO authenticated
USING (user_id = auth.uid());

-- Security definer helpers (avoid recursive RLS)
CREATE OR REPLACE FUNCTION public.admin_role(_user_id UUID)
RETURNS TEXT LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT role FROM public.admins WHERE user_id = _user_id LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.is_product_admin(_user_id UUID)
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.admins WHERE user_id = _user_id AND role = 'product_admin');
$$;

CREATE OR REPLACE FUNCTION public.is_any_admin(_user_id UUID)
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.admins WHERE user_id = _user_id);
$$;

-- Products: product_admin full management
CREATE POLICY "Product admins can insert products"
ON public.products FOR INSERT TO authenticated
WITH CHECK (public.is_product_admin(auth.uid()));

CREATE POLICY "Product admins can update products"
ON public.products FOR UPDATE TO authenticated
USING (public.is_product_admin(auth.uid()))
WITH CHECK (public.is_product_admin(auth.uid()));

CREATE POLICY "Product admins can delete products"
ON public.products FOR DELETE TO authenticated
USING (public.is_product_admin(auth.uid()));

CREATE POLICY "Product admins can read all products"
ON public.products FOR SELECT TO authenticated
USING (public.is_product_admin(auth.uid()));

-- Contacts: both admin roles can read/update
CREATE POLICY "Admins can read contacts"
ON public.contacts FOR SELECT TO authenticated
USING (public.is_any_admin(auth.uid()));

CREATE POLICY "Admins can update contacts"
ON public.contacts FOR UPDATE TO authenticated
USING (public.is_any_admin(auth.uid()))
WITH CHECK (public.is_any_admin(auth.uid()));
