import type { ApiSuccessResponse } from "@/lib/api/types";
import type { Doctor } from "./doctor.types";

export async function getDoctors(): Promise<ApiSuccessResponse<Doctor[]>> {
  const response = await fetch("/api/doctors", {
    method: "GET",
    credentials: "same-origin",
    cache: "no-store",
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result?.error?.message ?? "Unable to retrieve doctors");
  }

  return result;
}

export async function getDoctorById(
  doctorId: string,
): Promise<ApiSuccessResponse<Doctor>> {
  const response = await fetch(`/api/doctors/${encodeURIComponent(doctorId)}`, {
    method: "GET",
    credentials: "same-origin",
    cache: "no-store",
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result?.error?.message ?? "Unable to retrieve doctor profile",
    );
  }

  return result;
}
