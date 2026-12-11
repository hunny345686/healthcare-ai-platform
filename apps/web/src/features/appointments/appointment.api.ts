import type { ApiSuccessResponse, ApiErrorResponse } from "@/lib/api/types";
import type { DoctorAvailability } from "./appointment.types";

export async function getAvailableSlots(
  doctorId: string,
  date: string,
): Promise<ApiSuccessResponse<DoctorAvailability>> {
  const params = new URLSearchParams({
    doctorId,
    date,
  });

  const response = await fetch(
    `/api/appointments/availability?${params.toString()}`,
    {
      method: "GET",
      credentials: "same-origin",
      cache: "no-store",
    },
  );

  const result: ApiSuccessResponse<DoctorAvailability> | ApiErrorResponse =
    await response.json();

  if (!response.ok || result.success === false) {
    throw new Error(
      result.success === false
        ? result.error.message
        : "Unable to retrieve available slots",
    );
  }

  return result;
}
