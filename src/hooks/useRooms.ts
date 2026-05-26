import { useState, useEffect, useCallback } from 'react';
import {
  getRooms,
  createRoom,
  updateRoom,
  deleteRoom,
  type CreateRoomInput,
} from '@/services/roomService';
import type { Room, UpdateRoomPayload } from '@/types';
import { getFirebaseErrorMessage } from '@/utils/firebaseErrors';

interface UseRoomsReturn {
  rooms: Room[];
  isLoading: boolean;
  error: string | null;
  addRoom: (input: CreateRoomInput) => Promise<void>;
  editRoom: (id: string, payload: UpdateRoomPayload) => Promise<void>;
  removeRoom: (id: string) => Promise<void>;
  refetch: () => Promise<void>;
}

export const useRooms = (): UseRoomsReturn => {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRooms = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      setRooms(await getRooms());
    } catch (err) {
      setError(getFirebaseErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRooms();
  }, [fetchRooms]);

  const addRoom = useCallback(async (input: CreateRoomInput): Promise<void> => {
    const newRoom = await createRoom(input);
    setRooms(prev => [newRoom, ...prev]);
  }, []);

  const editRoom = useCallback(async (id: string, payload: UpdateRoomPayload): Promise<void> => {
    await updateRoom(id, payload);
    setRooms(prev => prev.map(r => (r.id === id ? { ...r, ...payload } : r)));
  }, []);

  const removeRoom = useCallback(async (id: string): Promise<void> => {
    await deleteRoom(id);
    setRooms(prev => prev.filter(r => r.id !== id));
  }, []);

  return { rooms, isLoading, error, addRoom, editRoom, removeRoom, refetch: fetchRooms };
};
