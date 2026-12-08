import { NextRequest, NextResponse } from "next/server";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

type UserRole = "PATIENT" | "DOCTOR" | "ADMIN";

const dashboardRoutes: Record<UserRole, string> = {
  PATIENT: "/dashboard",
  DOCTOR: "/doctor/dashboard",
  ADMIN: "/admin/dashboard",
};

const protectedRoutes: {
  path: string;
  role: UserRole;
}[] = [
  { path: "/dashboard", role: "PATIENT" },
  { path: "/doctor/dashboard", role: "DOCTOR" },
  { path: "/admin/dashboard", role: "ADMIN" },
];

function isUserRole(value: unknown): value is UserRole {
  return value === "PATIENT" || value === "DOCTOR" || value === "ADMIN";
}

function clearAuthCookie(response: NextResponse) {
  response.cookies.set("access_token", "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });

  return response;
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const protectedRoute = protectedRoutes.find(
    (route) => pathname === route.path || pathname.startsWith(`${route.path}/`),
  );

  const isAuthRoute =
    pathname === "/login" ||
    pathname.startsWith("/login/") ||
    pathname === "/register" ||
    pathname.startsWith("/register/");

  if (!protectedRoute && !isAuthRoute) {
    return NextResponse.next();
  }

  const accessToken = request.cookies.get("access_token")?.value;

  if (!accessToken) {
    return isAuthRoute
      ? NextResponse.next()
      : NextResponse.redirect(new URL("/login", request.url));
  }

  if (!API_BASE_URL) {
    return NextResponse.json(
      { error: "Authentication service is not configured" },
      { status: 503 },
    );
  }

  try {
    const response = await fetch(`${API_BASE_URL}/auth/me`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
      cache: "no-store",
    });

    if (response.status === 401) {
      const redirect = isAuthRoute
        ? NextResponse.next()
        : NextResponse.redirect(new URL("/login", request.url));

      return clearAuthCookie(redirect);
    }

    if (!response.ok) {
      return NextResponse.json(
        { error: "Unable to verify authentication" },
        { status: 503 },
      );
    }

    const result: unknown = await response.json();

    const userRole = (
      result as {
        data?: {
          user?: {
            role?: unknown;
          };
        };
      }
    )?.data?.user?.role;

    if (!isUserRole(userRole)) {
      return NextResponse.json(
        { error: "Invalid authentication response" },
        { status: 503 },
      );
    }

    if (isAuthRoute) {
      return NextResponse.redirect(
        new URL(dashboardRoutes[userRole], request.url),
      );
    }

    if (protectedRoute && userRole !== protectedRoute.role) {
      return NextResponse.redirect(
        new URL(dashboardRoutes[userRole], request.url),
      );
    }

    return NextResponse.next();
  } catch {
    return NextResponse.json(
      { error: "Authentication service unavailable" },
      { status: 503 },
    );
  }
}

export const config = {
  matcher: [
    "/login/:path*",
    "/register/:path*",
    "/dashboard/:path*",
    "/doctor/dashboard/:path*",
    "/admin/dashboard/:path*",
  ],
};
