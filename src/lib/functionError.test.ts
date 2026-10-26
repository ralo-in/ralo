import { describe, expect, it } from "vitest";
import { functionErrorMessage } from "./functionError";

describe("Cloud function errors", () => {
  it("extracts the actual validation failure from a non-2xx response", async () => {
    const error = Object.assign(new Error("Edge Function returned a non-2xx status code"), {
      context: new Response(JSON.stringify({ error: "Password does not meet the requirements." }), { status: 400 }),
    });
    expect(await functionErrorMessage(error)).toBe("Password does not meet the requirements.");
  });
  it("explains expired sign-ins", async () => {
    const error = { context: new Response(JSON.stringify({ message: "Invalid JWT" }), { status: 401 }) };
    expect(await functionErrorMessage(error)).toBe("Your sign-in has expired. Please sign in again, then save your changes.");
  });
  it("preserves errors returned in the function data", async () => {
    expect(await functionErrorMessage(new Error("generic"), { error: "Team member not found." })).toBe("Team member not found.");
  });
});