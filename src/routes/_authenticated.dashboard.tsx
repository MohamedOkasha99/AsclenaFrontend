import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import Sidebar from "@/components/dashboard/Sidebar";
import Header from "@/components/dashboard/Header";
import StatCards from "@/components/dashboard/StatCards";
import PatientTable from "@/components/dashboard/PatientTable";
import RiskChart from "@/components/dashboard/RiskChart";
import CriticalAlerts from "@/components/dashboard/CriticalAlerts";
import { dashboardSummaryQuery, doctorProfileQuery } from "@/lib/queries";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Your Patients — Asclena Dashboard" },
      {
        name: "description",
        content: "Live triage, risk summary and critical alerts for your patient panel.",
      },
      { property: "og:title", content: "Asclena — Doctor Dashboard" },
      {
        property: "og:description",
        content: "Real-time waiting room, risk distribution and emergency alerts.",
      },
    ],
  }),
  loader: ({ context }) => {
    void context.queryClient.ensureQueryData(doctorProfileQuery);
    void context.queryClient.ensureQueryData(dashboardSummaryQuery);
  },
  pendingComponent: Skeleton,
  errorComponent: ({ error }) => (
    <div className="flex min-h-screen items-center justify-center p-6">
      <div className="max-w-md text-center">
        <h2 className="text-lg font-bold text-navy-900 mb-1">Couldn't load dashboard</h2>
        <p className="text-sm text-muted-foreground">{error.message}</p>
      </div>
    </div>
  ),
  component: DashboardPage,
});

function DashboardPage() {
  const { data: doctor } = useSuspenseQuery(doctorProfileQuery);
  const { data } = useSuspenseQuery(dashboardSummaryQuery);
  const [search, setSearch] = useState("");

  const filteredPatients = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return data.patients;
    return data.patients.filter((p) => p.full_name.toLowerCase().includes(q));
  }, [data, search]);

  return (
    <div className="flex min-h-screen bg-secondary/40">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <Header
          doctor={doctor}
          searchQuery={search}
          onSearchChange={setSearch}
        />

        <main className="flex-1 p-6 lg:p-8">
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
            <div className="xl:col-span-9 space-y-6">
              <StatCards
                appointments={data.appointments}
                completed={data.completed}
                waiting={data.waiting}
              />
              <PatientTable
                patients={filteredPatients}
                totalCount={data.patients.length}
              />
            </div>

            <div className="xl:col-span-3 space-y-6">
              <RiskChart patients={data.patients} />
              <CriticalAlerts alerts={data.alerts} />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

function Skeleton() {
  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
      <div className="xl:col-span-9 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-28 rounded-2xl bg-white border border-border animate-pulse" />
          ))}
        </div>
        <div className="h-[480px] rounded-2xl bg-white border border-border animate-pulse" />
      </div>
      <div className="xl:col-span-3 space-y-6">
        <div className="h-72 rounded-2xl bg-white border border-border animate-pulse" />
        <div className="h-72 rounded-2xl bg-white border border-border animate-pulse" />
      </div>
    </div>
  );
}