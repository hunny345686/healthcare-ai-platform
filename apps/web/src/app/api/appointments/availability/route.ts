import { NextRequest, NextResponse } from "next/server";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

export async function GET(request: NextRequest) {
  if (!API_BASE_URL) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "CONFIGURATION_ERROR",
          message: "API URL is not configured",
        },
      },
      { status: 500 },
    );
  }

  try {
    const { searchParams } = request.nextUrl;

    const doctorId = searchParams.get("doctorId");
    const date = searchParams.get("date");

    if (!doctorId || !date) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "VALIDATION_ERROR",
            message: "Doctor ID and date are required",
          },
        },
        { status: 400 },
      );
    }

    const backendUrl = new URL(`${API_BASE_URL}/appointments/availability`);

    backendUrl.searchParams.set("doctorId", doctorId);
    backendUrl.searchParams.set("date", date);

    const response = await fetch(backendUrl, {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
      cache: "no-store",
    });

    const result = await response.json();

    return NextResponse.json(result, {
      status: response.status,
    });
  } catch {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "APPOINTMENT_SERVICE_UNAVAILABLE",
          message: "Unable to retrieve appointment availability",
        },
      },
      { status: 503 },
    );
  }
}
