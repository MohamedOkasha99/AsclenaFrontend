import { useState } from "react";
import { Check, FlaskConical, MoreHorizontal } from "lucide-react";
import type { PatientLabs } from "@/services/placeholderData";
import { DateField } from "./_shared";

type LabRow = {
  id: string;
  name: string;
  sub: string;
  status: "Adherent" | "Somehow adherent" | "Non-adherent";
  sig: string;
  start_date: string;
  assignBy: string;
  note: string;
};

export function LabResultsPanel({ labs: _labs }: { labs?: PatientLabs }) {
  const [rows] = useState<LabRow[]>([
    {
      id: "lab-1",
      name: "CBC Lab Test",
      sub: "Amaryl 1 mg",
      status: "Adherent",
      sig: "—",
      start_date: "—",
      assignBy: "Patient",
      note: "—",
    },
    {
      id: "lab-2",
      name: "CBC  Lab Test",
      sub: "Vitacid 1000m",
      status: "Somehow adherent",
      sig: "—",
      start_date: "—",
      assignBy: "Patient",
      note: "—",
    },
  ]);
  const [selected, setSelected] = useState<Record<string, boolean>>({
    "lab-1": true,
    "lab-2": true,
  });
  const [fromDate, setFromDate] = useState("2023-11-06");
  const [toDate, setToDate] = useState("2023-11-06");

  const toggle = (id: string) => setSelected((prev) => ({ ...prev, [id]: !prev[id] }));

  const statusClass = (s: LabRow["status"]) =>
    s === "Adherent"
      ? "text-risk-low"
      : s === "Somehow adherent"
        ? "text-teal-600"
        : "text-risk-high";

  return (
    <div className="flex flex-col gap-6">
      <div className="bg-white rounded-2xl border border-border shadow-sm px-6 py-4 flex items-center gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold text-navy-900">From</span>
          <DateField value={fromDate} onChange={setFromDate} />
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold text-navy-900">To</span>
          <DateField value={toDate} onChange={setToDate} />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-border shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="inline-flex items-center gap-2 text-base font-bold text-navy-900">
            <FlaskConical className="w-4 h-4" />
            Lab Results
          </h3>
          <button type="button" className="text-sm text-muted-foreground hover:text-navy-900 transition">
            Edit
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-xs font-semibold text-muted-foreground border-b border-border">
                <th className="text-left py-2.5 pl-1 font-semibold">Name</th>
                <th className="text-left py-2.5 px-3 font-semibold">Ind.</th>
                <th className="text-left py-2.5 px-3 font-semibold">Status</th>
                <th className="text-center py-2.5 px-3 font-semibold">Sig.</th>
                <th className="text-center py-2.5 px-3 font-semibold">Start date</th>
                <th className="text-center py-2.5 px-3 font-semibold">Assign by</th>
                <th className="text-center py-2.5 px-3 font-semibold">Note</th>
                <th className="py-2.5 px-2 w-8" />
                <th className="py-2.5 px-2 w-10" />
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-b border-border last:border-0">
                  <td className="py-4 pl-1">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-md bg-secondary/60 flex items-center justify-center shrink-0">
                        <FlaskConical className="w-4 h-4 text-muted-foreground" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-navy-900 leading-tight">{r.name}</p>
                        <p className="text-xs text-muted-foreground">{r.sub}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-3">
                    <FlaskConical className="w-4 h-4 text-muted-foreground" />
                  </td>
                  <td className={`py-4 px-3 font-medium ${statusClass(r.status)}`}>{r.status}</td>
                  <td className="py-4 px-3 text-center text-muted-foreground">{r.sig}</td>
                  <td className="py-4 px-3 text-center text-muted-foreground">{r.start_date}</td>
                  <td className="py-4 px-3 text-center text-foreground/85">{r.assignBy}</td>
                  <td className="py-4 px-3 text-center text-muted-foreground">{r.note}</td>
                  <td className="py-4 px-2">
                    <button type="button" aria-label="Row actions" className="text-muted-foreground hover:text-navy-900">
                      <MoreHorizontal className="w-4 h-4" />
                    </button>
                  </td>
                  <td className="py-4 px-2">
                    <button
                      type="button"
                      onClick={() => toggle(r.id)}
                      aria-label={selected[r.id] ? "Unselect row" : "Select row"}
                      className={`w-6 h-6 rounded-md flex items-center justify-center transition ${
                        selected[r.id]
                          ? "bg-teal-500 text-white"
                          : "bg-white border border-border text-transparent"
                      }`}
                    >
                      <Check className="w-4 h-4" strokeWidth={3} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex justify-end gap-3 flex-wrap">
        <button type="button" className="px-6 py-2.5 rounded-xl bg-navy-900 text-white text-sm font-semibold hover:bg-navy-800 transition">
          Order new lab
        </button>
        <button type="button" className="px-8 py-2.5 rounded-xl bg-navy-900 text-white text-sm font-semibold hover:bg-navy-800 transition">
          Compare
        </button>
      </div>
    </div>
  );
}