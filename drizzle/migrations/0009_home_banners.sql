CREATE TABLE public.home_banners (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  image_path text NOT NULL,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.home_banners TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.home_banners TO authenticated;
GRANT ALL ON public.home_banners TO service_role;
ALTER TABLE public.home_banners ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Banners are public" ON public.home_banners FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Product administrators insert banners" ON public.home_banners FOR INSERT TO authenticated WITH CHECK (public.is_product_administrator(auth.uid()));
CREATE POLICY "Product administrators update banners" ON public.home_banners FOR UPDATE TO authenticated USING (public.is_product_administrator(auth.uid())) WITH CHECK (public.is_product_administrator(auth.uid()));
CREATE POLICY "Product administrators delete banners" ON public.home_banners FOR DELETE TO authenticated USING (public.is_product_administrator(auth.uid()));

CREATE POLICY "Listed banner files are viewable" ON storage.objects FOR SELECT TO anon, authenticated USING (bucket_id = 'banners' AND EXISTS (SELECT 1 FROM public.home_banners b WHERE b.image_path = storage.objects.name));
CREATE POLICY "Product administrators view banner files" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'banners' AND public.is_product_administrator(auth.uid()));
CREATE POLICY "Product administrators upload banners" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'banners' AND public.is_product_administrator(auth.uid()));
CREATE POLICY "Product administrators delete banner files" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'banners' AND public.is_product_administrator(auth.uid()));