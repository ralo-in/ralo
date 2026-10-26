import { describe, expect, it } from "vitest";
import { routeRobots, sitePageUrl } from "./seo";

describe("search domain and indexing", () => {
  it("identifies the requested shop domain as each public page's own URL", () => {
    expect(sitePageUrl("/")).toBe("https://shop.raloagrogenetics.com/");
    expect(sitePageUrl("/products/real-product-id")).toBe("https://shop.raloagrogenetics.com/products/real-product-id");
  });
  it("excludes admin pages without excluding public product pages", () => {
    expect(routeRobots("/admin")).toBe("noindex, nofollow");
    expect(routeRobots("/admin/login")).toBe("noindex, nofollow");
    expect(routeRobots("/admin/products")).toBe("noindex, nofollow");
    expect(routeRobots("/products")).toBe("index, follow");
  });
});