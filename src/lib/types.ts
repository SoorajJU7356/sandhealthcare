export interface Clinic {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  created_at?: string;
}

export interface Doctor {
  id: string;
  clinic_id: string;
  name: string;
  specialty: string | null;
  bio: string | null;
  photo_url: string | null;
  created_at?: string;
}

export interface AvailabilitySlot {
  id: string;
  doctor_id: string;
  date: string;
  start_time: string;
  end_time: string;
  is_available: boolean;
  created_at?: string;
}

export interface Booking {
  id: string;
  doctor_id: string;
  slot_id: string;
  patient_id: string;
  patient_name: string | null;
  patient_email: string | null;
  status: string;
  created_at?: string;
}
