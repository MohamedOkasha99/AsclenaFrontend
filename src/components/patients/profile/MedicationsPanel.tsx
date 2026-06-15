import { useEffect, useState, type FormEvent } from "react";
import { Plus, X } from "lucide-react";
import type { PatientMedication } from "@/services/placeholderData";
import { useMedicationMutations } from "@/lib/mutations";
import { FloatingField } from "./_shared";

/**
 * Medications tab — wired to `useMedicationMutations` so create/update
 * fire real API calls (toast + cache invalidation) once the backend is
 * live. While in mock mode the local list is the source of truth so the
 * UI keeps working with placeholder data.
 */
export function MedicationsPanel({
  patientId,
  meds,
}: {
  patientId: string;
  meds: PatientMedication[];
}) {
  const [filter, setFilter] = useState<"Active" | "Discontinued" | "All">("Active");
  const [localMeds, setLocalMeds] = useState<PatientMedication[]>(meds);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingMed, setEditingMed] = useState<PatientMedication | null>(null);
  const { create, update } = useMedicationMutations(patientId);

  useEffect(() => {
    setLocalMeds(meds);
  }, [meds]);

  const counts = {
    Active: localMeds.filter((m) => m.status === "Active").length,
    Discontinued: localMeds.filter((m) => m.status === "Discontinued").length,
    All: localMeds.length,
  };
  const visible = filter === "All" ? localMeds : localMeds.filter((m) => m.status === filter);

  const handleAdd = (med: PatientMedication) => {
    setLocalMeds((prev) => [med, ...prev]);
    setFilter("Active");
    setIsAddOpen(false);
    const { prescription_id: _id, ...draft } = med;
    create.mutate(draft);
  };

  const handleUpdate = (med: PatientMedication) => {
    setLocalMeds((prev) =>
      prev.map((m) => (m.prescription_id === med.prescription_id ? med : m)),
    );
    setEditingMed(null);
    const { prescription_id, ...patch } = med;
    update.mutate({ medId: prescription_id, patch });
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="bg-white rounded-2xl border border-border shadow-sm px-6 py-3 flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-6 text-sm font-semibold">
          {(["Active", "Discontinued", "All"] as const).map((f) => {
            const isActive = filter === f;
            const tone =
              f === "Active"
                ? "text-risk-low"
                : f === "Discontinued"
                  ? "text-risk-high"
                  : "text-navy-900";
            return (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`relative py-1 ${isActive ? tone : "text-muted-foreground"}`}
              >
                {f} ({counts[f]})
                {isActive && (
                  <span className="absolute -bottom-1 left-0 right-0 h-0.5 bg-current rounded-full" />
                )}
              </button>
            );
          })}
        </div>
        <button
          type="button"
          onClick={() => setIsAddOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-navy-900 text-white text-sm font-semibold hover:bg-navy-800 transition"
        >
          <Plus className="w-4 h-4" /> Add Medications
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {visible.map((m) => (
          <article
            key={m.prescription_id}
            className="bg-white rounded-2xl border border-border shadow-sm p-5 flex flex-col"
          >
            <h4 className="text-base font-bold text-navy-900 mb-2">{m.name}</h4>
            <ul className="text-sm text-foreground/85 space-y-1 mb-5">
              <li>{m.dose}</li>
              <li>
                Start Date <span className="text-muted-foreground">{m.start_date}</span>
              </li>
              <li>{m.frequency}</li>
              <li>Prescribed by: {m.prescribed_by}</li>
              <li>
                Status:{" "}
                <span
                  className={
                    m.status === "Active"
                      ? "text-risk-low font-semibold"
                      : "text-risk-high font-semibold"
                  }
                >
                  {m.status}
                </span>
              </li>
            </ul>
            <button
              type="button"
              onClick={() => setEditingMed(m)}
              className="mt-auto w-full py-2 rounded-lg border border-border text-sm font-semibold text-navy-900 hover:bg-secondary transition"
            >
              Modify
            </button>
          </article>
        ))}
      </div>

      {isAddOpen && (
        <AddMedicationModal mode="add" onClose={() => setIsAddOpen(false)} onSubmit={handleAdd} />
      )}
      {editingMed && (
        <AddMedicationModal
          mode="edit"
          initial={editingMed}
          onClose={() => setEditingMed(null)}
          onSubmit={handleUpdate}
        />
      )}
    </div>
  );
}

type AddMedicationModalProps = {
  onClose: () => void;
  onSubmit: (med: PatientMedication) => void;
  mode?: "add" | "edit";
  initial?: PatientMedication;
};

function AddMedicationModal({
  onClose,
  onSubmit,
  mode = "add",
  initial,
}: AddMedicationModalProps) {
  const [initialDoseValue, initialDoseUnit] = (() => {
    if (!initial?.dose) return ["", "mg"];
    const parts = initial.dose.trim().split(/\s+/);
    return [parts[0] ?? "", parts[1] ?? "mg"];
  })();
  const [initialFrequency, initialRoute] = (() => {
    if (!initial?.frequency) return ["", ""];
    const parts = initial.frequency.split("•").map((s) => s.trim());
    return [parts[0] ?? "", parts[1] ?? ""];
  })();

  const [drugName, setDrugName] = useState(initial?.name ?? "");
  const [dose, setDose] = useState(initialDoseValue);
  const [doseUnit, setDoseUnit] = useState(initialDoseUnit);
  const [start_date, setStartDate] = useState(initial?.start_date ?? "");
  const [duration, setDuration] = useState("");
  const [durationUnit, setDurationUnit] = useState("Days");
  const [frequency, setFrequency] = useState(initialFrequency);
  const [route, setRoute] = useState(initialRoute);
  const [instructions, setInstructions] = useState("");
  const [reason, setReason] = useState("");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = drugName.trim();
    if (!trimmedName) return;

    const med: PatientMedication = {
      prescription_id: initial?.prescription_id ?? `med-${Date.now()}`,
      name: trimmedName,
      dose: dose ? `${dose} ${doseUnit}` : "—",
      start_date: start_date || new Date().toISOString().slice(0, 10),
      frequency: [frequency, route].filter(Boolean).join(" • ") || "—",
      prescribed_by: initial?.prescribed_by ?? "Dr. Jane Doe",
      status: initial?.status ?? "Active",
    };
    // Reason / instructions / duration captured for future API payload.
    void duration;
    void durationUnit;
    void instructions;
    void reason;
    onSubmit(med);
  };

  const titleText = mode === "edit" ? "Modify Medication" : "Add Medication";
  const submitText = mode === "edit" ? "Save Changes" : "Add";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-medication-title"
      className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-[6vh] bg-navy-900/50 backdrop-blur-sm animate-overlay-in overflow-y-auto"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl bg-white rounded-2xl shadow-2xl shadow-navy-900/20 ring-1 ring-navy-900/5 overflow-hidden animate-modal-drop"
      >
        <div className="relative bg-gradient-to-r from-navy-900 via-navy-800 to-teal-500 px-8 py-6">
          <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_top_right,white,transparent_60%)] pointer-events-none" />
          <div className="relative flex items-start justify-between">
            <div>
              <p className="text-[11px] uppercase tracking-[0.18em] text-teal-300 font-semibold mb-1">
                Prescription
              </p>
              <h2 id="add-medication-title" className="text-2xl font-bold text-white">
                {titleText}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="text-white/80 hover:text-white hover:bg-white/10 rounded-lg p-1.5 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="px-8 py-7 bg-gradient-to-b from-secondary/40 to-white max-h-[75vh] overflow-y-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
            <FloatingField label="Drug Name">
              <input
                type="text"
                value={drugName}
                onChange={(e) => setDrugName(e.target.value)}
                maxLength={120}
                required
                className="w-full bg-transparent outline-none text-sm font-semibold text-navy-900"
              />
            </FloatingField>

            <div className="flex items-center gap-3">
              <span className="text-[11px] uppercase tracking-wider text-navy-700/70 font-semibold w-16 shrink-0">
                Dose
              </span>
              <div className="flex-1 flex items-stretch rounded-xl border border-border bg-white overflow-hidden shadow-sm transition-all focus-within:border-teal-400 focus-within:ring-2 focus-within:ring-teal-400/20">
                <input
                  type="text"
                  value={dose}
                  placeholder="--"
                  onChange={(e) => setDose(e.target.value)}
                  maxLength={20}
                  className="flex-1 px-3 py-2.5 text-sm text-navy-900 outline-none"
                />
                <select
                  value={doseUnit}
                  onChange={(e) => setDoseUnit(e.target.value)}
                  className="bg-gradient-to-br from-navy-900 to-navy-800 text-white text-sm font-semibold px-3 outline-none cursor-pointer hover:from-navy-800 hover:to-teal-500 transition-colors"
                >
                  <option value="mg">mg</option>
                  <option value="g">g</option>
                  <option value="mcg">mcg</option>
                  <option value="ml">ml</option>
                  <option value="IU">IU</option>
                </select>
              </div>
            </div>

            <FloatingField label="Start Date">
              <input
                type="date"
                value={start_date}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full bg-transparent outline-none text-sm font-semibold text-teal-700"
              />
            </FloatingField>

            <div className="flex items-center gap-3">
              <span className="text-[11px] uppercase tracking-wider text-navy-700/70 font-semibold w-16 shrink-0">
                Duration
              </span>
              <div className="flex-1 flex items-stretch rounded-xl border border-border bg-white overflow-hidden shadow-sm transition-all focus-within:border-teal-400 focus-within:ring-2 focus-within:ring-teal-400/20">
                <input
                  type="text"
                  value={duration}
                  placeholder="--"
                  onChange={(e) => setDuration(e.target.value)}
                  maxLength={10}
                  className="flex-1 px-3 py-2.5 text-sm text-navy-900 outline-none"
                />
                <select
                  value={durationUnit}
                  onChange={(e) => setDurationUnit(e.target.value)}
                  className="bg-gradient-to-br from-navy-900 to-navy-800 text-white text-sm font-semibold px-3 outline-none cursor-pointer hover:from-navy-800 hover:to-teal-500 transition-colors"
                >
                  <option value="Days">Days</option>
                  <option value="Weeks">Weeks</option>
                  <option value="Months">Months</option>
                </select>
              </div>
            </div>

            <FloatingField label="Frequency">
              <input
                type="text"
                value={frequency}
                placeholder="--"
                onChange={(e) => setFrequency(e.target.value)}
                maxLength={60}
                className="w-full bg-transparent outline-none text-sm font-semibold text-navy-900 placeholder:text-muted-foreground/60"
              />
            </FloatingField>

            <FloatingField label="Route">
              <input
                type="text"
                value={route}
                placeholder="--"
                onChange={(e) => setRoute(e.target.value)}
                maxLength={60}
                className="w-full bg-transparent outline-none text-sm font-semibold text-navy-900 placeholder:text-muted-foreground/60"
              />
            </FloatingField>

            <div className="md:col-span-2">
              <FloatingField label="Instructions">
                <textarea
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  maxLength={500}
                  rows={2}
                  className="w-full bg-transparent outline-none text-sm font-semibold text-navy-900 resize-none"
                />
              </FloatingField>
            </div>

            <div className="md:col-span-2">
              <FloatingField label="Reason for Prescription">
                <textarea
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  maxLength={500}
                  rows={2}
                  className="w-full bg-transparent outline-none text-sm font-semibold text-navy-900 resize-none"
                />
              </FloatingField>
            </div>
          </div>

          <div className="mt-8 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 rounded-xl border border-border bg-white text-navy-900 text-sm font-semibold hover:bg-secondary transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-10 py-3 rounded-xl bg-gradient-to-r from-navy-900 to-teal-500 text-white text-base font-semibold shadow-lg shadow-navy-900/20 hover:shadow-xl hover:shadow-teal-500/30 hover:-translate-y-0.5 transition-all"
            >
              {submitText}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}