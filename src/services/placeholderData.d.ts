export type RiskLevel = "High" | "Moderate" | "Low";

export interface DoctorProfile {
  user_id: string;
  doctor_id: string;
  first_name: string;
  last_name: string;
  full_name: string;
  role: string;
  specialty?: string;
  license_number?: string;
  avatar_url?: string;
}

export interface PatientRow {
  patient_id: string;
  first_name: string;
  last_name: string;
  full_name: string;
  mrn: string;
  risk_level: RiskLevel;
  risk_score: number;
  waiting_duration: string;
  case_summary: string;
  primary_diagnosis?: string;
  last_visit_date?: string;
  recent_visit?: boolean;
}

export interface AlertRecord {
  alert_id: string;
  patient_id: string;
  patient_name: string;
  reason: string;
  time_ago: string;
}

export interface DashboardPayload {
  appointments: number;
  completed: number;
  waiting: number;
  patients: PatientRow[];
  alerts: AlertRecord[];
}

export interface PatientVitals {
  bmi: string;
  weight: string;
  height: string;
  blood_pressure: string;
}

export interface PatientProfileInfo {
  full_legal_name: string;
  national_id: string;
  dob: string;
  gender: string;
  mrn: string;
}

export interface PatientContactInfo {
  primary_phone: string;
  secondary_phone: string;
  email: string;
  address: string;
}

export interface PatientInsurance {
  coverage_type: string;
  class: string;
  company: string;
  policy_number: string;
  expiry_date: string;
}

export interface PatientEmergencyContact {
  name: string;
  relationship: string;
  phone: string;
}

export interface ConditionMedicalHistory {
  diabetes_emergencies: string;
  chronic_disease: string;
  surgery: string;
  family_disease: string;
  diabetes_complication: string;
}

export interface ConditionSafety {
  blood_type: string;
  allergies: string;
}

export interface ConditionOverview {
  last_assessment_date: string;
  active_cases: number;
  risk_score: string;
  risk_level: RiskLevel;
  improvement_trend: string;
  case_summary: string;
  medical_history: ConditionMedicalHistory;
  safety: ConditionSafety;
}

export interface PatientCaseEpisode {
  date: string;
  title: string;
  note: string;
}

export interface PatientCase {
  case_id: string;
  title: string;
  primary_diagnosis: string;
  risk_score: string;
  risk_level: RiskLevel;
  improvement_trend: string;
  status: "Active" | "Closed";
  start_date: string;
  summary: string;
  episodes: PatientCaseEpisode[];
  related_medications: { name: string; sub: string }[];
}

export interface PatientMedication {
  prescription_id: string;
  name: string;
  dose: string;
  start_date: string;
  frequency: string;
  prescribed_by: string;
  status: "Active" | "Discontinued";
}

export interface PatientLabOrder {
  lab_order_id: string;
  name: string;
  status: "Pending" | "Completed";
}

export interface PatientLabs {
  chief_complaint: string;
  vitals: { bp: string; hr: string; temp: string };
  review_of_symptoms: string[];
  hip_notes: string;
  imaging_and_lab_orders: string;
  orders: PatientLabOrder[];
  ct_chest_result: string;
  diagnosis: string;
  treatment_plan: string[];
  patient_instructions: string;
  follow_up: string;
  current_meds_review: string[];
}

export interface PatientDetail {
  patient_id: string;
  full_name: string;
  avatar_url?: string;
  vitals: PatientVitals;
  profile: PatientProfileInfo;
  contact: PatientContactInfo;
  insurance: PatientInsurance;
  emergency_contact: PatientEmergencyContact;
  condition_overview?: ConditionOverview;
  cases?: PatientCase[];
  medications?: PatientMedication[];
  labs?: PatientLabs;
}

export const doctorProfile: DoctorProfile;
export const dashboardData: DashboardPayload;
export const patientDetailsOverrides: Record<string, PatientDetail>;

export function getDoctorProfile(): Promise<DoctorProfile>;
export function getDashboardData(): Promise<DashboardPayload>;
export function getPatientDetails(id: string): Promise<PatientDetail | null>;