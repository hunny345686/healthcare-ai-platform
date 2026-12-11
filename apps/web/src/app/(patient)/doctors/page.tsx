"use client";

import { useEffect, useState } from "react";
import { getDoctors } from "@/features/doctors/doctor.api";
import type { Doctor } from "@/features/doctors/doctor.types";
import Link from "next/link";

export default function DoctorsPage() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadDoctors() {
      try {
        setLoading(true);
        setError(null);

        const result = await getDoctors();
        setDoctors(result.data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unable to load doctors");
      } finally {
        setLoading(false);
      }
    }

    void loadDoctors();
  }, []);

  if (loading) {
    return <main className="p-8">Loading doctors...</main>;
  }

  if (error) {
    return (
      <main className="p-8">
        <p className="text-red-600">{error}</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl p-8">
      <h1 className="mb-2 text-3xl font-bold">Find Doctors</h1>

      <p className="mb-8 text-gray-600">
        Browse our available doctors and find the right specialist.
      </p>

      {doctors.length === 0 ? (
        <p className="text-gray-600">No doctors are currently available.</p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {doctors.map((doctor) => (
            <Link
              key={doctor.id}
              href={`/doctors/${doctor.id}`}
              className="block"
            >
              <article
                key={doctor.id}
                className="rounded-xl border border-gray-200 p-6 shadow-sm"
              >
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 font-semibold text-blue-700">
                  {doctor.user.firstName.charAt(0)}
                  {doctor.user.lastName.charAt(0)}
                </div>

                <h2 className="text-lg font-semibold">
                  Dr. {doctor.user.firstName} {doctor.user.lastName}
                </h2>

                <p className="mt-1 text-sm text-gray-600">{doctor.specialty}</p>

                <p className="mt-3 text-xs text-gray-500">
                  Timezone: {doctor.timezone}
                </p>
              </article>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
