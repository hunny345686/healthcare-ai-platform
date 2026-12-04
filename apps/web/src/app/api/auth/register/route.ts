import { NextRequest, NextResponse } from "next/server";
import { isSameOriginRequest } from "@/lib/security/csrf";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

export async function POST(request: NextRequest) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "FORBIDDEN",
          message: "Invalid request origin",
        },
      },
      { status: 403 },
    );
  }

  try {
    if (!API_BASE_URL) {
      throw new Error("API URL is not configured");
    }

    const body = await request.json();

    const backendResponse = await fetch(`${API_BASE_URL}/auth/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
      cache: "no-store",
    });

    const result = await backendResponse.json();

    return NextResponse.json(result, {
      status: backendResponse.status,
    });
  } catch {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "INTERNAL_SERVER_ERROR",
          message: "Unable to process registration",
        },
      },
      { status: 500 },
    );
  }
}
