import { describe, expect, it } from "vitest";
import { routeRobots, sitePageUrl } from "./seo";

describe("search domain and indexing", () => {
  it("identifies the main domain as each public page's own URL", () => {
    expect(sitePageUrl("/")).toBe("https://raloagrogenetics.com/");
    expect(sitePageUrl("/products/real-product-id")).toBe("https://raloagrogenetics.com/products/real-product-id");
  });
  it("excludes administrator pages without excluding public product pages", () => {
    expect(routeRobots("/administrator")).toBe("noindex, nofollow");
    expect(routeRobots("/administrator/signin")).toBe("noindex, nofollow");
    expect(routeRobots("/administrator/products")).toBe("noindex, nofollow");
    expect(routeRobots("/products")).toBe("index, follow");
  });
});