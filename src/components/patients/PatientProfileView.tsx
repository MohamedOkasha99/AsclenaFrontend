import { useState } from "react";
import type { PatientDetail } from "@/services/placeholderData";
import { ComingSoonPanel, ProfileActionBar } from "./profile/_shared";
import { PatientProfilePanel } from "./profile/PatientProfilePanel";
import { ConditionOverviewPanel } from "./profile/ConditionOverviewPanel";
import { CasesPanel } from "./profile/CasesPanel";
import { MedicationsPanel } from "./profile/MedicationsPanel";
import { LabResultsPanel } from "./profile/LabResultsPanel";
import { AsclenaPanel } from "./profile/AsclenaPanel";

type Props = {
  patient: PatientDetail;
  onBack: () => void;
};

const TABS = [
  "Patient Profile",
  "Condition Overview",
  "Cases",
  "Medications",
  "Lab results",
  "Imaging History",
  "Asclena AI",
] as const;
type TabLabel = (typeof TABS)[number];

/**
 * Detailed patient profile shell. Each tab lives in its own file under
 * `./profile/` so the surface area per file stays small and each panel
 * can be wired to its own query / mutation pair independently.
 */
export default function PatientProfileView({ patient, onBack }: Props) {
  const [activeTab, setActiveTab] = useState<TabLabel>("Patient Profile");

  return (
    <div className="flex flex-col flex-1">
      <nav
        aria-label="Patient sections"
        className="bg-white border-b border-border px-6 lg:px-10"
      >
        <ul className="flex items-center gap-6 lg:gap-8 overflow-x-auto -mb-px">
          {TABS.map((label) => {
            const isActive = activeTab === label;
            return (
              <li key={label}>
                <button
                  type="button"
                  onClick={() => setActiveTab(label)}
                  className={`relative whitespace-nowrap py-4 text-sm transition-colors ${
                    isActive
                      ? "text-navy-900 font-semibold"
                      : "text-muted-foreground hover:text-navy-800"
                  }`}
                >
                  {label}
                  {isActive && (
                    <span className="absolute left-0 right-0 -bottom-px h-0.5 bg-teal-500 rounded-full" />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <main className="p-4 lg:p-6 pb-28 flex-1">
        {activeTab === "Patient Profile" && <PatientProfilePanel patient={patient} />}
        {activeTab === "Condition Overview" && (
          <ConditionOverviewPanel data={patient.condition_overview} />
        )}
        {activeTab === "Cases" && <CasesPanel cases={patient.cases ?? []} />}
        {activeTab === "Medications" && (
          <MedicationsPanel patientId={patient.patient_id} meds={patient.medications ?? []} />
        )}
        {activeTab === "Lab results" && <LabResultsPanel labs={patient.labs} />}
        {activeTab === "Imaging History" && <ComingSoonPanel title="Imaging History" />}
        {activeTab === "Asclena AI" && (
          <AsclenaPanel patientId={patient.patient_id} patientName={patient.full_name} />
        )}
      </main>

      <ProfileActionBar onClose={onBack} />
    </div>
  );
}
