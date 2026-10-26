// Complexity and minimum length are enforced by the account service, not duplicated here.
export function hasPassword(value: unknown): value is string {
  return typeof value === "string" && value.length > 0;
}