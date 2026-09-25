import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export const PRODUCT_BUCKET = "product_images";

const SIGNED_URL_TTL_SECONDS = 60 * 60;
const CACHE_TTL_MS = 50 * 60 * 1000;

type CachedImage = {
  url: string;
  expiresAt: number;
};

const cache = new Map<string, CachedImage>();

export function clearProductImageCache(value?: string | null) {
  if (value) cache.delete(value);
}

/** Resolves a stored value (either a full URL or a storage object path) to a displayable URL. */
export async function resolveProductImage(value?: string | null): Promise<string | null> {
  if (!value) return null;
  if (/^https?:\/\//i.test(value)) return value;
  const cached = cache.get(value);
  if (cached && cached.expiresAt > Date.now()) return cached.url;
  if (cached) cache.delete(value);

  const { data, error } = await supabase.storage.from(PRODUCT_BUCKET).createSignedUrl(value, SIGNED_URL_TTL_SECONDS);
  if (error || !data?.signedUrl) return null;
  cache.set(value, { url: data.signedUrl, expiresAt: Date.now() + CACHE_TTL_MS });
  return data.signedUrl;
}

/** Hook version for components that render a single image. */
export function useProductImage(value?: string | null, refreshKey = 0) {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setUrl(null);
    resolveProductImage(value).then((resolved) => {
      if (active) setUrl(resolved);
    });
    return () => {
      active = false;
    };
  }, [value, refreshKey]);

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
