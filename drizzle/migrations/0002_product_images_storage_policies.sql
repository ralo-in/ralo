-- Anyone may read product images (private bucket -> signed URLs work for anon too)
CREATE POLICY "Public can read product images"
ON storage.objects FOR SELECT TO anon, authenticated
USING (bucket_id = 'product_images');

CREATE POLICY "Product admins can upload product images"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'product_images' AND public.is_product_admin(auth.uid()));

CREATE POLICY "Product admins can update product images"
ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'product_images' AND public.is_product_admin(auth.uid()))
WITH CHECK (bucket_id = 'product_images' AND public.is_product_admin(auth.uid()));

CREATE POLICY "Product admins can delete product images"
ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'product_images' AND public.is_product_admin(auth.uid()));
