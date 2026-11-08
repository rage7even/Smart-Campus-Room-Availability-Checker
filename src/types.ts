export interface Booking {
  id: string;
  start: number;
  end: number;
  title: string;
  bookedBy: string;
}

export interface Room {
  id: string;
  name: string;
  building: string;
  capacity: number;
  features: string[];
  blocked: boolean;
  blockedReason?: string;
  bookings: Booking[];
}

export type ValidationResult =
  | { valid: true }
  | { valid: false; reason: string };
