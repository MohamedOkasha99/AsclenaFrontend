import { motion } from "framer-motion";
import { Eye } from "lucide-react";
import { Link } from "@tanstack/react-router";

export type Patient = {
  patient_id: string;
  full_name: string;
  mrn: string;
  risk_level: "High" | "Moderate" | "Low";
  risk_score: number;
  waiting_duration: string;
  case_summary: string;
};

const riskTextColor: Record<Patient["risk_level"], string> = {
  High: "text-risk-high",
  Moderate: "text-risk-moderate",
  Low: "text-risk-low",
};

type Props = {
  patients: Patient[];
  totalCount: number;
};

export default function PatientTable({ patients, totalCount }: Props) {
  return (
    <section className="bg-white rounded-2xl border border-border shadow-sm p-6">
      <h2 className="text-base font-bold text-navy-900 mb-5">Patients Waiting Room</h2>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="text-left text-xs font-semibold text-muted-foreground border-b border-border">
              <th className="pb-3 pr-4 font-semibold">Patient Name</th>
              <th className="pb-3 pr-4 font-semibold">Risk Score</th>
              <th className="pb-3 pr-4 font-semibold">Waiting Duration</th>
              <th className="pb-3 pr-4 font-semibold">Notes</th>
              <th className="pb-3" />
            </tr>
          </thead>
          <tbody>
            {patients.length === 0 && (
              <tr>
                <td colSpan={5} className="py-12 text-center text-muted-foreground text-sm">
                  No patients match your search.
                </td>
              </tr>
            )}
            {patients.map((p, idx) => (
              <motion.tr
                key={p.patient_id}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.025, duration: 0.25 }}
                className="border-b border-border/60 last:border-0 hover:bg-secondary/40 rounded-lg transition-colors"
              >
                <td className="py-4 pr-4 align-top">
                  <p className="font-semibold text-navy-900 text-sm">{p.full_name}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">MRN: {p.mrn}</p>
                </td>
                <td className={`py-4 pr-4 align-top text-sm font-bold ${riskTextColor[p.risk_level]}`}>
                  {p.risk_level} ({p.risk_score.toFixed(2)})
                </td>
                <td className="py-4 pr-4 align-top text-sm text-foreground/80">
                  {p.waiting_duration}
                </td>
                <td className="py-4 pr-4 align-top text-sm text-foreground/80 max-w-xs">
                  {p.case_summary}
                </td>
                <td className="py-4 align-top">
                  <Link
                    to="/patients"
                    search={{ patientId: p.patient_id }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-navy-900 hover:bg-navy-800 text-white text-xs font-semibold transition"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Preview
                  </Link>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>

      {patients.length > 0 && (
        <p className="mt-4 text-xs text-muted-foreground">
          Showing {patients.length} of {totalCount} patients
        </p>
      )}
    </section>
  );
}