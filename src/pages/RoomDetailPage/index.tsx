import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import MainLayout from '@/components/layout/MainLayout';
import BookingSchedule from '@/components/bookings/BookingSchedule';
import DatePickerPopover from '@/components/common/DatePickerPopover';
import BookingForm from '@/components/bookings/BookingForm';
import { useAuth } from '@/hooks/useAuth.ts';
import { useBookings } from '@/hooks/useBookings.ts';
import { getRoomById } from '@/services/roomService.ts';
import type { CreateBookingInput } from '@/services/bookingService.ts';
import type { Booking, Room, RoomStatus } from '@/types';

const STATUS_CONFIG: Record<RoomStatus, { label: string; className: string }> = {
  available: { label: 'Available', className: 'bg-emerald-100 text-emerald-700' },
  maintenance: { label: 'Maintenance', className: 'bg-amber-100 text-amber-700' },
  disabled: { label: 'Disabled', className: 'bg-red-100 text-red-700' },
};

const AMENITY_LABELS: Record<string, string> = {
  projector: 'Projector',
  whiteboard: 'Whiteboard',
  videoConferencing: 'Video Conf.',
  tv: 'TV',
  soundSystem: 'Sound',
  airConditioning: 'A/C',
};

const toDateInputValue = (d: Date): string =>
  [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');

const Index = () => {
  const { id: roomId } = useParams<{ id: string }>();
  const { currentUser, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [room, setRoom] = useState<Room | null>(null);
  const [roomLoading, setRoomLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState<Date>(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  });
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [editingBooking, setEditingBooking] = useState<Booking | null>(null);

  const {
    bookings, isLoading: bookingsLoading, fetchBookings,
    createBooking, editBooking, removeBooking, inviteToBooking, joinBooking, leaveBooking,
  } = useBookings(isAdmin);

  useEffect(() => {
    if (!roomId) { navigate('/rooms', { replace: true }); return; }
    setRoomLoading(true);
    getRoomById(roomId)
      .then(r => { if (!r) navigate('/rooms', { replace: true }); else setRoom(r); })
      .finally(() => setRoomLoading(false));
  }, [roomId, navigate]);

  useEffect(() => {
    if (roomId) fetchBookings(roomId, selectedDate);
  }, [roomId, selectedDate, fetchBookings]);

  const handleDateChange = useCallback((offset: number) => {
    setSelectedDate(prev => {
      const d = new Date(prev);
      d.setDate(d.getDate() + offset);
      return d;
    });
  }, []);

  const handleBookingSubmit = async (input: CreateBookingInput) => {
    if (editingBooking) {
      await editBooking(editingBooking, input);
      setEditingBooking(null);
    } else {
      await createBooking(input);
    }
    setShowBookingForm(false);
  };

  const handleEdit = (booking: Booking) => {
    setEditingBooking(booking);
    setShowBookingForm(true);
  };

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const isPastDate = selectedDate < today;

  if (roomLoading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center py-24">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
        </div>
      </MainLayout>
    );
  }

  if (!room) return null;

  const status = STATUS_CONFIG[room.status];

  return (
    <MainLayout>
      <div className="flex items-center gap-2 text-sm text-gray-400 mb-6">
        <Link to="/rooms" className="hover:text-indigo-600 transition-colors">Rooms</Link>
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
        <span className="text-gray-700 font-medium">{room.name}</span>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <h1 className="text-xl font-bold text-gray-900 leading-snug">{room.name}</h1>
              <span className={`shrink-0 text-xs font-medium px-2.5 py-0.5 rounded-full ${status.className}`}>
                {status.label}
              </span>
            </div>

            {room.description && (
              <p className="text-sm text-gray-500">{room.description}</p>
            )}

            <div className="space-y-2 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <svg className="w-4 h-4 text-gray-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M17.657 16.657L13.414 20.9a2 2 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <span>{room.location}, Floor {room.floor}</span>
              </div>
              <div className="flex items-center gap-2">
                <svg className="w-4 h-4 text-gray-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <span>Up to {room.capacity} people</span>
              </div>
            </div>

            {room.amenities.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {room.amenities.map(a => (
                  <span key={a} className="text-xs bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-md font-medium">
                    {AMENITY_LABELS[a] ?? a}
                  </span>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={() => setShowBookingForm(true)}
            disabled={room.status !== 'available' || isPastDate}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M12 4v16m8-8H4" />
            </svg>
            {room.status !== 'available' ? 'Room Unavailable' : isPastDate ? 'Past Date' : 'Book This Room'}
          </button>

        </div>

        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between bg-white rounded-xl border border-gray-200 px-3 py-2.5">
            <button
              onClick={() => handleDateChange(-1)}
              className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors text-gray-500 hover:text-gray-700"
              title="Попередній день"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>

            <DatePickerPopover value={selectedDate} onChange={setSelectedDate} />

            <button
              onClick={() => handleDateChange(1)}
              className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors text-gray-500 hover:text-gray-700"
              title="Наступний день"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>

          <BookingSchedule
            bookings={bookings}
            isLoading={bookingsLoading}
            selectedDate={selectedDate}
            currentUserId={currentUser?.uid ?? ''}
            isAdmin={isAdmin}
            onEdit={handleEdit}
            onDelete={removeBooking}
            onInvite={inviteToBooking}
            onJoin={joinBooking}
            onLeave={leaveBooking}
          />
        </div>
      </div>

      {showBookingForm && (
        <BookingForm
          roomId={room.id}
          defaultDate={toDateInputValue(selectedDate)}
          existingBooking={editingBooking ?? undefined}
          onClose={() => { setShowBookingForm(false); setEditingBooking(null); }}
          onSubmit={handleBookingSubmit}
        />
      )}
    </MainLayout>
  );
};

export default Index;
