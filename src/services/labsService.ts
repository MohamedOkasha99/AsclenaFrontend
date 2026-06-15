import { api } from "@/lib/api";
import type { UUID } from "@/types/api";

export interface LabOrder {
  lab_order_id: UUID;
  patient_id: UUID;
  name: string;
  ordered_by: string;
  ordered_at: string;
  status: "Pending" | "InProgress" | "Completed" | "Cancelled";
  result?: { value: string; unit?: string; reference_range?: string; notes?: string };
  result_file_id?: UUID;
}

const USE_MOCK = !import.meta.env.VITE_API_BASE_URL;

export async function listLabs(patientId: UUID): Promise<LabOrder[]> {
  if (USE_MOCK) return [];
  try {
    return await api.get<LabOrder[]>(`/patients/${patientId}/labs`);
  } catch {
    // Backend hasn't implemented labs yet — graceful empty.
    return [];
  }
}

export async function createLab(patientId: UUID, body: { name: string }) {
  if (USE_MOCK) {
    return {
      lab_order_id: `l_${Math.random().toString(36).slice(2, 8)}`,
      patient_id: patientId,
      name: body.name,
      ordered_by: "self",
      ordered_at: new Date().toISOString(),
      status: "Pending",
    } satisfies LabOrder;
  }
  return api.post<LabOrder>(`/patients/${patientId}/labs`, body);
}

export async function submitLabResult(
  labId: UUID,
  body: { value: string; unit?: string; reference_range?: string; result_file_id?: UUID },
) {
  if (USE_MOCK) return { ok: true };
  return api.post<{ ok: true }>(`/labs/${labId}/result`, body);
}