import { createClient } from "https://esm.sh/@supabase/supabase-js@2.58.0";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed." }, 405);

  const projectUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!projectUrl || !serviceRoleKey) return json({ error: "Could not load banners." }, 500);

  const privilegedClient = createClient(projectUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: rows, error: rowsError } = await privilegedClient
    .from("home_banners")
    .select("id, image_path, sort_order")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true })
    .limit(5);

  if (rowsError) return json({ error: "Could not load banners." }, 500);
  if (!rows?.length) return json({ banners: [] });

  const { data: signedUrls, error: signingError } = await privilegedClient.storage
    .from("banners")
    .createSignedUrls(rows.map((row) => row.image_path), 60 * 60 * 6);

  if (signingError || !signedUrls) return json({ error: "Could not load banners." }, 500);

  const banners = rows
    .map((row, index) => ({ ...row, url: signedUrls[index]?.signedUrl ?? "" }))
    .filter((banner) => banner.url);

  return json({ banners });
});