import { Timestamp } from 'firebase/firestore';

export type BookingStatus = 'pending' | 'approved' | 'rejected';

export interface Participant {
  userId: string;
  userName: string;
  userEmail: string;
}

export interface Booking {
  id: string;
  roomId: string;
  organizerId: string;
  userName: string;
  userEmail: string;
  title: string;
  description: string | null;
  startTime: Timestamp;
  endTime: Timestamp;
  attendeeIds: string[];
  participants: Participant[];
  status: BookingStatus;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export type CreateBookingPayload = Omit<Booking, 'id' | 'createdAt' | 'updatedAt' | 'status'>;
export type UpdateBookingPayload = Partial<
  Omit<Booking, 'id' | 'roomId' | 'organizerId' | 'createdAt'>
>;
