import type { Room, RoomAmenity, RoomStatus } from '@/types';

export interface RoomFormValues {
  name: string;
  description: string;
  capacity: number;
  location: string;
  floor: number;
  amenities: RoomAmenity[];
  status: RoomStatus;
  imageURL: string;
}

export interface RoomFormProps {
  room?: Room;
  onClose: () => void;
  onSubmit: (values: RoomFormValues) => Promise<void>;
}

export interface RoomListProps {
  rooms: Room[];
  isAdmin: boolean;
  isLoading: boolean;
  error: string | null;
  onEdit: (room: Room) => void;
  onDelete: (id: string) => void;
  onLoadSamples?: () => void;
}
