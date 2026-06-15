/**
 * Central query-key factory. Importing query keys from here (rather than
 * inlining `["patients", id]` across components) keeps invalidations
 * surgical and refactor-safe.
 */

export const queryKeys = {
  auth: {
    session: ["auth", "session"] as const,
  },
  doctor: {
    profile: ["doctor", "profile"] as const,
  },
  dashboard: {
    summary: ["dashboard", "summary"] as const,
  },
  patients: {
    all: ["patients"] as const,
    list: (filters?: Record<string, unknown>) =>
      ["patients", "list", filters ?? {}] as const,
    detail: (patientId: string) => ["patients", "detail", patientId] as const,
    vitals: (patientId: string, range?: string) =>
      ["patients", patientId, "vitals", range ?? "latest"] as const,
    medications: (patientId: string) =>
      ["patients", patientId, "medications"] as const,
    labs: (patientId: string) => ["patients", patientId, "labs"] as const,
    imaging: (patientId: string) => ["patients", patientId, "imaging"] as const,
  },
  ai: {
    history: (patientId: string) => ["ai", "history", patientId] as const,
    suggestedPrompts: ["ai", "suggested-prompts"] as const,
  },
} as const;