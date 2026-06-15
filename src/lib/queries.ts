/**
 * Shared TanStack Query option factories. Co-locating queryKey + queryFn
 * here means every route/component fetching the same resource hits the
 * same cache entry, and a single edit migrates them off the placeholder
 * layer when the backend lands.
 */
import { queryOptions } from "@tanstack/react-query";
import { getDashboardSummary } from "@/services/dashboardService";
import { getDoctorProfile } from "@/services/doctorService";
import { getPatientDetails } from "@/services/placeholderData";
import { listThreads } from "@/services/aiService";
import { listMedications } from "@/services/medicationsService";
import { listLabs } from "@/services/labsService";
import { listImaging } from "@/services/imagingService";
import { listNotifications } from "@/services/notificationsService";
import { queryKeys } from "@/lib/queryKeys";

export const doctorProfileQuery = queryOptions({
  queryKey: queryKeys.doctor.profile,
  queryFn: () => getDoctorProfile(),
});

export const dashboardSummaryQuery = queryOptions({
  queryKey: queryKeys.dashboard.summary,
  queryFn: () => getDashboardSummary(),
});

export const patientDetailQuery = (patientId: string) =>
  queryOptions({
    queryKey: queryKeys.patients.detail(patientId),
    queryFn: () => getPatientDetails(patientId),
    enabled: !!patientId,
  });

export const aiChatHistoryQuery = (patientId: string) =>
  queryOptions({
    queryKey: queryKeys.ai.history(patientId),
    queryFn: async () => {
      const threads = await listThreads(
        patientId === "__general__" ? undefined : patientId,
      );
      // Adapt to the ChatHistoryItem shape the existing list component expects.
      return threads.map((t) => ({
        id: t.thread_id,
        title: t.title,
        updatedAt: t.updated_at,
      }));
    },
  });

export const patientMedicationsQuery = (patientId: string) =>
  queryOptions({
    queryKey: queryKeys.patients.medications(patientId),
    queryFn: () => listMedications(patientId),
    enabled: !!patientId,
  });

export const patientLabsQuery = (patientId: string) =>
  queryOptions({
    queryKey: queryKeys.patients.labs(patientId),
    queryFn: () => listLabs(patientId),
    enabled: !!patientId,
  });

export const patientImagingQuery = (patientId: string) =>
  queryOptions({
    queryKey: queryKeys.patients.imaging(patientId),
    queryFn: () => listImaging(patientId),
    enabled: !!patientId,
  });

export const notificationsQuery = (params: { unread?: boolean; limit?: number } = {}) =>
  queryOptions({
    queryKey: ["notifications", params],
    queryFn: () => listNotifications(params),
  });