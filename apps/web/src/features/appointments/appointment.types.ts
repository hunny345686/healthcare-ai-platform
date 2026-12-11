export type AppointmentSlot = {
  startAt: string;
  endAt: string;
};

export type DoctorAvailability = {
  doctorId: string;
  date: string;
  timezone: string;
  durationMinutes: number;
  slots: AppointmentSlot[];
};
