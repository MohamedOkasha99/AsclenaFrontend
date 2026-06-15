import { useState } from "react";

export type PatientTabKey =
  | "profile"
  | "condition"
  | "cases"
  | "medications"
  | "labs"
  | "imaging"
  | "asclena";

const TABS: Array<{ key: PatientTabKey; label: string }> = [
  { key: "profile", label: "Patient Profile" },
  { key: "condition", label: "Condition Overview" },
  { key: "cases", label: "Cases" },
  { key: "medications", label: "Medications" },
  { key: "labs", label: "Medication Reconciliation" },
  { key: "imaging", label: "Imaging History" },
  { key: "asclena", label: "Asclena AI" },
];

type Props = {
  active: PatientTabKey;
  onChange: (k: PatientTabKey) => void;
};

export default function PatientTabs({ active, onChange }: Props) {
  return (
    <nav
      aria-label="Patient sections"
      className="bg-white border-b border-border px-6 lg:px-10"
    >
      <ul className="flex items-center gap-6 lg:gap-8 overflow-x-auto -mb-px">
        {TABS.map((t) => {
          const isActive = active === t.key;
          return (
            <li key={t.key}>
              <button
                type="button"
                onClick={() => onChange(t.key)}
                className={`relative whitespace-nowrap py-4 text-sm transition-colors ${
                  isActive
                    ? "text-navy-900 font-semibold"
                    : "text-muted-foreground hover:text-navy-800"
                }`}
              >
                {t.label}
                {isActive && (
                  <span className="absolute left-0 right-0 -bottom-px h-0.5 bg-teal-500 rounded-full" />
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Convenience hook so route can manage the active tab. */
export function usePatientTab(initial: PatientTabKey = "asclena") {
  return useState<PatientTabKey>(initial);
}
