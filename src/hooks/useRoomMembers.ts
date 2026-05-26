import { useState, useEffect, useCallback } from 'react';
import {
  getRoomMembers,
  addMemberByEmail,
  removeMember,
} from '@/services/memberService';
import type { RoomMember, RoomMemberRole } from '@/types';
import { getFirebaseErrorMessage } from '@/utils/firebaseErrors';

interface UseRoomMembersReturn {
  members: RoomMember[];
  isLoading: boolean;
  error: string | null;
  addMember: (email: string, role: RoomMemberRole) => Promise<void>;
  removeMemberById: (userId: string) => Promise<void>;
}

export const useRoomMembers = (roomId: string): UseRoomMembersReturn => {
  const [members, setMembers] = useState<RoomMember[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMembers = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      setMembers(await getRoomMembers(roomId));
    } catch (err) {
      setError(getFirebaseErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }, [roomId]);

  useEffect(() => {
    fetchMembers();
  }, [fetchMembers]);

  const addMember = useCallback(
    async (email: string, role: RoomMemberRole): Promise<void> => {
      const newMember = await addMemberByEmail(roomId, email, role);
      setMembers(prev => [...prev, newMember]);
    },
    [roomId],
  );

  const removeMemberById = useCallback(
    async (userId: string): Promise<void> => {
      await removeMember(roomId, userId);
      setMembers(prev => prev.filter(m => m.userId !== userId));
    },
    [roomId],
  );

  return { members, isLoading, error, addMember, removeMemberById };
};
