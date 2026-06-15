import { useState } from "react";
import { createFileRoute, useParams } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import Sidebar from "@/components/dashboard/Sidebar";
import UserMenu from "@/components/dashboard/UserMenu";
import { Bell } from "lucide-react";
import PatientHeader from "@/components/patient/PatientHeader";
import PatientTabs, { type PatientTabKey } from "@/components/patient/PatientTabs";
import ChatHistoryList from "@/components/asclena/ChatHistoryList";
import AsclenaChat from "@/components/asclena/AsclenaChat";
import {
  aiChatHistoryQuery,
  dashboardSummaryQuery,
  doctorProfileQuery,
} from "@/lib/queries";

export const Route = createFileRoute("/_authenticated/patients/$patientId")({
  head: () => ({
    meta: [
      { title: "Patient — Asclena AI" },
      {
        name: "description",
        content:
          "Patient overview with Asclena AI chat for clinical decision support.",
      },
    ],
  }),
  loader: ({ context, params }) => {
    void context.queryClient.ensureQueryData(doctorProfileQuery);
    void context.queryClient.ensureQueryData(dashboardSummaryQuery);
    void context.queryClient.ensureQueryData(aiChatHistoryQuery(params.patientId));
  },
  component: PatientDetailPage,
});

function PatientDetailPage() {
  const { patientId } = useParams({ from: "/_authenticated/patients/$patientId" });
  const [tab, setTab] = useState<PatientTabKey>("asclena");
  const { data: doctor } = useSuspenseQuery(doctorProfileQuery);
  const { data: dashboard } = useSuspenseQuery(dashboardSummaryQuery);
  const { data: history } = useSuspenseQuery(aiChatHistoryQuery(patientId));
  const patientName =
    dashboard.patients.find((p) => p.patient_id === patientId)?.full_name ?? "Patient";
  const [activeChatId, setActiveChatId] = useState<string | null>(history[0]?.id ?? null);

  return (
    <div className="flex min-h-screen bg-secondary/40">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar — mirrors dashboard Header but with patient title */}
        <header className="bg-white border-b border-border h-20 flex items-center px-6 lg:px-10 gap-6">
          <PatientHeader patientName={patientName} />

          <div className="flex-1 flex justify-center">
            <div className="relative w-full max-w-xl">
              <input
                type="text"
                placeholder="Search …"
                aria-label="Search"
                className="w-full pl-11 pr-4 py-2.5 rounded-full bg-secondary/70 border border-transparent focus:bg-white focus:border-teal-400 focus:outline-none text-sm transition placeholder:text-muted-foreground/70"
              />
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
                🔍
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <button
              aria-label="Notifications"
              className="relative p-2 rounded-lg hover:bg-secondary transition"
            >
              <Bell className="w-5 h-5 text-foreground/70" />
            </button>
            <UserMenu doctor={doctor} />
          </div>
        </header>

        <PatientTabs active={tab} onChange={setTab} />

        <main className="flex-1 p-6 lg:p-8">
          {tab === "asclena" ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-full">
              <div className="lg:col-span-4 xl:col-span-3">
                <ChatHistoryList
                  items={history}
                  activeId={activeChatId}
                  onSelect={setActiveChatId}
                />
              </div>
              <div className="lg:col-span-8 xl:col-span-9">
                <AsclenaChat patientId={patientId} patientName={patientName} />
              </div>
            </div>
          ) : (
            <PlaceholderPanel tab={tab} />
          )}
        </main>
      </div>
    </div>
  );
}

function PlaceholderPanel({ tab }: { tab: PatientTabKey }) {
  const labels: Record<PatientTabKey, string> = {
    profile: "Patient Profile",
    condition: "Condition Overview",
    cases: "Cases",
    medications: "Medications",
    labs: "Lab results",
    imaging: "Imaging History",
    asclena: "Asclena AI",
  };
  return (
    <div className="bg-white rounded-2xl border border-border shadow-sm p-12 text-center">
      <h2 className="text-lg font-bold text-navy-900 mb-2">{labels[tab]}</h2>
      <p className="text-sm text-muted-foreground">
        This section is coming soon.
      </p>
    </div>
  );
}
