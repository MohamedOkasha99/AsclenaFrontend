/**
 * Placeholder data layer for the Asclena dashboard.
 *
 * Field names follow the backend ER schema (snake_case) so that swapping
 * `getDoctorProfile` / `getDashboardData` / `getPatientDetails` for real
 * API calls is a single-file change — no component-level field renames.
 *
 * Reference tables: User / Doctor / Patient / Episode / Triage / VitalSigns /
 * CaseRecord / Diagnosis / Prescription / Medication / LabOrder / LabResult /
 * ImagingOrder / RiskPrediction / PatientInsurance / PatientEmergencyContact /
 * PatientAllergy.
 */

export const doctorProfile = {
  user_id: "u_demo",
  doctor_id: "d_demo",
  first_name: "Jane",
  last_name: "Doe",
  full_name: "Jane Doe",
  role: "Doctor",
  specialty: "Internal Medicine",
  license_number: "EG-MD-44781",
  avatar_url: "/avatar-placeholder.jpg",
};

/* ------------------------------------------------------------------ */
/* Dashboard / waiting-room patients — flat "row" shape used by the   */
/* list views. Each row mixes Patient + latest Episode + latest       */
/* RiskPrediction columns, matching what a `/api/dashboard` endpoint  */
/* would typically pre-join for the client.                            */
/* ------------------------------------------------------------------ */
export const dashboardData = {
  appointments: 28,
  completed: 15,
  waiting: 13,
  patients: [
    {
      patient_id: "p1",
      first_name: "Omar",
      last_name: "Ali",
      full_name: "Omar Ali",
      mrn: "12345",
      risk_level: "High",
      risk_score: 0.87,
      waiting_duration: "15 Min",
      case_summary: "Needs wheelchair assistance",
      primary_diagnosis: "Brain Stroke",
      last_visit_date: "2023-09-12",
      recent_visit: true,
    },
    {
      patient_id: "p2",
      first_name: "Ahmed",
      last_name: "Ali",
      full_name: "Ahmed Ali",
      mrn: "56789",
      risk_level: "Low",
      risk_score: 0.22,
      waiting_duration: "10 Min",
      case_summary: "Stable condition",
      primary_diagnosis: "Hypertension",
      last_visit_date: "2024-02-04",
      recent_visit: true,
    },
    {
      patient_id: "p3",
      first_name: "Sara",
      last_name: "Hassan",
      full_name: "Sara Hassan",
      mrn: "33421",
      risk_level: "Moderate",
      risk_score: 0.54,
      waiting_duration: "32 Min",
      case_summary: "Pending lab results",
      primary_diagnosis: "Diabetes Type II",
      last_visit_date: "2024-05-18",
      recent_visit: true,
    },
    {
      patient_id: "p4",
      first_name: "Mona",
      last_name: "Adel",
      full_name: "Mona Adel",
      mrn: "78902",
      risk_level: "Low",
      risk_score: 0.18,
      waiting_duration: "8 Min",
      case_summary: "Routine follow-up",
      primary_diagnosis: "Asthma",
      last_visit_date: "2024-06-22",
      recent_visit: false,
    },
    {
      patient_id: "p5",
      first_name: "Khaled",
      last_name: "Mostafa",
      full_name: "Khaled Mostafa",
      mrn: "44510",
      risk_level: "High",
      risk_score: 0.91,
      waiting_duration: "1h 5 Min",
      case_summary: "Chest pain — escalate",
      primary_diagnosis: "Acute MI",
      last_visit_date: "2024-07-01",
      recent_visit: true,
    },
    {
      patient_id: "p6",
      first_name: "Layla",
      last_name: "Ibrahim",
      full_name: "Layla Ibrahim",
      mrn: "29183",
      risk_level: "Moderate",
      risk_score: 0.61,
      waiting_duration: "22 Min",
      case_summary: "Monitor BP every 30 min",
      primary_diagnosis: "Hypertension",
      last_visit_date: "2024-04-15",
      recent_visit: false,
    },
    {
      patient_id: "p7",
      first_name: "Youssef",
      last_name: "Tarek",
      full_name: "Youssef Tarek",
      mrn: "65223",
      risk_level: "Low",
      risk_score: 0.27,
      waiting_duration: "12 Min",
      case_summary: "Allergic to penicillin",
      primary_diagnosis: "Migraine",
      last_visit_date: "2023-12-09",
      recent_visit: false,
    },
    {
      patient_id: "p8",
      first_name: "Nour",
      last_name: "El-Sayed",
      full_name: "Nour El-Sayed",
      mrn: "11045",
      risk_level: "High",
      risk_score: 0.83,
      waiting_duration: "2h 12 Min",
      case_summary: "Suspected sepsis — urgent",
      primary_diagnosis: "Sepsis",
      last_visit_date: "2024-07-20",
      recent_visit: true,
    },
  ],
  alerts: [
    {
      alert_id: "a1",
      patient_id: "p1",
      patient_name: "Omar Ali",
      reason: "Very High Risk score and waiting time exceeded 2 hours",
      time_ago: "2h ago",
    },
    {
      alert_id: "a2",
      patient_id: "p5",
      patient_name: "Khaled Mostafa",
      reason: "Very High Risk score, chest pain awaiting ECG",
      time_ago: "45m ago",
    },
    {
      alert_id: "a3",
      patient_id: "p8",
      patient_name: "Nour El-Sayed",
      reason: "Very High Risk score, suspected sepsis flagged",
      time_ago: "20m ago",
    },
    {
      alert_id: "a4",
      patient_id: "p6",
      patient_name: "Layla Ibrahim",
      reason: "Moderate risk, blood pressure spike detected",
      time_ago: "8m ago",
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Detailed patient records — assembled from Patient + PatientInsurance*/
/* + PatientEmergencyContact + PatientAllergy + CaseRecord + Episode  */
/* + Diagnosis + VitalSigns + Prescription/Medication + LabOrder.     */
/* All field names mirror the corresponding DB columns.                */
/* ------------------------------------------------------------------ */
export const patientDetailsOverrides = {
  p2: {
    patient_id: "p2",
    full_name: "Ahmed Ali Hussain",
    avatar_url: "",
    vitals: {
      bmi: "22.4",
      weight: "92 kg",
      height: "175 Cm",
      blood_pressure: "124/80",
    },
    profile: {
      full_legal_name: "Ahmed Sayed Ali",
      national_id: "123456788997534",
      dob: "15/05/1980",
      gender: "Male",
      mrn: "P-146987",
    },
    contact: {
      primary_phone: "+20 1062361998",
      secondary_phone: "+20 1110479904",
      email: "ahmed.ali@email.com",
      address: "123 Syria St, Alex, Egypt",
    },
    insurance: {
      coverage_type: "Private insurance",
      class: "Golden Class",
      company: "X-Insurance",
      policy_number: "POL-987654321",
      expiry_date: "2027-12-09 (Valid for 6 years)",
    },
    emergency_contact: {
      name: "Fatma Khaled",
      relationship: "Spouse",
      phone: "+20 1254678789",
    },
  },
};

/**
 * Deterministic synthesiser — produces stable mock rows for any patient id
 * so the UI always has something to render. Pure helpers based on MRN keep
 * values consistent across re-renders.
 */
function seededPick(seed, list) {
  let h = 0;
  for (let i = 0; i < seed.length; i += 1) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return list[h % list.length];
}

function synthesiseDetail(base) {
  const seed = base.mrn || base.patient_id;
  const firstName = base.first_name ?? base.full_name?.split(" ")[0] ?? "—";
  const lastName =
    base.last_name ?? base.full_name?.split(" ").slice(1).join(" ") ?? "—";
  const emailSlug = (base.full_name ?? `${firstName} ${lastName}`)
    .toLowerCase()
    .replace(/\s+/g, ".");

  const bmi = seededPick(seed + "bmi", ["19.8", "22.4", "24.1", "26.7", "28.3", "31.0"]);
  const weight = seededPick(seed + "w", ["62 kg", "71 kg", "78 kg", "85 kg", "92 kg", "104 kg"]);
  const height = seededPick(seed + "h", ["158 Cm", "164 Cm", "170 Cm", "175 Cm", "181 Cm", "188 Cm"]);
  const bp = seededPick(seed + "bp", ["110/70", "118/76", "124/80", "132/85", "140/90", "150/95"]);

  return {
    patient_id: base.patient_id,
    full_name: `${base.full_name ?? `${firstName} ${lastName}`} Hussain`,
    avatar_url: "",
    vitals: { bmi, weight, height, blood_pressure: bp },
    profile: {
      full_legal_name: `${firstName} Sayed ${lastName}`,
      national_id: seededPick(seed + "nid", [
        "298765431122456",
        "187654322998123",
        "327654319887765",
        "412398765544321",
      ]),
      dob: seededPick(seed + "dob", [
        "12/03/1975",
        "08/11/1982",
        "27/06/1990",
        "14/01/1968",
        "30/09/1985",
      ]),
      gender: seededPick(seed + "g", ["Male", "Female"]),
      mrn: `P-${base.mrn}`,
    },
    contact: {
      primary_phone: seededPick(seed + "p1", [
        "+20 1062361998",
        "+20 1014523678",
        "+20 1228765432",
        "+20 1119876543",
      ]),
      secondary_phone: seededPick(seed + "p2", [
        "+20 1110479904",
        "+20 1234567890",
        "+20 1098765432",
      ]),
      email: `${emailSlug}@email.com`,
      address: seededPick(seed + "addr", [
        "123 Syria St, Alex, Egypt",
        "45 Tahrir Square, Cairo, Egypt",
        "8 Corniche Rd, Alex, Egypt",
        "27 Nile View, Giza, Egypt",
      ]),
    },
    insurance: {
      coverage_type: seededPick(seed + "ct", [
        "Private insurance",
        "Public insurance",
        "Employer-sponsored",
      ]),
      class: seededPick(seed + "cls", ["Golden Class", "Silver Class", "Platinum Class"]),
      company: seededPick(seed + "ic", ["X-Insurance", "MedSure", "HealthPlus", "CareCo"]),
      policy_number: `POL-${seed}${(seed.length * 7) % 1000}`,
      expiry_date: seededPick(seed + "ex", [
        "2026-08-15 (Valid for 5 years)",
        "2027-12-09 (Valid for 6 years)",
        "2028-03-22 (Valid for 7 years)",
      ]),
    },
    emergency_contact: {
      name: seededPick(seed + "ec", [
        "Fatma Khaled",
        "Mariam Sayed",
        "Hassan Mostafa",
        "Nadia Ibrahim",
        "Tarek Adel",
      ]),
      relationship: seededPick(seed + "rel", ["Spouse", "Parent", "Sibling", "Child"]),
      phone: seededPick(seed + "ep", [
        "+20 1254678789",
        "+20 1098123456",
        "+20 1187654321",
      ]),
    },
    condition_overview: synthesiseCondition(base, seed),
    cases: synthesiseCases(seed),
    medications: synthesiseMedications(seed),
    labs: synthesiseLabs(base, seed),
  };
}

/* ---------- Tab synthesisers (Condition / Cases / Meds / Labs) ---------- */

function synthesiseCondition(base, seed) {
  const risk_level =
    base.risk_level || seededPick(seed + "rl", ["High", "Moderate", "Low"]);
  const score = typeof base.risk_score === "number" ? base.risk_score : 0.5;
  return {
    last_assessment_date: seededPick(seed + "lad", [
      "2023-02-17",
      "2023-08-04",
      "2024-01-22",
      "2024-06-09",
    ]),
    active_cases: ((seed.length * 3) % 5) + 1,
    risk_score: score.toFixed(2),
    risk_level,
    improvement_trend: `${((seed.length * 7) % 30) + 5}%`,
    case_summary:
      base.primary_diagnosis === "Brain Stroke"
        ? "Acute headache, suspected subarachnoid hemorrhage. Recent CT brain shows small subarachnoid bleed. Follow-up pending further evaluation."
        : `Patient presents with ${base.primary_diagnosis ?? "chronic illness"}. Stable on current regimen, monitoring for progression and treatment response.`,
    medical_history: {
      diabetes_emergencies: seededPick(seed + "de", [
        "Diabetic Ketoacidosis",
        "Hypoglycemia (severe)",
        "None recorded",
      ]),
      chronic_disease: seededPick(seed + "cd", [
        "IHD, Obesity, Chronic thyroid disorder",
        "Hypertension, Dyslipidemia",
        "Asthma, Allergic rhinitis",
      ]),
      surgery: seededPick(seed + "sg", [
        "Liposuction",
        "Appendectomy",
        "None",
        "Cholecystectomy",
      ]),
      family_disease: seededPick(seed + "fd2", [
        "Obesity (Father)",
        "Diabetes (Mother)",
        "Hypertension (Both parents)",
      ]),
      diabetes_complication: seededPick(seed + "dc", [
        "Nephropathy, Neuropathy, Retinopathy, Diabetic foot",
        "Retinopathy",
        "None",
      ]),
    },
    safety: {
      blood_type: seededPick(seed + "bt", ["O+", "A+", "B+", "AB+", "O-", "A-"]),
      allergies: seededPick(seed + "al", [
        "Penicillin (Severe), Peanuts (Mild)",
        "Sulfa drugs (Moderate)",
        "No known allergies",
      ]),
    },
  };
}

function synthesiseCases(seed) {
  const titles = ["Suspected stroke", "Suspected stroke", "Suspected stroke", "Suspected stroke", "Suspected stroke"];
  return titles.map((t, i) => ({
    case_id: `case_${seed}_${i}`,
    title: `Case: ${t}`,
    primary_diagnosis:
      i === 0
        ? "Brain Stroke"
        : seededPick(seed + "pd" + i, ["Brain Stroke", "TIA", "Migraine"]),
    risk_score: (0.2 + ((i * 17) % 70) / 100).toFixed(2),
    risk_level: i === 0 ? "Moderate" : seededPick(seed + "rl" + i, ["Low", "Moderate", "High"]),
    improvement_trend: `${((i * 11) % 25) + 5}%`,
    status: i < 2 ? "Active" : "Closed",
    start_date: ["2023-12-09", "2023-09-14", "2023-05-02", "2022-11-21", "2022-04-18"][i],
    summary:
      "Acute headache, suspected subarachnoid hemorrhage. Recent CT brain shows small subarachnoid bleed. Follow-up pending further evaluation.",
    episodes: [
      { date: "Dec 2022", title: "Visit- Pain/Edema", note: "Medications side affects, changes were required" },
      { date: "JAN 2022", title: "Follow up", note: "Medications side affects, changes were required" },
      { date: "JUL 2021", title: "Surgery", note: "Follow up showed that patient suffers from acute hyperglyceia" },
      { date: "JUL 2021", title: "Follow Up", note: "Medications side affects, changes were required" },
      { date: "JUL 2021", title: "Initial Visit", note: "Sever Abdominal Pain" },
    ],
    related_medications: [
      { name: "Panadol 1000m", sub: "Vitacid 1000m" },
      { name: "Panadol 1000m", sub: "Vitacid 1000m" },
      { name: "ACTRAPID ® HM 1", sub: "Amaryl 1 mg" },
    ],
  }));
}

function synthesiseMedications(seed) {
  const names = ["Metformin", "Lisinopril", "Atorvastatin", "Aspirin", "Amlodipine", "Omeprazole", "Levothyroxine", "Glimepiride"];
  const statuses = ["Active", "Active", "Active", "Active", "Active", "Active", "Discontinued", "Discontinued"];
  return names.map((n, i) => ({
    prescription_id: `med_${seed}_${i}`,
    name: n,
    dose: seededPick(seed + "d" + i, ["1000 mg Tablet", "500 mg Tablet", "20 mg Capsule", "40 mg Tablet"]),
    start_date: seededPick(seed + "sd" + i, ["2023-01-12", "2023-06-04", "2024-02-19", "2024-08-30"]),
    frequency: seededPick(seed + "fq" + i, ["Twice daily", "Once daily", "Three times daily"]),
    prescribed_by: "Dr. Jane Doe",
    status: statuses[i],
  }));
}

function synthesiseLabs(base, seed) {
  return {
    chief_complaint: "Chest tightness resolved, here for follow-up and results",
    vitals: {
      bp: base.vitals?.blood_pressure || seededPick(seed + "lbp", ["128/82", "118/76", "132/85"]),
      hr: seededPick(seed + "hr", ["72", "78", "84", "88"]),
      temp: seededPick(seed + "tp", ["36.5 C", "36.9 C", "37.1 C"]),
    },
    review_of_symptoms: ["No Chest Pain", "No Shortness of Breath", "No Palpitations", "Mild Fatigue"],
    hip_notes:
      "Patient reports feeling much better since starting Aspirin. No recurrence of chest pain. Fatigue is improving",
    imaging_and_lab_orders: "Chest tightness resolved, here for follow-up and results",
    orders: [
      { lab_order_id: "o1", name: "CT Chest (contrast)", status: "Pending" },
      { lab_order_id: "o2", name: "CBC Lab Test", status: "Completed" },
    ],
    ct_chest_result:
      "Location: Kant Upper Lobe, Locaton (aw, 450). A solid, non-calcified nodule measuring approximately 8mm in maximum diameter is identified in the peripheral right upper lobe.",
    diagnosis:
      "Atherosclerotic heart disease of native coronary artery without angina pectoris",
    treatment_plan: ["Lisinopril 20mg", "Atorvastatin 40mg", "Aspirin 81 mg"],
    patient_instructions:
      "Continue all medications as directed. Maintain heart-healthy diet. Regular moderate exercise.",
    follow_up: "Schedule outpatient stress test next week. Follow up in clinic in 4 weeks.",
    current_meds_review: ["Lisinopril 20mg", "Atorvastatin 40mg"],
  };
}

/* ----- Async accessors — mimic the future REST API. ----- */
export async function getDoctorProfile() {
  return Promise.resolve(doctorProfile);
}

export async function getDashboardData() {
  return Promise.resolve(dashboardData);
}

export async function getPatientDetails(id) {
  const base = dashboardData.patients.find((p) => p.patient_id === id);
  if (!base) return Promise.resolve(null);
  const synthesised = synthesiseDetail(base);
  const override = patientDetailsOverrides[id];
  if (override) {
    return Promise.resolve({
      ...synthesised,
      ...override,
      vitals: { ...synthesised.vitals, ...override.vitals },
      profile: { ...synthesised.profile, ...override.profile },
      contact: { ...synthesised.contact, ...override.contact },
      insurance: { ...synthesised.insurance, ...override.insurance },
      emergency_contact: { ...synthesised.emergency_contact, ...override.emergency_contact },
    });
  }
  return Promise.resolve(synthesised);
}