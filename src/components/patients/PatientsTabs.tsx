export type PatientsFilter = "all" | "recent" | "highRisk";

type Props = {
  active: PatientsFilter;
  counts: { all: number; recent: number; highRisk: number };
  onChange: (f: PatientsFilter) => void;
};

const TABS: Array<{ key: PatientsFilter; label: (n: number) => string }> = [
  { key: "all", label: (n) => `All (${n})` },
  { key: "recent", label: (n) => `Recent Visits (${n})` },
  { key: "highRisk", label: (n) => `High Risk (${n})` },
];

export default function PatientsTabs({ active, counts, onChange }: Props) {
  const labels: Record<PatientsFilter, string> = {
    all: TABS[0].label(counts.all),
    recent: TABS[1].label(counts.recent),
    highRisk: TABS[2].label(counts.highRisk),
  };

  return (
    <nav aria-label="Patients filters" className="border-b border-border">
      <ul className="flex items-center gap-8 px-6 lg:px-10 -mb-px">
        {TABS.map((t) => {
          const isActive = active === t.key;
          return (
            <li key={t.key}>
              <button
                type="button"
                onClick={() => onChange(t.key)}
                className={`relative py-4 text-sm whitespace-nowrap transition-colors ${
                  isActive
                    ? "text-navy-900 font-semibold"
                    : "text-muted-foreground hover:text-navy-800"
                }`}
              >
                {labels[t.key]}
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
