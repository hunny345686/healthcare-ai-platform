import Link from "next/link";
import { RegisterForm } from "@/features/auth/components/register-form";

export default function RegisterPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md rounded-xl bg-white p-8 shadow-sm">
        <h1 className="mb-2 text-2xl font-bold">Create your account</h1>

        <p className="mb-8 text-gray-600">
          Register as a patient to get started.
        </p>

        <RegisterForm />

        <p className="mt-6 text-center text-sm">
          Already have an account?{" "}
          <Link href="/login" className="text-blue-600">
            Sign in
          </Link>
        </p>
      </div>
    </main>
  );
}
