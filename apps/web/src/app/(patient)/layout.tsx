import { RoleGuard } from "@/features/auth/components/role-guard";

export default function PatientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <RoleGuard allowedRoles={["PATIENT"]}>{children}</RoleGuard>;
}
