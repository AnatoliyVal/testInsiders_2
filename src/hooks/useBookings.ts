import { useState, useCallback } from 'react';
import {
  getBookingsByRoom,
  addBooking,
  updateBooking as serviceUpdate,
  deleteBooking,
  joinBooking as serviceJoin,
  leaveBooking as serviceLeave,
  inviteUserToBooking as serviceInvite,
  type CreateBookingInput,
  type UpdateBookingInput,
} from '@/services/bookingService';
import { Timestamp } from 'firebase/firestore';
import { useAuth } from '@/hooks/useAuth';
import type { Booking, Participant } from '@/types';
import { getFirebaseErrorMessage } from '@/utils/firebaseErrors';

interface UseBookingsReturn {
  bookings: Booking[];
  isLoading: boolean;
  error: string | null;
  fetchBookings: (roomId: string, date: Date) => Promise<void>;
  createBooking: (input: CreateBookingInput) => Promise<void>;
  removeBooking: (id: string) => Promise<void>;
  editBooking:    (booking: Booking, input: UpdateBookingInput) => Promise<void>;
  inviteToBooking: (bookingId: string, email: string) => Promise<void>;
  joinBooking:    (booking: Booking) => Promise<void>;
  leaveBooking:   (booking: Booking) => Promise<void>;
}

export const useBookings = (isAdmin: boolean): UseBookingsReturn => {
  const { currentUser } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchBookings = useCallback(async (roomId: string, date: Date) => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await getBookingsByRoom(roomId, date);
      setBookings(data);
    } catch (err) {
      setError(getFirebaseErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }, []);

  const createBooking = useCallback(async (input: CreateBookingInput): Promise<void> => {
    const newBooking = await addBooking(input, isAdmin);
    setBookings(prev =>
      [...prev, newBooking].sort(
        (a, b) => a.startTime.toDate().getTime() - b.startTime.toDate().getTime(),
      ),
    );
  }, [isAdmin]);

  const removeBooking = useCallback(async (id: string): Promise<void> => {
    await deleteBooking(id);
    setBookings(prev => prev.filter(b => b.id !== id));
  }, []);

  const editBooking = useCallback(async (booking: Booking, input: UpdateBookingInput): Promise<void> => {
    await serviceUpdate(booking.id, booking.roomId, input);
    setBookings(prev => prev.map(b =>
      b.id === booking.id
        ? {
            ...b,
            title: input.title,
            description: input.description,
            startTime: Timestamp.fromDate(input.startTime),
            endTime:   Timestamp.fromDate(input.endTime),
          }
        : b,
    ));
  }, []);

  const joinBooking = useCallback(async (booking: Booking): Promise<void> => {
    if (!currentUser) return;
    const participant: Participant = {
      userId: currentUser.uid,
      userName: currentUser.displayName ?? currentUser.email ?? 'User',
      userEmail: currentUser.email ?? '',
    };
    await serviceJoin(booking.id, participant);
    setBookings(prev => prev.map(b =>
      b.id === booking.id
        ? { ...b, participants: [...(b.participants ?? []), participant] }
        : b,
    ));
  }, [currentUser]);

  const leaveBooking = useCallback(async (booking: Booking): Promise<void> => {
    if (!currentUser) return;
    const participant: Participant = {
      userId: currentUser.uid,
      userName: currentUser.displayName ?? currentUser.email ?? 'User',
      userEmail: currentUser.email ?? '',
    };
    await serviceLeave(booking.id, participant);
    setBookings(prev => prev.map(b =>
      b.id === booking.id
        ? { ...b, participants: (b.participants ?? []).filter(p => p.userId !== currentUser.uid) }
        : b,
    ));
  }, [currentUser]);

  const inviteToBooking = useCallback(async (bookingId: string, email: string): Promise<void> => {
    const participant = await serviceInvite(bookingId, email);
    setBookings(prev => prev.map(b =>
      b.id === bookingId
        ? {
            ...b,
            participants: [...(b.participants ?? []), participant],
            attendeeIds:  [...(b.attendeeIds  ?? []), participant.userId],
          }
        : b,
    ));
  }, []);

  return { bookings, isLoading, error, fetchBookings, createBooking, removeBooking, editBooking, inviteToBooking, joinBooking, leaveBooking };
};
