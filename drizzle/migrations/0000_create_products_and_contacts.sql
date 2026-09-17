-- ============================================================
-- Shared: updated_at trigger function
-- ============================================================
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- ============================================================
-- Roles (roles must never live on a profile/user table)
-- ============================================================
DO $$ BEGIN
  CREATE TYPE public.app_role AS ENUM ('admin', 'staff', 'user');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE TABLE IF NOT EXISTS public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  role public.app_role NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);

GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own roles"
ON public.user_roles FOR SELECT TO authenticated
USING (user_id = auth.uid());

-- SECURITY DEFINER avoids recursive RLS evaluation inside policies
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  );
$$;

-- ============================================================
-- products
-- ============================================================
CREATE TABLE public.products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_name text NOT NULL,
  product_disc text NOT NULL,                              -- description
  product_images text[] NOT NULL DEFAULT '{}',             -- ordered list of image URLs
  specifications jsonb NOT NULL DEFAULT '{}'::jsonb,       -- flexible spec key/value pairs
  -- extra columns below are commonly needed by catalogue UIs
  sku text UNIQUE,                                         -- stable external identifier for ERP/inventory
  category text,                                           -- powers category filters
  price numeric(12,2) CHECK (price IS NULL OR price >= 0), -- nullable: "price on request" items
  currency text NOT NULL DEFAULT 'INR',
  subsidy_eligible boolean NOT NULL DEFAULT false,         -- domain-specific catalogue filter
  slug text UNIQUE,                                        -- SEO-friendly product URLs
  sort_order integer NOT NULL DEFAULT 0,                   -- manual ordering on listing pages
  is_active boolean NOT NULL DEFAULT true,                 -- soft hide instead of delete
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT products_name_not_blank CHECK (length(btrim(product_name)) > 0)
);

CREATE INDEX products_active_category_idx ON public.products (is_active, category);
CREATE INDEX products_specifications_gin ON public.products USING gin (specifications);

CREATE TRIGGER products_set_updated_at
BEFORE UPDATE ON public.products
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

GRANT SELECT ON public.products TO anon;                   -- public catalogue reads
GRANT SELECT ON public.products TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.products TO authenticated; -- narrowed by RLS to admins
GRANT ALL ON public.products TO service_role;

ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Active products are publicly readable"
ON public.products FOR SELECT TO anon, authenticated
USING (is_active OR public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can insert products"
ON public.products FOR INSERT TO authenticated
WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update products"
ON public.products FOR UPDATE TO authenticated
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete products"
ON public.products FOR DELETE TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- ============================================================
-- contacts
-- ============================================================
CREATE TABLE public.contacts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  phone_number text,
  email text,
  location text,
  inquiry_type text NOT NULL DEFAULT 'general'
    CHECK (inquiry_type IN ('general','product','subsidy','service','dealer','sales','support')),
  message text NOT NULL,
  -- answered: boolean flag. false = 'not_responded', true = 'responded'
  is_answered boolean NOT NULL DEFAULT false,
  answered_at timestamptz,                                  -- when staff marked it responded
  status text NOT NULL DEFAULT 'new'                        -- finer workflow state than is_answered
    CHECK (status IN ('new','in_progress','responded','closed','spam')),
  assigned_to uuid,                                         -- staff user id handling the inquiry
  source text NOT NULL DEFAULT 'website',                   -- website / whatsapp / phone / expo
  internal_notes text,                                      -- staff-only notes, never exposed to anon
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT contacts_contactable CHECK (phone_number IS NOT NULL OR email IS NOT NULL),
  CONSTRAINT contacts_name_not_blank CHECK (length(btrim(name)) > 0),
  CONSTRAINT contacts_message_not_blank CHECK (length(btrim(message)) > 0)
);

CREATE INDEX contacts_status_created_idx ON public.contacts (status, created_at DESC);

CREATE TRIGGER contacts_set_updated_at
BEFORE UPDATE ON public.contacts
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- keep answered_at in sync with the is_answered flag
CREATE OR REPLACE FUNCTION public.sync_contact_answered()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.is_answered AND (TG_OP = 'INSERT' OR NOT OLD.is_answered) THEN
    NEW.answered_at = COALESCE(NEW.answered_at, now());
  ELSIF NOT NEW.is_answered THEN
    NEW.answered_at = NULL;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER contacts_sync_answered
BEFORE INSERT OR UPDATE ON public.contacts
FOR EACH ROW EXECUTE FUNCTION public.sync_contact_answered();

GRANT INSERT ON public.contacts TO anon;                    -- public contact form submissions
GRANT INSERT, SELECT, UPDATE ON public.contacts TO authenticated;
GRANT ALL ON public.contacts TO service_role;

ALTER TABLE public.contacts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can submit an inquiry"
ON public.contacts FOR INSERT TO anon, authenticated
WITH CHECK (true);

CREATE POLICY "Staff can read inquiries"
ON public.contacts FOR SELECT TO authenticated
USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'staff'));

CREATE POLICY "Staff can update inquiries"
ON public.contacts FOR UPDATE TO authenticated
USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'staff'))
WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'staff'));

CREATE POLICY "Admins can delete inquiries"
ON public.contacts FOR DELETE TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- ============================================================
-- Realtime
-- ============================================================
ALTER TABLE public.products REPLICA IDENTITY FULL;
ALTER TABLE public.contacts REPLICA IDENTITY FULL;
ALTER PUBLICATION supabase_realtime ADD TABLE public.products;
ALTER PUBLICATION supabase_realtime ADD TABLE public.contacts;

-- Broadcast-based changes on the 'products' topic (private channel)
CREATE OR REPLACE FUNCTION public.products_broadcast_changes()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM realtime.broadcast_changes(
    'products',                                   -- topic
    TG_OP,                                        -- event
    TG_OP,                                        -- operation
    TG_TABLE_NAME,
    TG_TABLE_SCHEMA,
    NEW,
    OLD
  );
  RETURN NULL;
END;
$$;

CREATE TRIGGER products_broadcast
AFTER INSERT OR UPDATE OR DELETE ON public.products
FOR EACH ROW EXECUTE FUNCTION public.products_broadcast_changes();
