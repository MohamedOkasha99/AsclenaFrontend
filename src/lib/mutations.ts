/**
 * Centralised TanStack mutation hooks. Components consume these instead
 * of calling service functions directly so loading/error/success UX is
 * consistent across the app.
 */
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { loginUser, logout, registerUser } from "@/services/authService";
import {
  createMedication,
  deleteMedication,
  updateMedication,
  type MedicationDraft,
} from "@/services/medicationsService";
import { queryKeys } from "@/lib/queryKeys";
import { notifyApiError, notifySuccess } from "@/lib/notify";
import type { UUID } from "@/types/api";

export function useLogin() {
  const navigate = useNavigate();
  return useMutation({
    mutationFn: loginUser,
    onSuccess: () => {
      notifySuccess("Welcome back");
      void navigate({ to: "/dashboard" });
    },
    onError: (err) => notifyApiError(err, "Sign-in failed."),
  });
}

export function useRegister() {
  const navigate = useNavigate();
  return useMutation({
    mutationFn: registerUser,
    onSuccess: () => {
      notifySuccess("Account created");
      void navigate({ to: "/dashboard" });
    },
    onError: (err) => notifyApiError(err, "Sign-up failed."),
  });
}

export function useLogout() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: logout,
    onSettled: async () => {
      await qc.cancelQueries();
      qc.clear();
      void navigate({ to: "/login", replace: true });
    },
  });
}

export function useMedicationMutations(patientId: UUID) {
  const qc = useQueryClient();
  const invalidate = () =>
    qc.invalidateQueries({ queryKey: queryKeys.patients.medications(patientId) });

  const create = useMutation({
    mutationFn: (draft: MedicationDraft) => createMedication(patientId, draft),
    onSuccess: () => {
      notifySuccess("Medication added");
      void invalidate();
    },
    onError: (err) => notifyApiError(err, "Couldn't add medication."),
  });

  const update = useMutation({
    mutationFn: ({ medId, patch }: { medId: UUID; patch: Partial<MedicationDraft> }) =>
      updateMedication(patientId, medId, patch),
    onSuccess: () => {
      notifySuccess("Medication updated");
      void invalidate();
    },
    onError: (err) => notifyApiError(err, "Couldn't update medication."),
  });

  const remove = useMutation({
    mutationFn: (medId: UUID) => deleteMedication(patientId, medId),
    onSuccess: () => {
      notifySuccess("Medication removed");
      void invalidate();
    },
    onError: (err) => notifyApiError(err, "Couldn't remove medication."),
  });

  return { create, update, remove };
}