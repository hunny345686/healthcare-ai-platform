import { LoginForm } from "@/app/features/auth/components/login-form";

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md rounded-xl bg-white p-8 shadow-sm">
        <h1 className="mb-2 text-2xl font-bold">Welcome back</h1>

        <p className="mb-8 text-gray-600">
          Sign in to your healthcare account.
        </p>

        <LoginForm />
      </div>
    </main>
  );
}
