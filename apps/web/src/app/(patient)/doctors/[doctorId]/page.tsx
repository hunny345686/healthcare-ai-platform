"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

import { getDoctorById } from "@/features/doctors/doctor.api";
import type { Doctor } from "@/features/doctors/doctor.types";

import { getAvailableSlots } from "@/features/appointments/appointment.api";
import type {
  AppointmentSlot,
  DoctorAvailability,
} from "@/features/appointments/appointment.types";

function getLocalDateString() {
  const date = new Date();

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function formatSlotTime(isoDate: string, timezone: string) {
  return new Intl.DateTimeFormat("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: timezone,
  }).format(new Date(isoDate));
}

export default function DoctorProfilePage() {
  const params = useParams<{ doctorId: string }>();
  const doctorId = params.doctorId;

  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedDate, setSelectedDate] = useState("");
  const [availability, setAvailability] = useState<DoctorAvailability | null>(
    null,
  );
  const [availabilityLoading, setAvailabilityLoading] = useState(false);
  const [availabilityError, setAvailabilityError] = useState<string | null>(
    null,
  );
  const [selectedSlot, setSelectedSlot] = useState<AppointmentSlot | null>(
    null,
  );

  useEffect(() => {
    setSelectedDate(getLocalDateString());
  }, []);

  useEffect(() => {
    async function loadDoctor() {
      try {
        setLoading(true);
        setError(null);

        const result = await getDoctorById(doctorId);
        setDoctor(result.data);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Unable to load doctor profile",
        );
      } finally {
        setLoading(false);
      }
    }

    void loadDoctor();
  }, [doctorId]);

  useEffect(() => {
    if (!doctorId || !selectedDate) return;

    let cancelled = false;

    async function loadAvailability() {
      try {
        setAvailabilityLoading(true);
        setAvailabilityError(null);
        setAvailability(null);
        setSelectedSlot(null);

        const result = await getAvailableSlots(doctorId, selectedDate);

        if (!cancelled) {
          setAvailability(result.data);
        }
      } catch (err) {
        if (!cancelled) {
          setAvailabilityError(
            err instanceof Error
              ? err.message
              : "Unable to load available slots",
          );
        }
      } finally {
        if (!cancelled) {
          setAvailabilityLoading(false);
        }
      }
    }

    void loadAvailability();

    return () => {
      cancelled = true;
    };
  }, [doctorId, selectedDate]);

  if (loading) {
    return <main className="p-8">Loading doctor profile...</main>;
  }

  if (error || !doctor) {
    return (
      <main className="mx-auto max-w-4xl p-8">
        <p className="text-red-600">{error ?? "Doctor not found"}</p>

        <Link
          href="/doctors"
          className="mt-4 inline-block text-blue-600 hover:underline"
        >
          Back to doctors
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl p-8">
      <Link
        href="/doctors"
        className="mb-8 inline-block text-sm text-blue-600 hover:underline"
      >
        ← Back to doctors
      </Link>

      <section className="rounded-xl border border-gray-200 p-8 shadow-sm">
        <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-blue-100 text-xl font-semibold text-blue-700">
          {doctor.user.firstName.charAt(0)}
          {doctor.user.lastName.charAt(0)}
        </div>

        <h1 className="text-2xl font-bold">
          Dr. {doctor.user.firstName} {doctor.user.lastName}
        </h1>

        <p className="mt-2 text-gray-600">{doctor.specialty}</p>

        <div className="mt-6 border-t pt-6">
          <h2 className="font-semibold">Doctor information</h2>

          <p className="mt-3 text-sm text-gray-600">
            Timezone: {doctor.timezone}
          </p>
        </div>

        <div className="mt-8 border-t pt-6">
          <h2 className="text-lg font-semibold">Book an appointment</h2>

          <label
            htmlFor="appointment-date"
            className="mt-4 block text-sm font-medium"
          >
            Select appointment date
          </label>

          <input
            id="appointment-date"
            type="date"
            min={getLocalDateString()}
            value={selectedDate}
            onChange={(event) => setSelectedDate(event.target.value)}
            className="mt-2 rounded-lg border border-gray-300 px-4 py-2"
          />

          {availabilityLoading && (
            <p className="mt-4 text-sm text-gray-600">
              Loading available slots...
            </p>
          )}

          {availabilityError && (
            <p className="mt-4 text-sm text-red-600">{availabilityError}</p>
          )}

          {availability && !availabilityLoading && (
            <div className="mt-6">
              <p className="mb-3 text-sm text-gray-600">
                Available times ({availability.timezone})
              </p>

              {availability.slots.length === 0 ? (
                <p className="text-sm text-gray-600">
                  No available slots for this date.
                </p>
              ) : (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {availability.slots.map((slot) => (
                    <button
                      key={slot.startAt}
                      type="button"
                      onClick={() => setSelectedSlot(slot)}
                      aria-pressed={selectedSlot?.startAt === slot.startAt}
                      className={`rounded-lg border px-4 py-3 text-sm ${
                        selectedSlot?.startAt === slot.startAt
                          ? "border-blue-600 bg-blue-50 text-blue-700"
                          : "border-gray-300 hover:border-blue-500"
                      }`}
                    >
                      {formatSlotTime(slot.startAt, availability.timezone)}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {selectedSlot && availability && (
            <p className="mt-5 text-sm text-green-700">
              Selected time:{" "}
              {formatSlotTime(selectedSlot.startAt, availability.timezone)}
            </p>
          )}
        </div>
      </section>
    </main>
  );
}
