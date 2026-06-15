/**
 * Shared API contract types for Asclena.
 *
 * Mirror these to the backend's OpenAPI spec. All field names are
 * snake_case to match the ER schema; transformation happens at the
 * service-layer boundary if the UI prefers camelCase.
 */

/** Standard error envelope returned by the backend. */
export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, unknown>;
  request_id?: string;
}

/** Standard pagination envelope. */
export interface Paginated<T> {
  items: T[];
  page: number;
  page_size: number;
  total: number;
}

/** Authentication */
export interface AuthTokens {
  access_token: string;
  refresh_token?: string;
  expires_at?: string; // ISO timestamp
}

export interface AuthSession {
  user_id: string;
  email: string;
  first_name: string;
  last_name: string;
  role: UserRole;
  permissions?: Permission[];
  tokens: AuthTokens;
}

/** Generic ID helpers */
export type UUID = string;
export type ISODate = string;

export type UserRole =
  | "doctor"
  | "admin"
  | "nurse"
  | "lab"
  | "radiology"
  | "receptionist";

/** Coarse permission strings. Backend should return them on the session
 *  envelope so the UI never has to encode role→permission mapping. */
export type Permission =
  | "patients:read"
  | "patients:write"
  | "patients:delete"
  | "labs:read"
  | "labs:write"
  | "imaging:read"
  | "imaging:write"
  | "ai:use"
  | "appointments:manage"
  | "users:manage";

/** Dashboard / triage rollup. */
export interface DashboardSummary {
  appointments: number;
  completed: number;
  waiting: number;
  patients: Array<{
    patient_id: UUID;
    first_name: string;
    last_name: string;
    full_name: string;
    mrn: string;
    risk_level: "High" | "Moderate" | "Low";
    risk_score: number;
    waiting_duration: string;
    case_summary: string;
    primary_diagnosis?: string;
    last_visit_date?: ISODate;
    recent_visit?: boolean;
  }>;
  alerts: CriticalAlert[];
}

export interface CriticalAlert {
  alert_id: UUID;
  patient_id: UUID;
  patient_name: string;
  reason: string;
  time_ago: string;
  severity?: "high" | "medium" | "low";
}

export interface DoctorProfile {
  user_id: UUID;
  doctor_id: UUID;
  first_name: string;
  last_name: string;
  full_name: string;
  role: string;
  specialty?: string;
  license_number?: string;
  avatar_url?: string;
}

/** Notifications */
export interface AppNotification {
  notification_id: UUID;
  type: string;
  title: string;
  body?: string;
  patient_id?: UUID;
  created_at: ISODate;
  read_at?: ISODate | null;
}

/** AI chat */
export interface AiChatMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  created_at: ISODate;
}

export interface AiChatThread {
  thread_id: UUID;
  patient_id?: UUID;
  title: string;
  updated_at: ISODate;
}

/** Uploads — signed URL flow. */
export interface SignedUploadUrl {
  upload_id: UUID;
  url: string;
  method: "PUT" | "POST";
  headers: Record<string, string>;
  expires_at: ISODate;
  /** Final canonical id to send back when creating the resource. */
  file_id: UUID;
}