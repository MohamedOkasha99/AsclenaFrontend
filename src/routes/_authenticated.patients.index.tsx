import { useEffect, useMemo, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Bell, Search } from "lucide-react";
import Sidebar from "@/components/dashboard/Sidebar";
import UserMenu from "@/components/dashboard/UserMenu";
import PatientsTabs, { type PatientsFilter } from "@/components/patients/PatientsTabs";
import PatientsListTable, { type PatientRow } from "@/components/patients/PatientsListTable";
import PatientProfileView from "@/components/patients/PatientProfileView";
import { getPatientDetails, type PatientDetail } from "@/services/placeholderData";
import { dashboardSummaryQuery, doctorProfileQuery } from "@/lib/queries";

export const Route = createFileRoute("/_authenticated/patients/")({
  validateSearch: (search: Record<string, unknown>) => ({
    patientId: typeof search.patientId === "string" ? search.patientId : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Patients — Asclena" },
      {
        name: "description",
        content: "Browse all patients, recent visits, and high-risk cases on Asclena.",
      },
      { property: "og:title", content: "Asclena — Patients" },
      {
        property: "og:description",
        content: "Searchable patient directory with risk scoring and last-visit history.",
      },
    ],
  }),
  loader: ({ context }) => {
    void context.queryClient.ensureQueryData(doctorProfileQuery);
    void context.queryClient.ensureQueryData(dashboardSummaryQuery);
  },
  component: PatientsPage,
});

function PatientsPage() {
  const navigate = useNavigate({ from: "/patients/" });
  const { patientId: initialPatientId } = Route.useSearch();
  const { data: doctor } = useSuspenseQuery(doctorProfileQuery);
  const { data: dashboard } = useSuspenseQuery(dashboardSummaryQuery);
  const patients: PatientRow[] = useMemo(
    () =>
      dashboard.patients.map((p) => ({
        patient_id: p.patient_id,
        full_name: p.full_name,
        mrn: p.mrn,
        primary_diagnosis: p.primary_diagnosis,
        risk_level: p.risk_level,
        risk_score: p.risk_score,
        last_visit_date: p.last_visit_date,
        recent_visit: p.recent_visit,
      })),
    [dashboard.patients],
  );
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<PatientsFilter>("all");
  // Hybrid view-switch — keeps routing for the rest of the app, but flips
  // between "ListView" and "ProfileView" inside /patients per spec.
  const [view, setView] = useState<"ListView" | "ProfileView">("ListView");
  const [activePatient, setActivePatient] = useState<PatientDetail | null>(null);

  const handleSelectPatient = async (id: string) => {
    const detail = await getPatientDetails(id);
    if (detail) {
      setActivePatient(detail);
      setView("ProfileView");
    } else {
      // No detail record yet — fall back to the dedicated route.
      window.location.href = `/patients/${id}`;
    }
  };

  const handleBackToList = () => {
    setView("ListView");
    setActivePatient(null);
    void navigate({ search: (prev) => ({ ...prev, patientId: undefined }) });
  };

  // Deep-link: open ProfileView when ?patientId=… is present (e.g. from dashboard Preview).
  useEffect(() => {
    if (!initialPatientId) return;
    let active = true;
    getPatientDetails(initialPatientId).then((detail) => {
      if (!active || !detail) return;
      setActivePatient(detail);
      setView("ProfileView");
    });
    return () => {
      active = false;
    };
  }, [initialPatientId]);

  const counts = useMemo(
    () => ({
      all: patients.length,
      recent: patients.filter((p) => p.recent_visit).length,
      highRisk: patients.filter((p) => p.risk_level === "High").length,
    }),
    [patients],
  );

  const visiblePatients = useMemo(() => {
    let list = patients;
    if (filter === "recent") list = list.filter((p) => p.recent_visit);
    if (filter === "highRisk") list = list.filter((p) => p.risk_level === "High");
    const q = search.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (p) =>
          p.full_name.toLowerCase().includes(q) ||
          p.mrn.toLowerCase().includes(q) ||
          (p.primary_diagnosis ?? "").toLowerCase().includes(q),
      );
    }
    return list;
  }, [patients, filter, search]);

  return (
    <div className="flex min-h-screen bg-secondary/40">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Header band — mirrors the dashboard chrome */}
        <header className="bg-white border-b border-border h-20 flex items-center px-6 lg:px-10 gap-6">
          {view === "ListView" && (
            <h1 className="text-xl font-bold text-navy-900 shrink-0">Patients</h1>
          )}
          {view === "ProfileView" && activePatient && (
            <button
              type="button"
              onClick={handleBackToList}
              className="flex items-center gap-3 shrink-0 group"
              aria-label="Back to patients list"
            >
              <span className="text-navy-900 text-xl group-hover:-translate-x-0.5 transition-transform">←</span>
              <span className="text-xl font-bold text-navy-900 truncate">
                {activePatient.full_name.split(" ").slice(0, 2).join(" ")}
              </span>
            </button>
          )}

          <div className="flex-1 flex justify-center">
            <div className="relative w-full max-w-xl">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={view === "ListView" ? "Search by patient name or MRN" : "Search …"}
                aria-label="Search patients"
                className="w-full pl-11 pr-4 py-2.5 rounded-full bg-secondary/70 border border-transparent focus:bg-white focus:border-teal-400 focus:outline-none text-sm transition placeholder:text-muted-foreground/70"
              />
            </div>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <button
              aria-label="Notifications"
              className="relative p-2 rounded-lg hover:bg-secondary transition"
            >
              <Bell className="w-5 h-5 text-foreground/70" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-risk-high ring-2 ring-white" />
            </button>
            <UserMenu doctor={doctor} />
          </div>
        </header>

        {view === "ListView" && (
          <>
            <PatientsTabs active={filter} counts={counts} onChange={setFilter} />
            <main className="flex-1 p-6 lg:p-10">
              <PatientsListTable
                patients={visiblePatients}
                onSelect={handleSelectPatient}
              />
            </main>
          </>
        )}

        {view === "ProfileView" && activePatient && (
          <PatientProfileView patient={activePatient} onBack={handleBackToList} />
        )}
      </div>
    </div>
  );
}
