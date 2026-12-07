import { RoleGuard } from "@/features/auth/components/role-guard";

export default function DoctorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <RoleGuard allowedRoles={["DOCTOR"]}>{children}</RoleGuard>;
}
