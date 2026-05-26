import { useState, useEffect, useCallback } from 'react';
import { getTeamCalendar, deleteBooking } from '@/services/bookingService';
import { getRooms } from '@/services/roomService';
import type { Booking } from '@/types';
import { getFirebaseErrorMessage } from '@/utils/firebaseErrors';

export interface TeamBooking extends Booking {
  roomName: string;
}

interface UseTeamCalendarReturn {
  bookings: TeamBooking[];
  isLoading: boolean;
  error: string | null;
  remove: (id: string) => Promise<void>;
}

export const useTeamCalendar = (): UseTeamCalendarReturn => {
  const [bookings, setBookings] = useState<TeamBooking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const [raw, rooms] = await Promise.all([getTeamCalendar(), getRooms()]);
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
  }, []);

  const remove = useCallback(async (id: string): Promise<void> => {
    await deleteBooking(id);
    setBookings(prev => prev.filter(b => b.id !== id));
  }, []);

  return { bookings, isLoading, error, remove };
};
