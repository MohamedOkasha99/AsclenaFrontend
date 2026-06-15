/**
 * Authenticated doctor profile.
 *
 *   GET   /me/profile
 *   PATCH /me/profile
 */
import { api } from "@/lib/api";
import type { DoctorProfile } from "@/types/api";
import { getDoctorProfile as getMockProfile } from "@/services/placeholderData";
import { getSession } from "@/lib/auth/session";

const USE_MOCK = !import.meta.env.VITE_API_BASE_URL;

export interface UpdateDoctorProfileInput {
  first_name?: string;
  last_name?: string;
  specialty?: string;
  phone?: string;
  avatar_url?: string | null;
}

export async function getDoctorProfile(): Promise<DoctorProfile> {
  if (USE_MOCK) return (await getMockProfile()) as unknown as DoctorProfile;
  try {
    // Backend exposes the authenticated user at /users/me — adapt the
    // response into the DoctorProfile shape the UI expects.
    const raw = await api.get<Record<string, unknown>>("/users/me");
    const pick = (...ks: string[]) => {
      for (const k of ks) {
        const v = raw?.[k];
        if (v !== undefined && v !== null && v !== "") return v as string;
      }
      return undefined;
    };
    const first = pick("first_name", "firstName", "given_name") ?? "";
    const last = pick("last_name", "lastName", "family_name") ?? "";
    const id = pick("user_id", "userId", "id", "_id") ?? "";
    return {
      user_id: id,
      doctor_id: id,
      first_name: first,
      last_name: last,
      full_name: `${first} ${last}`.trim() || (pick("email") ?? "Doctor"),
      role: pick("role") ?? "doctor",
      specialty: pick("specialty"),
      license_number: pick("license_number", "licenseNumber"),
      avatar_url: pick("avatar_url", "avatarUrl"),
    };
  } catch (err) {
    // Backend endpoint not implemented yet — build a minimal profile from the
    // logged-in session so the dashboard still renders without mock data.
    console.warn("[doctorService] /users/me failed, using session profile", err);
    const s = getSession();
    const first = s?.first_name ?? "";
    const last = s?.last_name ?? "";
    return {
      user_id: s?.user_id ?? "",
      doctor_id: s?.user_id ?? "",
      first_name: first,
      last_name: last,
      full_name: `${first} ${last}`.trim() || (s?.email ?? "Doctor"),
      role: s?.role ?? "doctor",
    };
  }
}

export async function updateDoctorProfile(
  input: UpdateDoctorProfileInput,
): Promise<DoctorProfile> {
  if (USE_MOCK) {
    const base = (await getMockProfile()) as unknown as DoctorProfile;
    return { ...base, ...input } as DoctorProfile;
  }
  // No dedicated profile endpoint yet; best-effort PUT to /users/:id then
  // refresh from /users/me.
  const session = getSession();
  if (session?.user_id) {
    try {
      await api.put(`/users/${session.user_id}`, input);
    } catch (err) {
      console.warn("[doctorService] update failed", err);
    }
  }
  return getDoctorProfile();
}