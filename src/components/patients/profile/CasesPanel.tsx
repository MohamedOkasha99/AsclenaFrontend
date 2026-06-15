import { useState } from "react";
import {
  Calendar,
  ChevronRight,
  CircleDot,
  Droplet,
  ExternalLink,
  FileText,
  Heart,
  Plus,
  Stethoscope,
  X,
} from "lucide-react";
import type { PatientCase } from "@/services/placeholderData";
import {
  Block,
  ComingSoonPanel,
  ImagingThumb,
  MiniMetric,
  SectionTitle,
  Sparkline,
} from "./_shared";

export function CasesPanel({ cases }: { cases: PatientCase[] }) {
  const [activeCaseId, setActiveCaseId] = useState<string | null>(cases[0]?.case_id ?? null);
  const [episodeView, setEpisodeView] = useState<
    | { mode: "view"; episode: { date: string; title: string; note: string } }
    | { mode: "add" }
    | null
  >(null);
  if (cases.length === 0) return <ComingSoonPanel title="Cases" />;
  const active = cases.find((c) => c.case_id === activeCaseId) ?? cases[0];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      <aside className="lg:col-span-3 bg-white rounded-2xl border border-border shadow-sm p-6 flex flex-col">
        <h3 className="text-base font-bold text-navy-900 mb-4">Patient Cases</h3>
        <ul className="space-y-2">
          {cases.map((c) => {
            const isActive = c.case_id === active.case_id;
            return (
              <li key={c.case_id}>
                <button
                  type="button"
                  onClick={() => setActiveCaseId(c.case_id)}
                  className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-lg text-sm font-medium transition ${
                    isActive
                      ? "bg-navy-900 text-white"
                      : "bg-secondary/60 text-foreground/80 hover:bg-secondary"
                  }`}
                >
                  <span className="truncate text-left">{c.title}</span>
                  <ChevronRight className={`w-4 h-4 shrink-0 ${isActive ? "text-white" : "text-muted-foreground"}`} />
                </button>
              </li>
            );
          })}
        </ul>
        <button className="mt-4 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-navy-900 text-white text-sm font-semibold hover:bg-navy-800 transition">
          <Plus className="w-4 h-4" /> New Case
        </button>
      </aside>

      <div className="lg:col-span-6 flex flex-col gap-4">
        <section className="grid grid-cols-2 lg:grid-cols-5 gap-3">
          <MiniMetric icon={Droplet} label="Primary Diagnosis" value={active.primary_diagnosis} />
          <MiniMetric
            icon={Droplet}
            label="Risk Score"
            value={active.risk_score}
            trailing={
              <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-risk-moderate-soft text-risk-moderate">
                {active.risk_level}
              </span>
            }
          />
          <MiniMetric
            icon={Heart}
            label="Improvement"
            value="Improving"
            trailing={<span className="text-[10px] font-semibold text-risk-low">{active.improvement_trend} ↑</span>}
          />
          <MiniMetric
            icon={CircleDot}
            label="Status"
            value={active.status}
            trailing={<span className={`w-2 h-2 rounded-full ${active.status === "Active" ? "bg-risk-low" : "bg-muted-foreground"}`} />}
          />
          <MiniMetric icon={Calendar} label="Start Date" value={active.start_date} />
        </section>

        <section className="bg-white rounded-2xl border border-border shadow-sm p-7">
          <SectionTitle icon={FileText} title="Trend Over Time" />
          <div className="grid grid-cols-2 gap-4">
            <Sparkline />
            <Sparkline variant="b" />
          </div>
        </section>

        <section className="bg-white rounded-2xl border border-border shadow-sm p-7">
          <div className="flex items-center justify-between mb-4">
            <SectionTitle icon={FileText} title="Episodes" />
            <button
              type="button"
              onClick={() => setEpisodeView({ mode: "add" })}
              aria-label="Add episode"
              className="w-7 h-7 rounded-md border border-border hover:bg-secondary inline-flex items-center justify-center"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
          <ul className="space-y-3">
            {active.episodes.map((ep, i) => (
              <li key={i} className="flex items-stretch gap-3">
                <div className="w-14 shrink-0 text-[11px] font-semibold text-muted-foreground uppercase pt-3">
                  {ep.date.split(" ")[0]}
                  <div className="text-[10px] font-normal">{ep.date.split(" ")[1]}</div>
                </div>
                <div className="flex-1 bg-secondary/40 rounded-lg px-4 py-2.5 flex items-center justify-between">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-navy-900 truncate">{ep.title}</p>
                    <p className="text-xs text-muted-foreground truncate">{ep.note}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEpisodeView({ mode: "view", episode: ep })}
                    className="text-xs px-3 py-1.5 rounded-md bg-navy-900 text-white hover:bg-navy-800 transition inline-flex items-center gap-1.5 shrink-0"
                  >
                    <ExternalLink className="w-3 h-3" /> View
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="lg:col-span-3 flex flex-col gap-4">
        <section className="bg-white rounded-2xl border border-border shadow-sm p-6">
          <div className="flex items-center justify-between mb-3">
            <SectionTitle icon={FileText} title="Case Summary" />
            <button className="text-xs px-3 py-1.5 rounded-md border border-border hover:bg-secondary inline-flex items-center gap-1">
              <Plus className="w-3 h-3" /> Notes
            </button>
          </div>
          <p className="text-sm text-foreground/85 leading-relaxed">{active.summary}</p>
          <textarea
            placeholder="Add your notes"
            className="mt-4 w-full min-h-[110px] rounded-lg border border-border bg-secondary/30 px-3 py-2 text-sm placeholder:text-muted-foreground/70 focus:border-teal-400 focus:outline-none"
          />
        </section>

        <section className="bg-white rounded-2xl border border-border shadow-sm p-6">
          <h3 className="text-sm font-bold text-navy-900 mb-3">Related Imaging results</h3>
          <div className="flex items-center gap-3 mb-3">
            <ImagingThumb />
            <ImagingThumb />
            <button className="text-xs px-2.5 py-1 rounded-md border border-border bg-white hover:bg-secondary inline-flex items-center gap-1 ml-auto">
              <ExternalLink className="w-3 h-3" /> View
            </button>
          </div>
          <div className="space-y-3">
            {active.related_medications.map((m, i) => (
              <div key={i}>
                <p className="text-xs font-semibold text-navy-900 mb-1">Related Medications</p>
                <div className="flex items-center justify-between bg-secondary/30 rounded-lg px-3 py-2">
                  <div className="text-xs text-foreground/85">
                    <p className="font-semibold">{m.name}</p>
                    <p className="text-muted-foreground">{m.sub}</p>
                  </div>
                  <button className="text-xs px-2.5 py-1 rounded-md border border-border bg-white hover:bg-secondary inline-flex items-center gap-1">
                    <ExternalLink className="w-3 h-3" /> View
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {episodeView && (
        <EpisodeDetailModal
          mode={episodeView.mode}
          episode={episodeView.mode === "view" ? episodeView.episode : undefined}
          onClose={() => setEpisodeView(null)}
        />
      )}
    </div>
  );
}

/* ============================================================== */
/* Episode Detail Modal                                            */
/* ============================================================== */

type EpisodeDraft = {
  chief_complaint: string;
  bp: string;
  hr: string;
  temp: string;
  reviewSymptoms: string;
  hip_notes: string;
  imagingOrders: string;
  orders: { name: string; status: "Pending" | "Completed" }[];
  ct_chest_result: string;
  currentMeds: string[];
  diagnosis: string;
  treatment_plan: string;
  patient_instructions: string;
  follow_up: string;
};

const BLANK_EPISODE: EpisodeDraft = {
  chief_complaint: "",
  bp: "",
  hr: "",
  temp: "",
  reviewSymptoms: "",
  hip_notes: "",
  imagingOrders: "",
  orders: [],
  ct_chest_result: "",
  currentMeds: [],
  diagnosis: "",
  treatment_plan: "",
  patient_instructions: "",
  follow_up: "",
};

const SAMPLE_EPISODE: EpisodeDraft = {
  chief_complaint: "Chest tightness resolved, here for follow-up and results",
  bp: "128/82",
  hr: "78",
  temp: "36.9 C",
  reviewSymptoms: "No Chest Pain\nNo Shortness of Breath\nNo Palpitations\nMild Fatigue",
  hip_notes:
    "Patient reports feeling much better since starting\nAspirin. No recurrence of chest pain.\nFatigue is improving",
  imagingOrders: "Chest tightness resolved, here for follow-up and results",
  orders: [
    { name: "CT Chest (contrast)", status: "Pending" },
    { name: "CBC Lab Test", status: "Completed" },
  ],
  ct_chest_result:
    "Location:\nKant Upper Lobe, Locaton (aw, 450)\nA solid, non-calcified nodule measuring approximately 8mm in maximum diameter is identified in the peripheral right upper lobe.",
  currentMeds: ["Lisinopril 20mg", "Atorvastatin 40mg"],
  diagnosis: "Atherosclerotic heart disease of native coronary artery without angina pectoris",
  treatment_plan: "Lisinopril 20mg\nAtorvastatin 40mg\nAspirin 81 mg",
  patient_instructions:
    "Continue all medications as directed. Maintain heart-healthy diet. Regular moderate exercise.",
  follow_up: "Schedule outpatient stress test next week. Follow up in clinic in 4 weeks.",
};

function EpisodeDetailModal({
  mode,
  episode,
  onClose,
}: {
  mode: "view" | "add";
  episode?: { date: string; title: string; note: string };
  onClose: () => void;
}) {
  const [data, setData] = useState<EpisodeDraft>(mode === "view" ? SAMPLE_EPISODE : BLANK_EPISODE);
  const update = <K extends keyof EpisodeDraft>(k: K, v: EpisodeDraft[K]) =>
    setData((prev) => ({ ...prev, [k]: v }));

  const title = mode === "add" ? "New Episode" : episode?.title ?? "Episode";
  const fieldClass =
    "w-full rounded-lg border border-border bg-white px-3 py-2 text-sm text-navy-900 placeholder:text-muted-foreground/70 focus:border-teal-400 focus:outline-none";

  return (
    <div className="fixed inset-0 z-50 bg-white flex flex-col overflow-hidden">
      <div className="bg-white w-full flex-1 flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-white">
          <h2 className="text-lg font-bold text-navy-900">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-8 h-8 rounded-md hover:bg-secondary inline-flex items-center justify-center text-muted-foreground"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="bg-white rounded-2xl border border-border shadow-sm p-5 space-y-5">
              <Block label="Chief Complaint">
                <textarea
                  value={data.chief_complaint}
                  onChange={(e) => update("chief_complaint", e.target.value)}
                  rows={2}
                  className={fieldClass}
                  placeholder="Describe the chief complaint"
                />
              </Block>

              <Block label="Current Vitals">
                <div className="rounded-lg border border-border overflow-hidden">
                  <div className="grid grid-cols-3 bg-secondary/60 text-xs font-semibold text-navy-900">
                    <div className="py-2 text-center">BP</div>
                    <div className="py-2 text-center">HR</div>
                    <div className="py-2 text-center">Temp</div>
                  </div>
                  <div className="grid grid-cols-3">
                    <input
                      value={data.bp}
                      onChange={(e) => update("bp", e.target.value)}
                      placeholder="—"
                      className="py-2 text-center text-sm bg-white border-t border-border outline-none focus:bg-secondary/20"
                    />
                    <input
                      value={data.hr}
                      onChange={(e) => update("hr", e.target.value)}
                      placeholder="—"
                      className="py-2 text-center text-sm bg-white border-t border-l border-border outline-none focus:bg-secondary/20"
                    />
                    <input
                      value={data.temp}
                      onChange={(e) => update("temp", e.target.value)}
                      placeholder="—"
                      className="py-2 text-center text-sm bg-white border-t border-l border-border outline-none focus:bg-secondary/20"
                    />
                  </div>
                </div>
              </Block>

              <Block label="Review of symptoms">
                <textarea
                  value={data.reviewSymptoms}
                  onChange={(e) => update("reviewSymptoms", e.target.value)}
                  rows={4}
                  className={fieldClass}
                  placeholder="One symptom per line"
                />
              </Block>

              <Block label="HIP Notes">
                <textarea
                  value={data.hip_notes}
                  onChange={(e) => update("hip_notes", e.target.value)}
                  rows={4}
                  className={fieldClass}
                  placeholder="Add HIP notes"
                />
              </Block>
            </div>

            <div className="bg-white rounded-2xl border border-border shadow-sm p-5 space-y-5">
              <Block label="Imaging and lab orders">
                <textarea
                  value={data.imagingOrders}
                  onChange={(e) => update("imagingOrders", e.target.value)}
                  rows={2}
                  className={fieldClass}
                  placeholder="Describe imaging and lab orders"
                />
              </Block>

              <Block label="Orders and results">
                {data.orders.length === 0 ? (
                  <p className="text-xs text-muted-foreground italic px-1 py-2">No orders yet.</p>
                ) : (
                  <div className="rounded-lg border border-border overflow-hidden">
                    {data.orders.map((o, i) => (
                      <div key={i} className={`grid grid-cols-2 ${i > 0 ? "border-t border-border" : ""}`}>
                        <div className="px-3 py-2 text-sm flex items-center gap-2 bg-white">
                          {o.name}
                          <ExternalLink className="w-3 h-3 text-muted-foreground" />
                        </div>
                        <div
                          className={`px-3 py-2 text-sm border-l border-border ${
                            o.status === "Pending"
                              ? "bg-amber-50 text-amber-800"
                              : "bg-emerald-50 text-emerald-800"
                          }`}
                        >
                          {o.status}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Block>

              <Block label="CT Chest Result">
                <textarea
                  value={data.ct_chest_result}
                  onChange={(e) => update("ct_chest_result", e.target.value)}
                  rows={6}
                  className={fieldClass}
                  placeholder="Imaging result details"
                />
              </Block>

              <Block label="Current Meds Review">
                {data.currentMeds.length === 0 ? (
                  <p className="text-xs text-muted-foreground italic px-1 py-2">No medications recorded.</p>
                ) : (
                  <div className="rounded-lg border border-border overflow-hidden">
                    {data.currentMeds.map((m, i) => (
                      <div
                        key={i}
                        className={`px-3 py-2 text-sm bg-white ${i > 0 ? "border-t border-border" : ""}`}
                      >
                        {m}
                      </div>
                    ))}
                  </div>
                )}
              </Block>
            </div>

            <div className="bg-white rounded-2xl border border-border shadow-sm p-5 space-y-5">
              <Block label="Diagnosis">
                <textarea
                  value={data.diagnosis}
                  onChange={(e) => update("diagnosis", e.target.value)}
                  rows={3}
                  className={fieldClass}
                  placeholder="Primary diagnosis"
                />
              </Block>

              <Block label="Treatment Plan">
                <div className="relative">
                  <textarea
                    value={data.treatment_plan}
                    onChange={(e) => update("treatment_plan", e.target.value)}
                    rows={4}
                    className={`${fieldClass} pr-24`}
                    placeholder="One medication per line"
                  />
                  <button
                    type="button"
                    className="absolute top-2 right-2 text-xs px-2.5 py-1 rounded-md border border-border bg-white hover:bg-secondary inline-flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" /> Add Med
                  </button>
                </div>
              </Block>

              <Block label="Patient Instructions">
                <textarea
                  value={data.patient_instructions}
                  onChange={(e) => update("patient_instructions", e.target.value)}
                  rows={4}
                  className={fieldClass}
                  placeholder="Instructions for the patient"
                />
              </Block>

              <Block label="Follow up">
                <textarea
                  value={data.follow_up}
                  onChange={(e) => update("follow_up", e.target.value)}
                  rows={3}
                  className={fieldClass}
                  placeholder="Follow up plan"
                />
              </Block>
            </div>
          </div>
        </div>

        <div className="bg-white border-t border-border px-6 py-3 flex items-center gap-3">
          <button
            type="button"
            className="px-5 py-2 rounded-lg border border-border bg-white text-sm font-semibold text-navy-900 hover:bg-secondary transition"
          >
            Order Lab
          </button>
          <button
            type="button"
            className="px-5 py-2 rounded-lg bg-navy-900 text-white text-sm font-semibold hover:bg-navy-800 transition inline-flex items-center gap-2"
          >
            <Stethoscope className="w-4 h-4" /> Order Imaging
          </button>
          <button
            type="button"
            onClick={onClose}
            className="ml-auto px-5 py-2 rounded-lg bg-risk-low/20 text-risk-low text-sm font-semibold hover:bg-risk-low/30 transition"
          >
            {mode === "add" ? "Save and close" : "Sign and close"}
          </button>
        </div>
      </div>
    </div>
  );
}