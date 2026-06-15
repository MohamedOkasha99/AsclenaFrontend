/**
 * Patients service — example of the integration-ready pattern.
 *
 * Each function maps 1:1 to a backend endpoint and returns a typed
 * promise. Components consume these through TanStack Query (see
 * `src/lib/queryKeys.ts` for the canonical query keys), never via
 * direct fetch. Swap call sites one screen at a time once the backend
 * is live; the placeholder data layer can stay in place meanwhile.
 */

import { api } from "@/lib/api";
import type { Paginated, UUID } from "@/types/api";

export interface PatientSummary {
  patient_id: UUID;
  first_name: string;
  last_name: string;
  age: number;
  sex: "M" | "F" | "O";
  episode_status?: string;
  risk_score?: number;
}

export interface PatientDetail extends PatientSummary {
  date_of_birth: string;
  national_id?: string;
  phone?: string;
  email?: string;
  allergies: string[];
  emergency_contact?: { name: string; phone: string; relation: string };
}

export interface ListPatientsParams {
  page?: number;
  page_size?: number;
  search?: string;
  status?: string;
}

function toPaginated<T>(raw: unknown, page = 1, page_size = 50): Paginated<T> {
  if (Array.isArray(raw)) {
    return { items: raw as T[], page, page_size, total: raw.length };
  }
  const obj = (raw ?? {}) as Record<string, unknown>;
  const items =
    (Array.isArray(obj.items) && (obj.items as T[])) ||
    (Array.isArray(obj.data) && (obj.data as T[])) ||
    (Array.isArray(obj.patients) && (obj.patients as T[])) ||
    [];
  return {
    items,
    page: Number(obj.page ?? page),
    page_size: Number(obj.page_size ?? page_size),
    total: Number(obj.total ?? items.length),
  };
}

function normalisePatient(raw: Record<string, unknown>): PatientSummary {
  const id =
    (raw.patient_id as string) ??
    (raw._id as string) ??
    (raw.id as string) ??
    "";
  const sexRaw = String(raw.sex ?? raw.gender ?? "").toLowerCase();
  const sex: PatientSummary["sex"] =
    sexRaw.startsWith("m") ? "M" : sexRaw.startsWith("f") ? "F" : "O";
  return {
    patient_id: id,
    first_name: String(raw.first_name ?? raw.firstName ?? ""),
    last_name: String(raw.last_name ?? raw.lastName ?? ""),
    age: Number(raw.age ?? 0),
    sex,
    episode_status: (raw.episode_status as string) ?? (raw.status as string),
    risk_score: raw.risk_score as number | undefined,
  };
}

export async function listPatients(
  params: ListPatientsParams = {},
): Promise<Paginated<PatientSummary>> {
  try {
    // Backend route is GET /patients/ — accepts no filters today; client-side
    // search/page applied below so the UI keeps working.
    const raw = await api.get<unknown>("/patients/");
    const page = toPaginated<Record<string, unknown>>(raw, params.page ?? 1, params.page_size ?? 50);
    let items = page.items.map(normalisePatient);
    if (params.search) {
      const q = params.search.toLowerCase();
      items = items.filter((p) =>
        `${p.first_name} ${p.last_name}`.toLowerCase().includes(q),
      );
    }
    if (params.status) {
      items = items.filter((p) => p.episode_status === params.status);
    }
    return { items, page: page.page, page_size: page.page_size, total: items.length };
  } catch (err) {
    console.warn("[patientsService] listPatients failed, returning empty list", err);
    return { items: [], page: 1, page_size: params.page_size ?? 50, total: 0 };
  }
}

export async function getWaitingList(): Promise<PatientSummary[]> {
  try {
    const raw = await api.get<unknown>("/patients/waiting-list");
    const arr = Array.isArray(raw) ? raw : (raw as { items?: unknown[] })?.items ?? [];
    return (arr as Record<string, unknown>[]).map(normalisePatient);
  } catch {
    return [];
  }
}

export async function getPatient(patientId: UUID): Promise<PatientDetail | null> {
  // No GET-by-id endpoint in backend yet — find within the list.
  try {
    const list = await listPatients({ page_size: 200 });
    const hit = list.items.find((p) => p.patient_id === patientId);
    if (!hit) return null;
    return {
      ...hit,
      date_of_birth: "",
      allergies: [],
    } as PatientDetail;
  } catch {
    return null;
  }
}

export interface CreatePatientInput {
  first_name: string;
  last_name: string;
  national_id: string;
  phone: string;
  email?: string;
  address?: string;
  gender?: string;
  age?: number;
}

export async function createPatient(input: CreatePatientInput) {
  return api.post<unknown>("/patients/add", input);
}

/** Patient cases — list + create. Returns an empty array on error. */
export async function getPatientCases(patientId: UUID): Promise<unknown[]> {
  try {
    const raw = await api.get<unknown>(`/patients/${patientId}/cases`);
    if (Array.isArray(raw)) return raw;
    const obj = (raw ?? {}) as { items?: unknown[]; cases?: unknown[] };
    return obj.items ?? obj.cases ?? [];
  } catch {
    return [];
  }
}

export async function createPatientCase(
  patientId: UUID,
  body: Record<string, unknown>,
) {
  return api.post<unknown>(`/patients/${patientId}/cases`, body);
}