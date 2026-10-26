/** Read the Cloud response rather than displaying the SDK's generic non-2xx message. */
export async function functionErrorMessage(error: unknown, data?: unknown): Promise<string> {
  const fallback = error instanceof Error ? error.message : "Could not save changes. Please try again.";
  const messageFrom = (value: unknown): string | undefined => {
    if (!value || typeof value !== "object") return undefined;
    const body = value as Record<string, unknown>;
    for (const key of ["error", "message"]) {
      if (typeof body[key] === "string" && body[key].trim()) return body[key];
    }
    return undefined;
  };
  const direct = messageFrom(data);
  if (direct) return direct;
  if (error && typeof error === "object" && "context" in error && error.context instanceof Response) {
    const response = error.context;
    if (response.status === 401) return "Your sign-in has expired. Please sign in again, then save your changes.";
    try {
      const message = messageFrom(await response.clone().json());
      if (message) return message;
    } catch {
      // A gateway may return a non-JSON response.
    }
    if (response.status === 403) return "Only an active Administrator can manage team members.";
  }
  return fallback;
}