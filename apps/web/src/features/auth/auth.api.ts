import type { ApiSuccessResponse } from "@/lib/api/types";

export type LoginInput = {
  email: string;
  password: string;
};

export type AuthUser = {
  sub: string;
  role: "PATIENT" | "DOCTOR" | "ADMIN";
};

export type LoginResponse = {
  user: {
    id: string;
    email: string;
    role: "PATIENT" | "DOCTOR" | "ADMIN";
  };
};

export async function login(
  input: LoginInput,
): Promise<ApiSuccessResponse<LoginResponse>> {
  const response = await fetch("/api/auth/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "same-origin",
    body: JSON.stringify(input),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result?.error?.message ?? "Login failed");
  }

  return result;
}

export async function logout(): Promise<void> {
  const response = await fetch("/api/auth/logout", {
    method: "POST",
    credentials: "same-origin",
  });

  if (!response.ok) {
    throw new Error("Logout failed");
  }
}

export async function getCurrentUser(): Promise<AuthUser> {
  const response = await fetch("/api/auth/me", {
    method: "GET",
    credentials: "same-origin",
    cache: "no-store",
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result?.error?.message ?? "Session verification failed");
  }

  return result.data.user;
}

export type RegisterInput = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
};

export type RegisterResponse = {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
};

export async function register(
  input: RegisterInput,
): Promise<ApiSuccessResponse<RegisterResponse>> {
  const response = await fetch("/api/auth/register", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "same-origin",
    body: JSON.stringify(input),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result?.error?.message ?? "Registration failed");
  }

  return result;
}
