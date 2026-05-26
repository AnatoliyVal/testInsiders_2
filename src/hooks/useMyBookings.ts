import { useState, useEffect, useCallback } from 'react';
import { getUserBookings, deleteBooking } from '@/services/bookingService';
import { getRooms } from '@/services/roomService';
import type { Booking } from '@/types';
import { getFirebaseErrorMessage } from '@/utils/firebaseErrors';

export interface BookingWithRoom extends Booking {
  roomName: string;
}

interface UseMyBookingsReturn {
  bookings: BookingWithRoom[];
  isLoading: boolean;
  error: string | null;
  remove: (id: string) => Promise<void>;
}

export const useMyBookings = (userId: string): UseMyBookingsReturn => {
  const [bookings, setBookings] = useState<BookingWithRoom[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) return;

    let cancelled = false;
    const load = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const [raw, rooms] = await Promise.all([
          getUserBookings(userId),
          getRooms(),
        ]);
        if (cancelled) return;
        const nameMap = new Map(rooms.map(r => [r.id, r.name]));
        setBookings(raw.map(b => ({ ...b, roomName: nameMap.get(b.roomId) ?? 'Unknown Room' })));
      } catch (err) {
        if (!cancelled) setError(getFirebaseErrorMessage(err));
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    load();
    return () => { cancelled = true; };
  }, [userId]);

  const remove = useCallback(async (id: string): Promise<void> => {
    await deleteBooking(id);
    setBookings(prev => prev.filter(b => b.id !== id));
  }, []);

  return { bookings, isLoading, error, remove };
};
