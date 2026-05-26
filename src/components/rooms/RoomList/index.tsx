import RoomCard from '../RoomCard';
import type { RoomListProps } from '@/interfaces/room';

const RoomCardSkeleton = () => (
  <div className="bg-white rounded-xl border border-gray-200 p-5 animate-pulse">
    <div className="flex justify-between mb-4">
      <div className="h-5 bg-gray-200 rounded w-2/3" />
      <div className="h-5 bg-gray-200 rounded w-16" />
    </div>
    <div className="space-y-2 mb-4">
      <div className="h-4 bg-gray-200 rounded w-1/2" />
      <div className="h-4 bg-gray-200 rounded w-1/3" />
    </div>
    <div className="h-3 bg-gray-200 rounded w-full mb-1" />
    <div className="h-3 bg-gray-200 rounded w-3/4 mb-4" />
    <div className="flex gap-1.5 mb-4">
      <div className="h-5 bg-gray-200 rounded w-16" />
      <div className="h-5 bg-gray-200 rounded w-12" />
    </div>
    <div className="pt-3 border-t border-gray-100 flex gap-2">
      <div className="h-7 bg-gray-200 rounded flex-1" />
      <div className="h-7 bg-gray-200 rounded flex-1" />
    </div>
  </div>
);

const RoomList = ({ rooms, isAdmin, isLoading, error, onEdit, onDelete, onLoadSamples }: RoomListProps) => {
  if (error) {
    return (
      <div className="flex items-center gap-3 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700">
        <svg className="h-5 w-5 shrink-0" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd"
            d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z"
            clipRule="evenodd" />
        </svg>
        <span className="text-sm">{error}</span>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {Array.from({ length: 6 }).map((_, i) => (
          <RoomCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (rooms.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="w-16 h-16 rounded-2xl bg-gray-100 flex items-center justify-center mb-4">
          <svg className="w-8 h-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
          </svg>
        </div>
        <h3 className="text-gray-900 font-semibold">No rooms yet</h3>
        <p className="mt-1 text-sm text-gray-400 max-w-xs">
          Click "Add Room" to create your first meeting room.
        </p>
        {onLoadSamples && (
          <button
            onClick={onLoadSamples}
            className="mt-3 text-sm text-indigo-600 hover:text-indigo-700 font-medium hover:underline"
          >
            or load sample rooms
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
      {rooms.map(room => (
        <RoomCard
          key={room.id}
          room={room}
          isAdmin={isAdmin}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
};

export default RoomList;
