import { motion } from "framer-motion";
import { Eye } from "lucide-react";
import { Link } from "@tanstack/react-router";

export type PatientRow = {
  patient_id: string;
  full_name: string;
  mrn: string;
  primary_diagnosis?: string;
  risk_level: "High" | "Moderate" | "Low";
  risk_score: number;
  last_visit_date?: string;
  recent_visit?: boolean;
};

const riskTextColor: Record<PatientRow["risk_level"], string> = {
  High: "text-risk-high",
  Moderate: "text-risk-moderate",
  Low: "text-risk-low",
};

type Props = {
  patients: PatientRow[];
  /** When provided, "Preview" triggers a parent state-swap instead of routing. */
  onSelect?: (id: string) => void;
};

/**
 * Full patients directory table — columns match the Patients page mock:
 * Patient Name • MRN • Diagnoses • Risk Score • Last Visit Date • Preview.
 */
export default function PatientsListTable({ patients, onSelect }: Props) {
  return (
    <section className="bg-white rounded-2xl border border-border shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="text-left text-xs font-semibold text-muted-foreground border-b border-border">
              <th className="py-4 px-6 font-semibold">Patient Name</th>
              <th className="py-4 px-4 font-semibold">MRN</th>
              <th className="py-4 px-4 font-semibold">Diagnoses</th>
              <th className="py-4 px-4 font-semibold">Risk Score</th>
              <th className="py-4 px-4 font-semibold">Last Visit Date</th>
              <th className="py-4 px-6" />
            </tr>
          </thead>
          <tbody>
            {patients.length === 0 && (
              <tr>
                <td colSpan={6} className="py-16 text-center text-muted-foreground text-sm">
                  No patients match your filters.
                </td>
              </tr>
            )}
            {patients.map((p, idx) => (
              <motion.tr
                key={p.patient_id}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.02, duration: 0.2 }}
                className="border-b border-border/60 last:border-0 hover:bg-secondary/40 transition-colors"
              >
                <td className="py-4 px-6 align-middle text-sm font-semibold text-navy-900">
                  {p.full_name}
                </td>
                <td className="py-4 px-4 align-middle text-sm text-foreground/80">{p.mrn}</td>
                <td className="py-4 px-4 align-middle text-sm text-foreground/80">
                  {p.primary_diagnosis ?? "—"}
                </td>
                <td className={`py-4 px-4 align-middle text-sm font-bold ${riskTextColor[p.risk_level]}`}>
                  {p.risk_level} ({p.risk_score.toFixed(2)})
                </td>
                <td className="py-4 px-4 align-middle text-sm text-foreground/80">
                  {p.last_visit_date ?? "—"}
                </td>
                <td className="py-4 px-6 align-middle">
                  {onSelect ? (
                    <button
                      type="button"
                      onClick={() => onSelect(p.patient_id)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-navy-900 hover:bg-navy-800 text-white text-xs font-semibold transition"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Preview
                    </button>
                  ) : (
                    <Link
                      to="/patients/$patientId"
                      params={{ patientId: p.patient_id }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-navy-900 hover:bg-navy-800 text-white text-xs font-semibold transition"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Preview
                    </Link>
                  )}
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
