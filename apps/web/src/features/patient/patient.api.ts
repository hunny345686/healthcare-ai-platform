import type { ApiSuccessResponse } from "@/lib/api/types";

export type PatientProfile = {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
};

export async function getPatientProfile(): Promise<
  ApiSuccessResponse<PatientProfile>
> {
  const response = await fetch("/api/patient/profile", {
    method: "GET",
    credentials: "same-origin",
    cache: "no-store",
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result?.error?.message ?? "Unable to retrieve patient profile",
    );
  }

  return result;
}
