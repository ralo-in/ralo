import { supabase } from "@/integrations/supabase/client";

export const BANNER_BUCKET = "banners";
export const MAX_BANNERS = 5;

export interface Banner {
  id: string;
  image_path: string;
  sort_order: number;
  url: string;
}

export async function fetchBanners(): Promise<Banner[]> {
  const { data } = await supabase
    .from("home_banners")
    .select("id, image_path, sort_order")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true })
    .limit(MAX_BANNERS);
  const rows = data ?? [];
  if (rows.length === 0) return [];
  const { data: signed } = await supabase.storage
    .from(BANNER_BUCKET)
    .createSignedUrls(rows.map((r) => r.image_path), 60 * 60 * 6);
  return rows
    .map((r, i) => ({ ...r, url: signed?.[i]?.signedUrl ?? "" }))
    .filter((b) => b.url);
}
