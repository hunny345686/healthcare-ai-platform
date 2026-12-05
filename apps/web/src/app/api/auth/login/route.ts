import { NextRequest, NextResponse } from "next/server";

import { isSameOriginRequest } from "@/lib/security/csrf";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

export async function POST(request: NextRequest) {
  try {
    if (!API_BASE_URL) {
      throw new Error("API URL is not configured");
    }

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

    const body = await request.json();

    const backendResponse = await fetch(`${API_BASE_URL}/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
      cache: "no-store",
    });

    const result = await backendResponse.json();

    if (!backendResponse.ok) {
      return NextResponse.json(result, {
        status: backendResponse.status,
      });
    }

    const response = NextResponse.json({
      success: true,
      message: result.message,
      data: {
        user: result.data.user,
      },
    });

    response.cookies.set("access_token", result.data.accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 15,
    });

    return response;
  } catch {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "INTERNAL_SERVER_ERROR",
          message: "Unable to process login request",
        },
      },
      { status: 500 },
    );
  }
}
