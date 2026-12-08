"use client";

import { useEffect, useState } from "react";
import {
  getPatientProfile,
  type PatientProfile,
} from "@/features/patient/patient.api";
import { LogoutButton } from "@/features/auth/components/logout-button";

export default function PatientDashboardPage() {
  const [profile, setProfile] = useState<PatientProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadProfile() {
      try {
        const result = await getPatientProfile();
        setProfile(result.data);
      } catch (error) {
        setError(
          error instanceof Error
            ? error.message
            : "Unable to load patient profile",
        );
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, []);

  if (loading) {
    return <main className="p-8">Loading your dashboard...</main>;
  }

  if (error) {
    return (
      <main className="p-8">
        <p role="alert" className="text-red-600">
          {error}
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 p-8">
      <header className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Patient Dashboard</h1>
          <p className="mt-2 text-gray-600">
            Welcome, {profile?.firstName} {profile?.lastName}
          </p>
        </div>

        <LogoutButton />
      </header>

      <section className="grid gap-6 md:grid-cols-3">
        <div className="rounded-xl bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold">Find Doctors</h2>
          <p className="mt-2 text-gray-600">
            Search for doctors and view their profiles.
          </p>
        </div>

        <div className="rounded-xl bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold">My Appointments</h2>
          <p className="mt-2 text-gray-600">
            View and manage your appointments.
          </p>
        </div>

        <div className="rounded-xl bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold">My Profile</h2>
          <p className="mt-2 text-gray-600">
            View your patient account information.
          </p>
        </div>
      </section>
    </main>
  );
}
