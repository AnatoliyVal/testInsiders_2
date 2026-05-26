import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth.ts';
import MainLayout from '@/components/layout/MainLayout';
import RoomList from '@/components/rooms/RoomList';
import RoomForm, { type RoomFormValues } from '@/components/rooms/RoomForm';
import { useRooms } from '@/hooks/useRooms.ts';
import type { CreateRoomInput } from '@/services/roomService.ts';
import type { Room } from '@/types';

const SAMPLE_ROOMS: CreateRoomInput[] = [
  {
    name: 'Boardroom Alpha',
    description: 'Executive conference room with panoramic city views, perfect for high-level meetings.',
    capacity: 12,
    location: 'Building A, East Wing',
    floor: 8,
    amenities: ['projector', 'videoConferencing', 'whiteboard', 'airConditioning'],
    status: 'available',
    imageURL: null,
  },
  {
    name: 'Innovation Lab',
    description: 'Creative space designed for brainstorming sessions and workshops.',
    capacity: 8,
    location: 'Building B',
    floor: 3,
    amenities: ['whiteboard', 'tv', 'airConditioning'],
    status: 'available',
    imageURL: null,
  },
  {
    name: 'Focus Room 101',
    description: 'Compact quiet room for focused work or 1-on-1 meetings.',
    capacity: 4,
    location: 'Building A, West Wing',
    floor: 1,
    amenities: ['tv'],
    status: 'available',
    imageURL: null,
  },
  {
    name: 'Training Center',
    description: 'Large hall equipped for team trainings, demos and all-hands meetings.',
    capacity: 40,
    location: 'Building C',
    floor: 2,
    amenities: ['projector', 'soundSystem', 'videoConferencing', 'airConditioning'],
    status: 'maintenance',
    imageURL: null,
  },
];

const Index = () => {
  const { rooms, isLoading, error, addRoom, editRoom, removeRoom } = useRooms();
  const { isAdmin } = useAuth();

  const [showForm, setShowForm] = useState(false);
  const [editingRoom, setEditingRoom] = useState<Room | undefined>(undefined);

  const handleOpenCreate = () => {
    setEditingRoom(undefined);
    setShowForm(true);
  };

  const handleOpenEdit = (room: Room) => {
    setEditingRoom(room);
    setShowForm(true);
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingRoom(undefined);
  };

  const handleSeedRooms = async () => {
    for (const room of SAMPLE_ROOMS) {
      await addRoom(room);
    }
  };

  const handleFormSubmit = async (values: RoomFormValues) => {
    const imageURL = values.imageURL.trim() || null;

    if (editingRoom) {
      await editRoom(editingRoom.id, { ...values, imageURL });
    } else {
      await addRoom({ ...values, imageURL });
    }

    handleCloseForm();
  };

  return (
    <MainLayout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Meeting Rooms</h1>
          <p className="mt-0.5 text-sm text-gray-500">
            {isLoading
              ? 'Loading rooms...'
              : `${rooms.length} room${rooms.length !== 1 ? 's' : ''} total`}
          </p>
        </div>

        {isAdmin && (
          <button
            onClick={handleOpenCreate}
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-sm transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add Room
          </button>
        )}
      </div>

      <RoomList
        rooms={rooms}
        isAdmin={isAdmin}
        isLoading={isLoading}
        error={error}
        onEdit={handleOpenEdit}
        onDelete={removeRoom}
        onLoadSamples={handleSeedRooms}
      />

      {showForm && (
        <RoomForm
          room={editingRoom}
          onClose={handleCloseForm}
          onSubmit={handleFormSubmit}
        />
      )}
    </MainLayout>
  );
};

export default Index;
