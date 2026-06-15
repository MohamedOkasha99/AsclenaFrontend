/**
 * Notifications module.
 *
 *   GET    /notifications?unread=true&limit=20
 *   POST   /notifications/:id/ack
 *   POST   /notifications/ack-all
 */
import { api } from "@/lib/api";
import type { AppNotification, Paginated } from "@/types/api";

const USE_MOCK = !import.meta.env.VITE_API_BASE_URL;

export async function listNotifications(
  params: { unread?: boolean; limit?: number } = {},
): Promise<Paginated<AppNotification>> {
  const empty: Paginated<AppNotification> = {
    items: [],
    page: 1,
    page_size: params.limit ?? 20,
    total: 0,
  };
  if (USE_MOCK) return empty;
  try {
    return await api.get<Paginated<AppNotification>>("/notifications", { query: { ...params } });
  } catch {
    return empty;
  }
}

export async function ackNotification(id: string) {
  if (USE_MOCK) return { ok: true };
  return api.post<{ ok: true }>(`/notifications/${id}/ack`);
}

export async function ackAllNotifications() {
  if (USE_MOCK) return { ok: true };
  return api.post<{ ok: true }>(`/notifications/ack-all`);
}