/**
 * Patient medications CRUD.
 */
import { api } from "@/lib/api";
import type { UUID } from "@/types/api";

export interface Medication {
  prescription_id: UUID;
  name: string;
  dose: string;
  frequency: string;
  start_date: string;
  prescribed_by: string;
  status: "Active" | "Discontinued";
}

export type MedicationDraft = Omit<Medication, "prescription_id">;

const USE_MOCK = !import.meta.env.VITE_API_BASE_URL;

function mockId() {
  return `m_${Math.random().toString(36).slice(2, 10)}`;
}

/** Backend medication record (camelCase, partial). */
interface BackendMedication {
  _id?: string;
  id?: string;
  name?: string;
  defaultDose?: string;
  isActive?: boolean;
  patientId?: string;
  createdBy?: string;
  createdAt?: string;
}

function fromBackend(m: BackendMedication): Medication {
  return {
    prescription_id: m._id ?? m.id ?? "",
    name: m.name ?? "",
    dose: m.defaultDose ?? "",
    frequency: "",
    start_date: m.createdAt ?? "",
    prescribed_by: m.createdBy ?? "",
    status: m.isActive === false ? "Discontinued" : "Active",
  };
}

function toBackend(patientId: UUID, m: Partial<MedicationDraft>): BackendMedication {
  const body: BackendMedication = { patientId };
  if (m.name !== undefined) body.name = m.name;
  if (m.dose !== undefined) body.defaultDose = m.dose;
  if (m.status !== undefined) body.isActive = m.status === "Active";
  return body;
}

export async function listMedications(patientId: UUID): Promise<Medication[]> {
  if (USE_MOCK) return [];
  try {
    const raw = await api.get<unknown>(`/medications/patient/${patientId}`);
    const arr = Array.isArray(raw)
      ? raw
      : (raw as { items?: unknown[]; medications?: unknown[] })?.items ??
        (raw as { medications?: unknown[] })?.medications ??
        [];
    return (arr as BackendMedication[]).map(fromBackend);
  } catch (err) {
    console.warn("[medicationsService] list failed", err);
    return [];
  }
}

export async function createMedication(patientId: UUID, draft: MedicationDraft) {
  if (USE_MOCK) return { prescription_id: mockId(), ...draft } as Medication;
  const raw = await api.post<BackendMedication>("/medications/", toBackend(patientId, draft));
  return fromBackend(raw);
}

export async function updateMedication(
  patientId: UUID,
  medId: UUID,
  patch: Partial<MedicationDraft>,
) {
  if (USE_MOCK) return { prescription_id: medId, ...patch } as Medication;
  const raw = await api.put<BackendMedication>(
    `/medications/${medId}`,
    toBackend(patientId, patch),
  );
  return fromBackend(raw);
}

export async function deleteMedication(_patientId: UUID, medId: UUID) {
  if (USE_MOCK) return { ok: true as const };
  try {
    // Backend has no delete endpoint yet — soft-discontinue via update.
    await api.put(`/medications/${medId}`, { patientId: _patientId, isActive: false });
  } catch (err) {
    console.warn("[medicationsService] delete fallback failed", err);
  }
  return { ok: true as const };
}