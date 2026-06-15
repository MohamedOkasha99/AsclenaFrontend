import { useMemo } from "react";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import type { Patient } from "./PatientTable";

type Props = { patients: Patient[] };

const PALETTE: Record<Patient["risk_level"], string> = {
  Low: "#86efac",       // green-300
  Moderate: "#fcd34d",  // amber-300
  High: "#fca5a5",      // red-300
};

const TEXT: Record<Patient["risk_level"], string> = {
  Low: "text-green-600",
  Moderate: "text-amber-600",
  High: "text-red-600",
};

export default function RiskChart({ patients }: Props) {
  // Dynamic counts — segments + labels recompute when patients change.
  const counts = useMemo(() => {
    const c: Record<Patient["risk_level"], number> = { Low: 0, Moderate: 0, High: 0 };
    for (const p of patients) c[p.risk_level]++;
    return c;
  }, [patients]);

  const order: Patient["risk_level"][] = ["Low", "Moderate", "High"];
  const data = order.map((k) => ({ name: k, value: counts[k], color: PALETTE[k] }));
  const visible = data.filter((d) => d.value > 0);

  return (
    <section className="bg-white rounded-2xl border border-border shadow-sm p-6">
      <div className="relative" style={{ height: 240 }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={visible}
              dataKey="value"
              cx="50%"
              cy="50%"
              innerRadius={62}
              outerRadius={92}
              startAngle={90}
              endAngle={-270}
              paddingAngle={1}
              stroke="none"
            >
              {visible.map((d, i) => (
                <Cell key={i} fill={d.color} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>

        {/* Center label */}
        <div className="absolute inset-0 grid place-items-center pointer-events-none">
          <span className="text-xl font-bold text-navy-900">Risk</span>
        </div>

        {/* External count labels — absolute positioning matches the screenshot */}
        <span className={`absolute top-1 left-1/2 -translate-x-[60px] text-xl font-bold tabular-nums ${TEXT.Low}`}>
          {counts.Low}
        </span>
        <span className={`absolute bottom-2 left-3 text-xl font-bold tabular-nums ${TEXT.Moderate}`}>
          {counts.Moderate}
        </span>
        <span className={`absolute bottom-2 right-3 text-xl font-bold tabular-nums ${TEXT.High}`}>
          {counts.High}
        </span>
      </div>

      {/* Legend */}
      <ul className="mt-3 space-y-1.5 text-xs">
        {order.map((k) => (
          <li key={k} className="flex items-center justify-between">
            <span className="text-foreground/70">{k}</span>
            <span
              className="inline-block w-2.5 h-2.5 rounded-full"
              style={{
                backgroundColor:
                  k === "Low" ? "#16a34a" : k === "Moderate" ? "#d97706" : "#dc2626",
              }}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}