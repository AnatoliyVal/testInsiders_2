import { Timestamp } from 'firebase/firestore';

export type RoomStatus = 'available' | 'maintenance' | 'disabled';

export type RoomAmenity =
  | 'projector'
  | 'whiteboard'
  | 'videoConferencing'
  | 'tv'
  | 'soundSystem'
  | 'airConditioning';

export interface Room {
  id: string;
  name: string;
  description: string;
  capacity: number;
  location: string;
  floor: number;
  amenities: RoomAmenity[];
  status: RoomStatus;
  imageURL: string | null;
  createdBy: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export type CreateRoomPayload = Omit<Room, 'id' | 'createdAt' | 'updatedAt'>;
export type UpdateRoomPayload = Partial<Omit<Room, 'id' | 'createdAt' | 'createdBy'>>;
