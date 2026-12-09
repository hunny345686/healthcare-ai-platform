import { NextRequest, NextResponse } from "next/server";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

type RouteContext = {
  params: Promise<{
    doctorId: string;
  }>;
};

export async function GET(_request: NextRequest, { params }: RouteContext) {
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
    const { doctorId } = await params;

    const response = await fetch(
      `${API_BASE_URL}/doctors/${encodeURIComponent(doctorId)}`,
      {
        method: "GET",
        headers: {
          Accept: "application/json",
        },
        cache: "no-store",
      },
    );

    const result = await response.json();

    return NextResponse.json(result, {
      status: response.status,
    });
  } catch {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "DOCTOR_SERVICE_UNAVAILABLE",
          message: "Unable to retrieve doctor profile",
        },
      },
      { status: 503 },
    );
  }
}
