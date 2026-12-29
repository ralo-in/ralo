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
  const { data, error } = await supabase.functions.invoke<{ banners: Banner[] }>("public-banners");
  if (error || !data?.banners) return [];
  return data.banners;
}
