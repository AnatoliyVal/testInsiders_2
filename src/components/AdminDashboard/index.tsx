import { useState, useEffect } from 'react';
import {
  getPendingBookings,
  updateBookingStatus,
  deleteBooking,
} from '@/services/bookingService';
import { getRooms } from '@/services/roomService';
import type { Booking } from '@/types';
import { getFirebaseErrorMessage } from '@/utils/firebaseErrors';

const fmt = (d: Date): string =>
  d.toLocaleString('uk-UA', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });

interface BookingCardProps {
  booking: Booking;
  roomName: string;
  onApprove: (id: string) => Promise<void>;
  onReject: (id: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  isProcessing: boolean;
}

const BookingCard = ({ booking, roomName, onApprove, onReject, onDelete, isProcessing }: BookingCardProps) => {
  const start = booking.startTime.toDate();
  const end = booking.endTime.toDate();

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-3 hover:shadow-sm transition-shadow">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-semibold text-gray-900 truncate">{booking.title}</h3>
          <p className="text-xs text-indigo-600 font-medium mt-0.5 truncate">{roomName}</p>
        </div>
        <span className="shrink-0 text-xs font-semibold bg-amber-100 text-amber-700 px-2.5 py-0.5 rounded-full">
          Очікує
        </span>
      </div>

      <div className="flex items-center gap-2.5 p-2.5 rounded-lg bg-gray-50 border border-gray-100">
        <div className="w-7 h-7 rounded-full bg-indigo-100 flex items-center justify-center shrink-0">
          <span className="text-xs font-bold text-indigo-600">
            {booking.userName.charAt(0).toUpperCase()}
          </span>
        </div>
        <div className="min-w-0">
          <p className="text-xs font-semibold text-gray-800 truncate">{booking.userName}</p>
          <p className="text-[11px] text-gray-500 truncate">{booking.userEmail}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 text-xs text-gray-500">
        <div className="flex items-center gap-1.5 col-span-2">
          <svg className="w-3.5 h-3.5 text-gray-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <span>{fmt(start)}</span>
          <span className="text-gray-300">–</span>
          <span>{end.toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit' })}</span>
        </div>
        {booking.description && (
          <div className="col-span-2 flex items-start gap-1.5">
            <svg className="w-3.5 h-3.5 text-gray-400 shrink-0 mt-px" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M4 6h16M4 12h16M4 18h7" />
            </svg>
            <span className="line-clamp-2">{booking.description}</span>
          </div>
        )}
      </div>

      <div className="flex gap-2 pt-1">
        <button
          onClick={() => onApprove(booking.id)}
          disabled={isProcessing}
          className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-semibold transition-colors disabled:opacity-50"
        >
          {isProcessing ? (
            <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
          ) : (
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
            </svg>
          )}
          Підтвердити
        </button>
        <button
          onClick={() => onReject(booking.id)}
          disabled={isProcessing}
          className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-red-500 hover:bg-red-600 text-white text-xs font-semibold transition-colors disabled:opacity-50"
        >
          {isProcessing ? (
            <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
          ) : (
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
            </svg>
          )}
          Відхилити
        </button>
      </div>
      <button
        onClick={() => onDelete(booking.id)}
        disabled={isProcessing}
        className="w-full flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 text-[11px] font-semibold transition-colors disabled:opacity-50"
      >
        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
        </svg>
        Видалити заявку
      </button>
    </div>
  );
};

const Index = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [roomNames, setRoomNames] = useState<Map<string, string>>(new Map());
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [processingId, setProcessingId] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const [pending, allRooms] = await Promise.all([
          getPendingBookings(),
          getRooms(),
        ]);
        setBookings(pending);
        setRoomNames(new Map(allRooms.map(r => [r.id, r.name])));
      } catch (err) {
        setError(getFirebaseErrorMessage(err));
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, []);

  const handleStatus = async (id: string, status: 'approved' | 'rejected') => {
    setProcessingId(id);
    try {
      await updateBookingStatus(id, status);
      setBookings(prev => prev.filter(b => b.id !== id));
    } catch (err) {
      setError(getFirebaseErrorMessage(err));
    } finally {
      setProcessingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setProcessingId(id);
    try {
      await deleteBooking(id);
      setBookings(prev => prev.filter(b => b.id !== id));
    } catch (err) {
      setError(getFirebaseErrorMessage(err));
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div className="space-y-6">

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Admin Panel</h1>
          <p className="mt-0.5 text-sm text-gray-500">
            {isLoading
              ? 'Loading...'
              : `${bookings.length} pending booking${bookings.length !== 1 ? 's' : ''}`}
          </p>
        </div>
        <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-lg">
          <div className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
          <span className="text-xs font-medium text-amber-700">Потрібне підтвердження</span>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
          {error}
        </div>
      )}

      {isLoading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map(i => (
            <div key={i} className="bg-white rounded-xl border border-gray-200 p-5 animate-pulse space-y-3">
              <div className="h-5 bg-gray-200 rounded w-3/4" />
              <div className="h-3 bg-gray-200 rounded w-1/3" />
              <div className="space-y-2 pt-2">
                <div className="h-3 bg-gray-200 rounded w-full" />
                <div className="h-3 bg-gray-200 rounded w-2/3" />
              </div>
              <div className="flex gap-2 pt-1">
                <div className="h-8 bg-gray-200 rounded flex-1" />
                <div className="h-8 bg-gray-200 rounded flex-1" />
              </div>
            </div>
          ))}
        </div>
      )}

      {!isLoading && !error && bookings.length === 0 && (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="w-14 h-14 rounded-full bg-emerald-100 flex items-center justify-center mb-4">
            <svg className="w-7 h-7 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h3 className="text-base font-semibold text-gray-900 mb-1">Все оброблено</h3>
          <p className="text-sm text-gray-500">Немає заявок на розгляді</p>
        </div>
      )}

      {!isLoading && bookings.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {bookings.map(b => (
            <BookingCard
              key={b.id}
              booking={b}
              roomName={roomNames.get(b.roomId) ?? 'Unknown Room'}
              isProcessing={processingId === b.id}
              onApprove={id => handleStatus(id, 'approved')}
              onReject={id => handleStatus(id, 'rejected')}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default Index;
