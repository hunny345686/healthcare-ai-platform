"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/features/auth/auth.context";
import type { AuthUser } from "@/features/auth/auth.api";

type UserRole = AuthUser["role"];

type RoleGuardProps = {
  allowedRoles: UserRole[];
  children: React.ReactNode;
};

const dashboardRoutes: Record<UserRole, string> = {
  PATIENT: "/dashboard",
  DOCTOR: "/doctor/dashboard",
  ADMIN: "/admin/dashboard",
};

export function RoleGuard({ allowedRoles, children }: RoleGuardProps) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;

    if (!user) {
      router.replace("/login");
      return;
    }

    if (!allowedRoles.includes(user.role)) {
      router.replace(dashboardRoutes[user.role]);
    }
  }, [user, loading, allowedRoles, router]);

  if (loading || !user || !allowedRoles.includes(user.role)) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p>Verifying your access...</p>
      </div>
    );
  }

  return <>{children}</>;
}
