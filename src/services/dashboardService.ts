/**
 * Dashboard rollup endpoint. Backend should pre-join the latest
 * Episode/Triage/RiskPrediction rows so the client renders without
 * extra fanout queries.
 *
 *   GET /dashboard/summary
 *
 * Falls back to placeholder data when VITE_API_BASE_URL is unset.
 */
import { api } from "@/lib/api";
import type { DashboardSummary } from "@/types/api";
import { getDashboardData } from "@/services/placeholderData";

const EMPTY_SUMMARY: DashboardSummary = {
  appointments: 0,
  completed: 0,
  waiting: 0,
  patients: [],
  alerts: [],
};

const USE_MOCK = !import.meta.env.VITE_API_BASE_URL;

export async function getDashboardSummary(): Promise<DashboardSummary> {
  if (USE_MOCK) {
    return (await getDashboardData()) as unknown as DashboardSummary;
  }
  try {
    return await api.get<DashboardSummary>("/dashboard/summary");
  } catch (err) {
    console.warn("[dashboardService] /dashboard/summary failed, returning empty summary", err);
    return EMPTY_SUMMARY;
  }
}

export async function getCriticalAlerts() {
  if (USE_MOCK) {
    const data = await getDashboardData();
    return data.alerts;
  }
  return api.get<DashboardSummary["alerts"]>("/dashboard/alerts");
}

export async function getRiskTrend(range: "7d" | "30d" | "90d" = "30d") {
  if (USE_MOCK) return [];
  return api.get<Array<{ date: string; high: number; moderate: number; low: number }>>(
    "/dashboard/risk-trend",
    { query: { range } },
  );
}