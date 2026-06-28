export type Clinic = {
  id: string;
  name: string;
  slug: string;
};

export type Doctor = {
  id: string;
  clinic_id: string;
  name: string;
  specialty: string | null;
};

export type AvailabilitySlot = {
  id: string;
  doctor_id: string;
  date: string;
  start_time: string;
  end_time: string;
  is_available: boolean;
};

export type Booking = {
  id: string;
  doctor_id: string;
  slot_id: string;
  patient_id: string;
  patient_name: string | null;
  patient_email: string | null;
  status: string;
  created_at: string;
};
