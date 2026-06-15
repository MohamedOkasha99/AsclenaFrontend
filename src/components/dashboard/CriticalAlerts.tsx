import { AlertTriangle, ExternalLink } from "lucide-react";

type Alert = {
  alert_id: string;
  patient_name: string;
  reason: string;
  time_ago: string;
};

type Props = { alerts: Alert[] };

/**
 * Highlights the "Very High Risk" phrase inside the reason copy, mirroring
 * the way clinical alerts emphasise severity in the mockup.
 */
function highlightRisk(text: string) {
  const parts = text.split(/(Very High Risk|High Risk|Moderate)/g);
  return parts.map((p, i) => {
    if (p === "Very High Risk" || p === "High Risk") {
      return (
        <span key={i} className="text-risk-high font-semibold">
          {p}
        </span>
      );
    }
    if (p === "Moderate") {
      return (
        <span key={i} className="text-risk-moderate font-semibold">
          {p}
        </span>
      );
    }
    return <span key={i}>{p}</span>;
  });
}

export default function CriticalAlerts({ alerts }: Props) {
  return (
    <section className="bg-white rounded-2xl border border-border shadow-sm overflow-hidden flex flex-col">
      {/* Red accent top bar */}
      <div className="h-1.5 bg-risk-high" />

      <div className="px-5 pt-4 pb-3 flex items-center gap-2">
        <h3 className="text-base font-bold text-navy-900">Critical Alerts</h3>
        <AlertTriangle className="w-4 h-4 text-risk-moderate" />
        <span className="ml-auto text-xs font-bold text-risk-high tabular-nums bg-risk-high-soft px-2 py-0.5 rounded-full">
          {alerts.length}
        </span>
      </div>

      <ul className="px-4 pb-4 space-y-3 overflow-y-auto">
        {alerts.length === 0 && (
          <li className="px-2 py-12 text-center text-sm text-muted-foreground">
            No critical alerts.
          </li>
        )}
        {alerts.map((a) => (
          <li
            key={a.alert_id}
            className="flex items-start gap-3 px-3 py-3 rounded-xl border border-border/70 bg-white hover:bg-secondary/30 transition"
          >
            <div className="flex-1 min-w-0">
              <p className="text-sm leading-snug">
                <span className="font-bold text-navy-900">{a.patient_name}:</span>{" "}
                <span className="text-foreground/80">{highlightRisk(a.reason)}</span>
              </p>
              <p className="text-[11px] text-muted-foreground mt-1">{a.time_ago}</p>
            </div>
            <button
              type="button"
              className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-border text-xs font-semibold text-navy-900 hover:bg-secondary transition"
            >
              <ExternalLink className="w-3 h-3" />
              View
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}