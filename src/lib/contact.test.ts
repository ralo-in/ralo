import { describe, expect, it } from "vitest";
import { regionalContacts, whatsappHref } from "./contact";

describe("WhatsApp contact", () => {
  it("directs enquiries to 9700684429 with the India country code", () => {
    expect(whatsappHref()).toBe("https://wa.me/919700684429");
    expect(whatsappHref("Product enquiry")).toBe("https://wa.me/919700684429?text=Product%20enquiry");
  });

  it("keeps the regional call numbers unchanged", () => {
    expect(regionalContacts.map(({ phone }) => phone)).toEqual([
      "9701524429", "7207284429", "7207154429",
    ]);
  });
});