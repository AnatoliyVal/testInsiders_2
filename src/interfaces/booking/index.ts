import type { Booking } from '@/types';

export interface CreateBookingInput {
  roomId: string;
  title: string;
  description: string | null;
  startTime: Date;
  endTime: Date;
}

export interface UpdateBookingInput {
  title: string;
  description: string | null;
  startTime: Date;
  endTime: Date;
}

export interface BookingFormValues {
  title: string;
  date: string;
  startTime: string;
  endTime: string;
  description: string;
}

export interface BookingFormProps {
  roomId: string;
  defaultDate?: string;
  existingBooking?: Booking;
  onClose: () => void;
  onSubmit: (input: CreateBookingInput) => Promise<void>;
}

export interface BookingDetailPanelProps {
  booking: Booking;
  currentUserId: string;
  isAdmin: boolean;
  onClose: () => void;
  onEdit?: (booking: Booking) => void;
  onDelete?: (id: string) => void;
  onJoin?: (booking: Booking) => Promise<void>;
  onLeave?: (booking: Booking) => Promise<void>;
  onInvite?: (bookingId: string, email: string) => Promise<void>;
}

export interface BookingScheduleProps {
  bookings: Booking[];
  isLoading: boolean;
  selectedDate: Date;
  currentUserId: string;
  isAdmin?: boolean;
  onEdit?: (booking: Booking) => void;
  onDelete?: (id: string) => void;
  onJoin?: (booking: Booking) => Promise<void>;
  onLeave?: (booking: Booking) => Promise<void>;
  onInvite?: (bookingId: string, email: string) => Promise<void>;
}
