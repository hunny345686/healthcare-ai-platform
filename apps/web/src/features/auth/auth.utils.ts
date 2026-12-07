import type { AuthUser } from "./auth.api";

const dashboardRoutes: Record<AuthUser["role"], string> = {
  PATIENT: "/dashboard",
  DOCTOR: "/doctor/dashboard",
  ADMIN: "/admin/dashboard",
};

export function getDashboardRoute(role: AuthUser["role"]) {
  return dashboardRoutes[role];
}
