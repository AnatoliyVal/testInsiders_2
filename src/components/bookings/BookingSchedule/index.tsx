import { useState, useEffect } from 'react';
import type { Booking } from '@/types';
import type { BookingDetailPanelProps, BookingScheduleProps } from '@/interfaces/booking';

const WORK_START = 8;
const WORK_END = 20;
const HOUR_PX = 64;
const HOURS = Array.from({ length: WORK_END - WORK_START }, (_, i) => WORK_START + i);
const TOTAL_PX = (WORK_END - WORK_START) * HOUR_PX;

const fmt = (d: Date) => d.toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit' });

const minuteOffset = (d: Date): number =>
  (d.getHours() - WORK_START) * 60 + d.getMinutes();

const STATUS_LABEL = {
  pending: 'Очікує',
  approved: 'Підтверджено',
  rejected: 'Відхилено',
};

const STATUS_BADGE = {
  pending: 'bg-amber-100 text-amber-700',
  approved: 'bg-emerald-100 text-emerald-700',
  rejected: 'bg-red-100 text-red-600',
};

const BookingDetailPanel = ({
  booking, currentUserId, isAdmin,
  onClose, onEdit, onDelete, onJoin, onLeave, onInvite,
}: BookingDetailPanelProps) => {
  const [busy, setBusy] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteBusy, setInviteBusy] = useState(false);
  const [inviteError, setInviteError] = useState<string | null>(null);
  const [inviteSuccess, setInviteSuccess] = useState<string | null>(null);

  const start = booking.startTime.toDate();
  const end = booking.endTime.toDate();
  const participants = booking.participants ?? [];

  const isOrganizer = booking.organizerId === currentUserId;
  const isParticipant = participants.some(p => p.userId === currentUserId);

  const canJoin = booking.status === 'approved' && !isOrganizer && !isParticipant && !!onJoin;
  const canLeave = booking.status === 'approved' && !isOrganizer && isParticipant && !!onLeave;
  const canEdit = (isOrganizer || isAdmin) && !!onEdit;
  const canDelete = (isOrganizer || isAdmin) && !!onDelete;
  const canInvite = (isOrganizer || isAdmin) && !!onInvite;

  const handleInvite = async () => {
    const email = inviteEmail.trim();
    if (!email) return;
    setInviteBusy(true);
    setInviteError(null);
    setInviteSuccess(null);
    try {
      await onInvite!(booking.id, email);
      setInviteEmail('');
      setInviteSuccess(`${email} успішно запрошено.`);
    } catch (err) {
      setInviteError(err instanceof Error ? err.message : 'Помилка запрошення.');
    } finally {
      setInviteBusy(false);
    }
  };

  const nonOrganizers = participants.filter(p => p.userId !== booking.organizerId);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/30 backdrop-blur-[2px]" />
      <div
        className="relative bg-white rounded-2xl shadow-2xl border border-gray-200 w-full max-w-sm max-h-[90vh] flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        <div className="p-5 pb-4 flex items-start justify-between gap-3 border-b border-gray-100 shrink-0">
          <div className="min-w-0">
            <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full mb-1.5 ${STATUS_BADGE[booking.status]}`}>
              {STATUS_LABEL[booking.status]}
            </span>
            <h3 className="font-bold text-gray-900 text-base leading-snug">{booking.title}</h3>
            <p className="text-xs text-gray-500 mt-0.5">{fmt(start)} – {fmt(end)}</p>
          </div>
          <button
            onClick={onClose}
            className="shrink-0 w-7 h-7 rounded-lg flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto flex-1">

          {booking.description && (
            <p className="text-xs text-gray-600 bg-gray-50 rounded-lg p-3 leading-relaxed">
              {booking.description}
            </p>
          )}

          <div>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">
              Організатор
            </p>
            <div className="flex items-center gap-2.5 p-2.5 rounded-lg bg-indigo-50 border border-indigo-100">
              <div className="w-7 h-7 rounded-full bg-indigo-200 flex items-center justify-center shrink-0">
                <span className="text-xs font-bold text-indigo-700">
                  {booking.userName.charAt(0).toUpperCase()}
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-gray-800 truncate">{booking.userName}</p>
                <p className="text-[11px] text-gray-500 truncate">{booking.userEmail}</p>
              </div>
              {isOrganizer && (
                <span className="text-[9px] font-bold text-indigo-400 uppercase tracking-wide shrink-0">
                  Ви
                </span>
              )}
            </div>
          </div>

          <div>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">
              Учасники зустрічі
              {nonOrganizers.length > 0 && (
                <span className="ml-1 normal-case font-semibold text-gray-500">
                  ({nonOrganizers.length})
                </span>
              )}
            </p>

            {nonOrganizers.length === 0 ? (
              <p className="text-xs text-gray-400 py-1.5 px-1">
                Поки немає учасників окрім організатора.
              </p>
            ) : (
              <div className="space-y-1 max-h-32 overflow-y-auto">
                {nonOrganizers.map(p => (
                  <div
                    key={p.userId}
                    className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-gray-50"
                  >
                    <div className="w-6 h-6 rounded-full bg-emerald-100 flex items-center justify-center shrink-0">
                      <span className="text-[10px] font-bold text-emerald-700">
                        {p.userName.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium text-gray-700 truncate">{p.userName}</p>
                      <p className="text-[11px] text-gray-400 truncate">{p.userEmail}</p>
                    </div>
                    {p.userId === currentUserId && (
                      <span className="text-[9px] font-bold text-emerald-500 uppercase tracking-wide shrink-0">
                        Ви
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {canInvite && (
            <div className="border-t border-gray-100 pt-3 space-y-2">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                Запросити учасника
              </p>
              <div className="flex gap-2">
                <input
                  type="email"
                  value={inviteEmail}
                  onChange={e => { setInviteEmail(e.target.value); setInviteError(null); setInviteSuccess(null); }}
                  onKeyDown={e => { if (e.key === 'Enter') handleInvite(); }}
                  placeholder="email@company.com"
                  className="flex-1 min-w-0 px-3 py-2 rounded-lg border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition-shadow"
                />
                <button
                  onClick={handleInvite}
                  disabled={inviteBusy || !inviteEmail.trim()}
                  className="shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {inviteBusy ? (
                    <span className="w-3.5 h-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  ) : (
                    <>
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                          d="M12 4v16m8-8H4" />
                      </svg>
                      Запросити
                    </>
                  )}
                </button>
              </div>
              {inviteError && (
                <p className="text-xs text-red-500 flex items-center gap-1">
                  <svg className="w-3 h-3 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd"
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z"
                      clipRule="evenodd" />
                  </svg>
                  {inviteError}
                </p>
              )}
              {inviteSuccess && (
                <p className="text-xs text-emerald-600 flex items-center gap-1">
                  <svg className="w-3 h-3 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd"
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z"
                      clipRule="evenodd" />
                  </svg>
                  {inviteSuccess}
                </p>
              )}
            </div>
          )}

          <div className="flex flex-col gap-2 pt-1 border-t border-gray-100">
            {canEdit && (
              <button
                onClick={() => { onEdit!(booking); onClose(); }}
                className="flex items-center justify-center gap-1.5 w-full py-2.5 rounded-xl bg-gray-50 hover:bg-indigo-50 text-gray-700 hover:text-indigo-600 text-sm font-semibold border border-gray-200 hover:border-indigo-200 transition-colors"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                Редагувати
              </button>
            )}
            {canJoin && (
              <button
                onClick={async () => {
                  setBusy(true);
                  await onJoin!(booking);
                  onClose();
                  setBusy(false);
                }}
                disabled={busy}
                className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors disabled:opacity-60"
              >
                {busy && <span className="w-3.5 h-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />}
                Долучитися до зустрічі
              </button>
            )}
            {canLeave && (
              <button
                onClick={async () => {
                  setBusy(true);
                  await onLeave!(booking);
                  onClose();
                  setBusy(false);
                }}
                disabled={busy}
                className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-semibold transition-colors disabled:opacity-60"
              >
                {busy && <span className="w-3.5 h-3.5 animate-spin rounded-full border-2 border-gray-500 border-t-transparent" />}
                Покинути зустріч
              </button>
            )}
            {canDelete && (
              <button
                onClick={() => { onDelete!(booking.id); onClose(); }}
                disabled={busy}
                className="flex items-center justify-center gap-1.5 w-full py-2 rounded-xl text-red-600 hover:bg-red-50 text-xs font-semibold transition-colors disabled:opacity-60"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                {isAdmin && !isOrganizer ? 'Видалити (адмін)' : 'Скасувати бронювання'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

interface BookingBlockProps {
  booking: Booking;
  isOwn: boolean;
  onClick: () => void;
}

const BookingBlock = ({ booking, isOwn, onClick }: BookingBlockProps) => {
  const start = booking.startTime.toDate();
  const end = booking.endTime.toDate();

  const topMinutes = Math.min(Math.max(minuteOffset(start), 0), (WORK_END - WORK_START) * 60);
  const endMinutes = Math.min(Math.max(minuteOffset(end), 0), (WORK_END - WORK_START) * 60);
  const heightMinutes = Math.max(endMinutes - topMinutes, 20);

  const top = (topMinutes / 60) * HOUR_PX;
  const height = (heightMinutes / 60) * HOUR_PX;

  let wrapperClass = 'bg-gray-100 border-gray-200 text-gray-400';
  let subClass = 'text-gray-300';
  if (booking.status === 'pending') {
    wrapperClass = 'bg-amber-50 border-amber-300 text-amber-900';
    subClass = 'text-amber-600';
  } else if (booking.status === 'approved' && isOwn) {
    wrapperClass = 'bg-indigo-500 border-indigo-600 text-white';
    subClass = 'text-indigo-200';
  } else if (booking.status === 'approved') {
    wrapperClass = 'bg-emerald-500 border-emerald-600 text-white';
    subClass = 'text-emerald-200';
  }

  const count = (booking.participants ?? []).length;

  return (
    <button
      onClick={onClick}
      style={{ top: `${top}px`, height: `${height}px` }}
      className={`absolute left-1 right-1 rounded-lg px-2.5 py-1.5 overflow-hidden border transition-shadow hover:shadow-lg text-left w-[calc(100%-0.5rem)] ${wrapperClass}`}
    >
      <p className="text-xs font-semibold truncate leading-tight">{booking.title}</p>
      <p className={`text-xs leading-tight ${subClass}`}>{fmt(start)} – {fmt(end)}</p>
      <div className="flex items-center justify-between gap-1">
        <p className={`text-[10px] font-medium leading-tight truncate ${subClass}`}>
          {STATUS_LABEL[booking.status]}
        </p>
        {count > 0 && (
          <span className={`text-[9px] font-bold leading-none shrink-0 ${subClass}`}>
            {count} people
          </span>
        )}
      </div>
    </button>
  );
};

interface NowLineProps { date: Date; }

const NowLine = ({ date }: NowLineProps) => {
  const now = new Date();
  if (now.toDateString() !== date.toDateString()) return null;
  const offset = minuteOffset(now);
  if (offset < 0 || offset > (WORK_END - WORK_START) * 60) return null;
  const top = (offset / 60) * HOUR_PX;
  return (
    <div style={{ top: `${top}px` }} className="absolute left-0 right-0 flex items-center z-10 pointer-events-none">
      <div className="w-2 h-2 rounded-full bg-red-500 -ml-1 shrink-0" />
      <div className="flex-1 h-px bg-red-500" />
    </div>
  );
};

const BookingSchedule = ({
  bookings,
  isLoading,
  selectedDate,
  currentUserId,
  isAdmin = false,
  onEdit,
  onDelete,
  onJoin,
  onLeave,
  onInvite,
}: BookingScheduleProps) => {
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);

  useEffect(() => {
    if (!selectedBooking) return;
    const updated = bookings.find(b => b.id === selectedBooking.id);
    setSelectedBooking(updated ?? null);
  }, [bookings]);

  const activeBookings = bookings.filter(b => b.status !== 'rejected');

  return (
    <>
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-y-auto" style={{ maxHeight: '520px' }}>
          <div className="flex">
            <div className="shrink-0 w-14 border-r border-gray-100">
              <div style={{ height: `${TOTAL_PX}px` }} className="relative">
                {HOURS.map(h => (
                  <div
                    key={h}
                    style={{ top: `${(h - WORK_START) * HOUR_PX}px` }}
                    className="absolute w-full -translate-y-2"
                  >
                    <span className="text-[11px] text-gray-400 pl-2 font-medium">
                      {String(h).padStart(2, '0')}:00
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex-1 relative" style={{ height: `${TOTAL_PX}px` }}>
              {HOURS.map(h => (
                <div
                  key={h}
                  style={{ top: `${(h - WORK_START) * HOUR_PX}px` }}
                  className="absolute left-0 right-0 border-t border-gray-100"
                />
              ))}

              {isLoading ? (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="h-6 w-6 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
                </div>
              ) : (
                <>
                  <NowLine date={selectedDate} />
                  {activeBookings.map(b => (
                    <BookingBlock
                      key={b.id}
                      booking={b}
                      isOwn={b.organizerId === currentUserId}
                      onClick={() => setSelectedBooking(b)}
                    />
                  ))}
                  {activeBookings.length === 0 && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <p className="text-sm text-gray-400">Немає бронювань — день вільний</p>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {selectedBooking && (
        <BookingDetailPanel
          booking={selectedBooking}
          currentUserId={currentUserId}
          isAdmin={isAdmin}
          onClose={() => setSelectedBooking(null)}
          onEdit={onEdit}
          onDelete={onDelete}
          onJoin={onJoin}
          onLeave={onLeave}
          onInvite={onInvite}
        />
      )}
    </>
  );
};

export default BookingSchedule;
