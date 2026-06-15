/**
 * Shared primitives used across PatientProfileView tabs.
 * Keep this file tiny and dependency-free so every tab can import safely.
 */
import { ChevronDown, FileText, Image as ImageIcon, Stethoscope, type LucideIcon } from "lucide-react";

export function Vital({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-lg font-bold text-navy-900 leading-tight">{value}</p>
      <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
    </div>
  );
}

export function SectionTitle({
  icon: Icon,
  title,
  tone = "default",
}: {
  icon: LucideIcon;
  title: string;
  tone?: "default" | "danger";
}) {
  return (
    <div className="flex items-center gap-2 mb-5">
      <Icon className={`w-5 h-5 ${tone === "danger" ? "text-risk-high" : "text-navy-900"}`} />
      <h3 className={`font-bold ${tone === "danger" ? "text-risk-high" : "text-navy-900"}`}>
        {title}
      </h3>
    </div>
  );
}

export function Field({
  icon: Icon,
  label,
  value,
  className = "",
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  className?: string;
}) {
  return (
    <div className={`relative rounded-xl border border-border bg-white px-4 pt-3.5 pb-2.5 ${className}`}>
      <div className="flex items-start gap-3">
        <Icon className="w-4 h-4 text-muted-foreground/70 mt-0.5 shrink-0" />
        <div className="min-w-0 flex-1">
          <p className="text-[11px] text-muted-foreground/80 leading-tight">{label}</p>
          <p className="text-sm font-semibold text-navy-900 truncate">{value}</p>
        </div>
      </div>
    </div>
  );
}

export function MetricBox({
  icon: Icon,
  label,
  value,
  trailing,
  highlight,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  trailing?: React.ReactNode;
  highlight?: boolean;
}) {
  return (
    <div
      className={`rounded-xl border px-4 py-3 ${
        highlight ? "border-risk-high/30 bg-risk-high-soft/40" : "border-border bg-white"
      }`}
    >
      <div className="flex items-center gap-2 text-muted-foreground/80 text-[11px] mb-1">
        <Icon className="w-3.5 h-3.5" />
        {label}
      </div>
      <div className="flex items-center gap-2">
        <p className="text-base font-bold text-navy-900">{value}</p>
        {trailing}
      </div>
    </div>
  );
}

export function MiniMetric({
  icon: Icon,
  label,
  value,
  trailing,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  trailing?: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-border bg-white px-3 py-2.5">
      <div className="flex items-center gap-1.5 text-muted-foreground/80 text-[10px] mb-1">
        <Icon className="w-3 h-3" />
        <span className="truncate">{label}</span>
      </div>
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-bold text-navy-900 truncate">{value}</p>
        {trailing}
      </div>
    </div>
  );
}

export function Sparkline({ variant = "a" }: { variant?: "a" | "b" }) {
  const path =
    variant === "a"
      ? "M0 30 Q15 20 30 26 T60 18 T90 28 T120 12 T150 22"
      : "M0 24 Q20 14 40 22 T80 18 T120 24 T150 16";
  return (
    <div>
      <svg viewBox="0 0 150 40" className="w-full h-20" fill="none">
        <path d={path} stroke="var(--color-navy-900)" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <div className="flex justify-between text-[10px] text-muted-foreground/70 px-1">
        <span>1</span>
        <span>2</span>
        <span>3</span>
        <span>4</span>
        <span>5</span>
      </div>
      <p className="text-[10px] text-muted-foreground text-center mt-1">Month</p>
    </div>
  );
}

export function ImagingThumb() {
  return (
    <div className="w-16 h-12 rounded-md bg-navy-900/90 flex items-center justify-center text-white/60">
      <ImageIcon className="w-5 h-5" />
    </div>
  );
}

export function Block({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-sm font-semibold text-navy-900 mb-2">{label}</p>
      {children}
    </div>
  );
}

export function DateField({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="relative inline-flex items-center rounded-lg border border-border bg-white px-3 py-1.5 gap-2">
      <input
        type="date"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="text-sm text-navy-900 outline-none bg-transparent appearance-none [&::-webkit-calendar-picker-indicator]:hidden"
      />
      <ChevronDown className="w-3.5 h-3.5 text-muted-foreground pointer-events-none" />
    </div>
  );
}

export function FloatingField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="relative rounded-xl border border-border bg-white px-4 pt-5 pb-2.5 shadow-sm transition-all focus-within:border-teal-400 focus-within:ring-2 focus-within:ring-teal-400/20 focus-within:shadow-md hover:border-teal-300/70">
      <p className="text-[11px] uppercase tracking-wider text-navy-700/70 font-semibold leading-tight mb-1">
        {label}
      </p>
      {children}
    </div>
  );
}

export function ComingSoonPanel({ title }: { title: string }) {
  return (
    <div className="bg-white rounded-2xl border border-border shadow-sm p-12 text-center">
      <h2 className="text-lg font-bold text-navy-900 mb-2">{title}</h2>
      <p className="text-sm text-muted-foreground">This section is coming soon.</p>
    </div>
  );
}

export function ProfileActionBar({ onClose }: { onClose: () => void }) {
  return (
    <div className="sticky bottom-0 left-0 right-0 bg-white border-t border-border px-6 lg:px-10 py-3 flex items-center gap-3 shadow-[0_-4px_12px_-8px_rgba(0,0,0,0.15)]">
      <button className="px-5 py-2 rounded-lg border border-border bg-white text-sm font-semibold text-navy-900 hover:bg-secondary transition">
        Order Lab
      </button>
      <button className="px-5 py-2 rounded-lg bg-navy-900 text-white text-sm font-semibold hover:bg-navy-800 transition inline-flex items-center gap-2">
        <Stethoscope className="w-4 h-4" /> Order Imaging
      </button>
      <button
        type="button"
        onClick={onClose}
        className="ml-auto px-5 py-2 rounded-lg bg-risk-low/20 text-risk-low text-sm font-semibold hover:bg-risk-low/30 transition"
      >
        Sign and close
      </button>
    </div>
  );
}

// Re-export a generic icon constant for files needing fallback typing.
export const DefaultSectionIcon = FileText;