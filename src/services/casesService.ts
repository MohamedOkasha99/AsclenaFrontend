/**
 * Cases — maps to the backend's /cases/:id endpoints.
 *
 *   GET  /cases/:id           → fetch case
 *   PUT  /cases/:id           → update case
 *   PUT  /cases/:id/sign      → sign + close case
 *
 * Patient-scoped list/create live on patientsService (`/patients/:id/cases`).
 */
import { api } from "@/lib/api";
import type { UUID } from "@/types/api";

export interface CaseRecord {
  case_id: UUID;
  patient_id?: UUID;
  title?: string;
  primaryDiagnosis?: string;
  createdBy?: UUID;
  riskScore?: number;
  riskLevel?: "High" | "Moderate" | "Low";
  status?: string;
  signedBy?: UUID;
  signedAt?: string;
  [k: string]: unknown;
}

function normalise(raw: Record<string, unknown> | null | undefined): CaseRecord {
  const r = (raw ?? {}) as Record<string, unknown>;
  return {
    ...r,
    case_id: (r.case_id as string) ?? (r._id as string) ?? (r.id as string) ?? "",
    patient_id: (r.patient_id as string) ?? (r.patientId as string),
  };
}

export async function getCase(caseId: UUID): Promise<CaseRecord | null> {
  try {
    const raw = await api.get<Record<string, unknown>>(`/cases/${caseId}`);
    return normalise(raw);
  } catch {
    return null;
  }
}

export async function updateCase(
  caseId: UUID,
  patch: Partial<Pick<CaseRecord, "primaryDiagnosis" | "title" | "riskScore" | "riskLevel">> &
    Record<string, unknown>,
): Promise<CaseRecord> {
  const raw = await api.put<Record<string, unknown>>(`/cases/${caseId}`, patch);
  return normalise(raw);
}

export async function signCase(caseId: UUID, doctorId: UUID): Promise<CaseRecord> {
  const raw = await api.put<Record<string, unknown>>(`/cases/${caseId}/sign`, {
    doctorId,
  });
  return normalise(raw);
}