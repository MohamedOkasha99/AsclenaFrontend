/**
 * Single chokepoint for surfacing API errors via toast. Every mutation
 * `onError` should call `notifyApiError(err)` so users get a consistent
 * message and we get one place to wire Sentry/observability later.
 */
import { toast } from "sonner";
import { AsclenaApiError } from "@/lib/api";

export function notifyApiError(err: unknown, fallback = "Something went wrong.") {
  let message = fallback;
  let description: string | undefined;

  if (err instanceof AsclenaApiError) {
    message = err.message || fallback;
    description = err.requestId ? `Request ${err.requestId}` : undefined;
    if (err.status === 429) message = "You're going a bit fast. Try again shortly.";
    if (err.status === 403) message = "You don't have access to do that.";
    if (err.status === 404) message = "We couldn't find that record.";
    if (err.status >= 500) message = "Our server hiccuped. Please retry.";
  } else if (err instanceof Error) {
    message = err.message || fallback;
  }

  toast.error(message, description ? { description } : undefined);
}

export function notifySuccess(message: string, description?: string) {
  toast.success(message, description ? { description } : undefined);
}