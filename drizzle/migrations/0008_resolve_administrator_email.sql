CREATE OR REPLACE FUNCTION public.resolve_administrator_email(p_user_id text)
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT email
  FROM public.administrators
  WHERE user_code IS NOT NULL
    AND status = 'active'
    AND upper(trim(p_user_id)) ~ '^(ADM|STF)[0-9]{3}$'
    AND upper(trim(user_code)) = upper(trim(p_user_id))
  LIMIT 1;
$$;

REVOKE ALL ON FUNCTION public.resolve_administrator_email(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.resolve_administrator_email(text) TO anon, authenticated;