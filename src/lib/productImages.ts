import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export const PRODUCT_BUCKET = "product_images";

const cache = new Map<string, string>();

/** Resolves a stored value (either a full URL or a storage object path) to a displayable URL. */
export async function resolveProductImage(value?: string | null): Promise<string | null> {
  if (!value) return null;
  if (/^https?:\/\//i.test(value)) return value;
  if (cache.has(value)) return cache.get(value)!;
  const { data, error } = await supabase.storage.from(PRODUCT_BUCKET).createSignedUrl(value, 60 * 60);
  if (error || !data?.signedUrl) return null;
  cache.set(value, data.signedUrl);
  return data.signedUrl;
}

/** Hook version for components that render a single image. */
export function useProductImage(value?: string | null) {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    resolveProductImage(value).then((resolved) => {
      if (active) setUrl(resolved);
    });
    return () => {
      active = false;
    };
  }, [value]);

  return url;
}

/** specifications is stored as JSON; normalise it to a list of strings. */
export function toSpecList(specifications: unknown): string[] {
  if (Array.isArray(specifications)) {
    return specifications.map((s) => String(s)).filter((s) => s.trim().length > 0);
  }
  if (specifications && typeof specifications === "object") {
    return Object.entries(specifications as Record<string, unknown>).map(
      ([key, value]) => `${key}: ${String(value)}`,
    );
  }
  return [];
}
