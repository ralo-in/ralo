export const SITE_URL = "https://shop.raloagrogenetics.com";

export function sitePageUrl(path: string) {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

export function routeRobots(path: string) {
  return path === "/administrator" || path.startsWith("/administrator/")
    ? "noindex, nofollow"
    : "index, follow";
}