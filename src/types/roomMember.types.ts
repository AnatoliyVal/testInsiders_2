import { Timestamp } from 'firebase/firestore';

export type RoomMemberRole = 'admin' | 'user';

export interface RoomMember {
  id: string;
  roomId: string;
  userId: string;
  email: string;
  displayName: string;
  role: RoomMemberRole;
  addedBy: string;
  addedAt: Timestamp;
}

export type CreateRoomMemberPayload = Omit<RoomMember, 'id' | 'addedAt'>;
export type UpdateRoomMemberPayload = Pick<RoomMember, 'role'>;
