# Project Architecture

- Keep WhatsApp destinations and displayed numbers sourced from `src/lib/contact.ts` so all enquiry links remain consistent.

- Keep public catalogue priority rules in `src/lib/productSort.ts` so Home and Products always use identical ordering.
- Use `src/lib/seo.ts` for public page URLs and private-route indexing rules so metadata remains consistent.
- Keep the existing static sitemap mechanism; refresh active product entries when updating SEO, and omit lastmod unless a page-specific content timestamp is verified.
- Do not add invented prices, offers, aggregate ratings or customer reviews to structured data; use existing verified product and business information only.
- Check the authenticated session and refresh it when near expiry before team-management function calls; use `src/lib/functionError.ts` to display server errors instead of generic non-2xx messages.
- Delegate team password complexity and minimum length enforcement to the account service; the shared function password validator only checks input presence and type to avoid conflicting rules.- Portal access lives in `public.administrators` (roles `product_administrator`/`callback_administrator`) and the `administrator-users` function under `/administrator/*` routes; the old `admins` table and `admin-users` function are deprecated and unused.
