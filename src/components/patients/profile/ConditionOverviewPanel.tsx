import {
  Calendar,
  Droplet,
  FileText,
  Heart,
  Pill,
  Plus,
  Scissors,
  ShieldAlert,
  TrendingUp,
  Users as UsersIcon,
} from "lucide-react";
import type { ConditionOverview } from "@/services/placeholderData";
import {
  ComingSoonPanel,
  Field,
  MetricBox,
  SectionTitle,
  Sparkline,
} from "./_shared";

export function ConditionOverviewPanel({ data }: { data?: ConditionOverview }) {
  if (!data) return <ComingSoonPanel title="Condition Overview" />;
  const riskTone =
    data.risk_level === "High"
      ? "bg-risk-high-soft text-risk-high"
      : data.risk_level === "Moderate"
        ? "bg-risk-moderate-soft text-risk-moderate"
        : "bg-risk-low-soft text-risk-low";
  return (
    <div className="flex flex-col gap-6">
      <section className="bg-white rounded-2xl border border-border shadow-sm p-5 grid grid-cols-2 lg:grid-cols-4 gap-3">
        <MetricBox icon={Calendar} label="Last Assessment Date" value={data.last_assessment_date} />
        <MetricBox icon={FileText} label="Active Cases" value={String(data.active_cases).padStart(2, "0")} />
        <MetricBox
          icon={Droplet}
          label="Risk Score"
          value={data.risk_score}
          trailing={
            <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-md ${riskTone}`}>
              {data.risk_level} Risk
            </span>
          }
          highlight={data.risk_level === "High"}
        />
        <MetricBox
          icon={TrendingUp}
          label="Improvement Trend"
          value="Improving"
          trailing={<span className="text-xs text-risk-low font-semibold">{data.improvement_trend} ↑</span>}
        />
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white rounded-2xl border border-border shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <SectionTitle icon={FileText} title="Case Summary" />
            <button className="text-xs px-3 py-1.5 rounded-md border border-border hover:bg-secondary inline-flex items-center gap-1">
              <Plus className="w-3 h-3" /> Notes
            </button>
          </div>
          <p className="text-sm text-foreground/85 leading-relaxed whitespace-pre-line">
            {data.case_summary}
          </p>
        </section>

        <section className="bg-white rounded-2xl border border-border shadow-sm p-6">
          <SectionTitle icon={FileText} title="Trend Over Time" />
          <div className="grid grid-cols-2 gap-4">
            <Sparkline />
            <Sparkline variant="b" />
          </div>
        </section>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white rounded-2xl border border-border shadow-sm p-6">
          <SectionTitle icon={FileText} title="Medical history" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field icon={Droplet} label="Diabetes Emergencies" value={data.medical_history.diabetes_emergencies} />
            <Field icon={Heart} label="chronic disease" value={data.medical_history.chronic_disease} />
            <Field icon={Scissors} label="Sugery" value={data.medical_history.surgery} />
            <Field icon={UsersIcon} label="Family disease" value={data.medical_history.family_disease} />
            <Field
              icon={Pill}
              label="Diabetes related complication"
              value={data.medical_history.diabetes_complication}
              className="sm:col-span-2"
            />
          </div>
        </section>

        <section className="bg-white rounded-2xl border border-border shadow-sm p-6">
          <SectionTitle icon={ShieldAlert} title="Safety Info" tone="danger" />
          <div className="grid grid-cols-1 gap-3">
            <Field icon={UsersIcon} label="Blood Type:" value={data.safety.blood_type} />
            <Field icon={ShieldAlert} label="ALLERGIES:" value={data.safety.allergies} />
          </div>
        </section>
      </div>
    </div>
  );
}