DROP POLICY IF EXISTS "Anyone can submit an inquiry" ON public.contacts;

CREATE POLICY "Public can submit validated inquiries"
ON public.contacts
FOR INSERT
TO anon, authenticated
WITH CHECK (
  char_length(btrim(name)) BETWEEN 2 AND 100
  AND phone_number IS NOT NULL
  AND char_length(phone_number) BETWEEN 7 AND 20
  AND phone_number ~ '^[0-9+() -]+$'
  AND (email IS NULL OR (char_length(email) <= 254 AND email ~* '^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$'))
  AND (location IS NULL OR char_length(location) <= 200)
  AND inquiry_type IN ('general', 'product', 'subsidy', 'service', 'dealer')
  AND char_length(btrim(message)) BETWEEN 1 AND 2000
  AND is_answered = false
  AND answered_at IS NULL
  AND status = 'new'
  AND assigned_to IS NULL
  AND source = 'website'
  AND internal_notes IS NULL
);

DROP POLICY IF EXISTS "Public can read product images" ON storage.objects;

CREATE POLICY "Read images for active products or product admins"
ON storage.objects
FOR SELECT
TO anon, authenticated
USING (
  bucket_id = 'product_images'
  AND (
    public.is_product_admin(auth.uid())
    OR EXISTS (
      SELECT 1
      FROM public.products AS product
      WHERE product.is_active = true
        AND storage.objects.name = ANY(product.product_images)
    )
  )
);