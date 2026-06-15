import { api } from "@/lib/api";
import type { UUID } from "@/types/api";

export interface ImagingStudy {
  imaging_id: UUID;
  patient_id: UUID;
  modality: "XR" | "CT" | "MRI" | "US" | "OTHER";
  body_part: string;
  ordered_at: string;
  status: "Pending" | "Captured" | "Reported";
  files: Array<{ file_id: UUID; url: string; mime: string }>;
  report?: string;
}

const USE_MOCK = !import.meta.env.VITE_API_BASE_URL;

export async function listImaging(patientId: UUID): Promise<ImagingStudy[]> {
  if (USE_MOCK) return [];
  try {
    return await api.get<ImagingStudy[]>(`/patients/${patientId}/imaging`);
  } catch {
    return [];
  }
}

export async function createImaging(
  patientId: UUID,
  body: {
    modality: ImagingStudy["modality"];
    body_part: string;
    file_ids?: UUID[];
  },
) {
  if (USE_MOCK) {
    return {
      imaging_id: `i_${Math.random().toString(36).slice(2, 8)}`,
      patient_id: patientId,
      modality: body.modality,
      body_part: body.body_part,
      ordered_at: new Date().toISOString(),
      status: "Pending",
      files: [],
    } satisfies ImagingStudy;
  }
  return api.post<ImagingStudy>(`/patients/${patientId}/imaging`, body);
}