import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { Room, RoomStatus, RoomAmenity } from '@/types';

const STATUS_CONFIG: Record<RoomStatus, { label: string; className: string }> = {
  available: { label: 'Available', className: 'bg-emerald-100 text-emerald-700' },
  maintenance: { label: 'Maintenance', className: 'bg-amber-100 text-amber-700' },
  disabled: { label: 'Disabled', className: 'bg-red-100 text-red-700' },
};

const AMENITY_LABELS: Record<RoomAmenity, string> = {
  projector: 'Projector',
  whiteboard: 'Whiteboard',
  videoConferencing: 'Video',
  tv: 'TV',
  soundSystem: 'Sound',
  airConditioning: 'A/C',
};

interface RoomCardProps {
  room: Room;
  isAdmin: boolean;
  onEdit: (room: Room) => void;
  onDelete: (id: string) => void;
}

const RoomCard = ({ room, isAdmin, onEdit, onDelete }: RoomCardProps) => {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const status = STATUS_CONFIG[room.status];

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 flex flex-col gap-4 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-semibold text-gray-900 text-base leading-snug">{room.name}</h3>
        <span className={`shrink-0 text-xs font-medium px-2.5 py-0.5 rounded-full ${status.className}`}>
          {status.label}
        </span>
      </div>

      <div className="space-y-1.5 text-sm text-gray-500">
        <div className="flex items-center gap-1.5">
          <svg className="w-4 h-4 shrink-0 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          <span>{room.location}, Floor {room.floor}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <svg className="w-4 h-4 shrink-0 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          <span>Up to {room.capacity} people</span>
        </div>
      </div>

      {room.description && (
        <p className="text-xs text-gray-400 line-clamp-2">{room.description}</p>
      )}

      {room.amenities.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {room.amenities.map(a => (
            <span key={a} className="text-xs bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-md font-medium">
              {AMENITY_LABELS[a]}
            </span>
          ))}
        </div>
      )}

      <div className="mt-auto pt-3 border-t border-gray-100 space-y-2">
        <Link
          to={`/rooms/${room.id}`}
          className="flex w-full items-center justify-center gap-1.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-colors"
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          View &amp; Book
        </Link>

        {isAdmin && (
          confirmDelete ? (
            <div className="flex items-center gap-2">
              <span className="flex-1 text-xs text-gray-500">Delete this room?</span>
              <button
                onClick={() => onDelete(room.id)}
                className="text-xs font-medium text-red-600 hover:text-red-700 px-2.5 py-1 rounded-lg hover:bg-red-50 transition-colors"
              >
                Confirm
              </button>
              <button
                onClick={() => setConfirmDelete(false)}
                className="text-xs font-medium text-gray-500 hover:text-gray-700 px-2.5 py-1 rounded-lg hover:bg-gray-100 transition-colors"
              >
                Cancel
              </button>
            </div>
          ) : (
            <div className="flex gap-2">
              <button
                onClick={() => onEdit(room)}
                className="flex-1 text-xs font-medium text-indigo-600 py-1.5 rounded-lg border border-indigo-200 hover:bg-indigo-50 transition-colors"
              >
                Edit
              </button>
              <button
                onClick={() => setConfirmDelete(true)}
                className="flex-1 text-xs font-medium text-red-500 py-1.5 rounded-lg border border-red-200 hover:bg-red-50 transition-colors"
              >
                Delete
              </button>
            </div>
          )
        )}
      </div>
    </div>
  );
};

export default RoomCard;
