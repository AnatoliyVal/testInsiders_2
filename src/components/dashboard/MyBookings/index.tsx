import { useState } from 'react';
import { useMyBookings } from '@/hooks/useMyBookings.ts';
import type { BookingStatus } from '@/types';

const STATUS_CONFIG: Record<BookingStatus, { label: string; dot: string; badge: string }> = {
  pending:  { label: 'Очікує',        dot: 'bg-amber-400',   badge: 'bg-amber-50 text-amber-700' },
  approved: { label: 'Підтверджено',  dot: 'bg-emerald-500', badge: 'bg-emerald-50 text-emerald-700' },
  rejected: { label: 'Відхилено',     dot: 'bg-red-400',     badge: 'bg-red-50 text-red-600' },
};

const fmtDate = (d: Date): string =>
  d.toLocaleDateString('uk-UA', { day: 'numeric', month: 'short', weekday: 'short' });

const fmtTime = (d: Date): string =>
  d.toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit' });

interface MyBookingsProps {
  userId: string;
}

const Index = ({ userId }: MyBookingsProps) => {
  const { bookings, isLoading, error, remove } = useMyBookings(userId);
  const [removingId, setRemovingId] = useState<string | null>(null);

  const handleRemove = async (id: string) => {
    setRemovingId(id);
    try {
      await remove(id);
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <div className="flex flex-col gap-3 h-full">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center">
            <svg className="w-4 h-4 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <h3 className="font-semibold text-gray-900 text-sm">Мої бронювання</h3>
        </div>
        {!isLoading && bookings.length > 0 && (
          <span className="text-xs font-semibold bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full">
            {bookings.length}
          </span>
        )}
      </div>

      {error && (
        <p className="text-xs text-red-500">{error}</p>
      )}

      {isLoading && (
        <div className="space-y-2.5 flex-1">
          {[1, 2, 3].map(i => (
            <div key={i} className="animate-pulse flex gap-3 items-center p-2.5 rounded-lg">
              <div className="w-2 h-2 rounded-full bg-gray-200 shrink-0" />
              <div className="flex-1 space-y-1.5">
                <div className="h-3 bg-gray-200 rounded w-2/3" />
                <div className="h-2.5 bg-gray-200 rounded w-1/2" />
              </div>
              <div className="h-4 w-14 bg-gray-200 rounded-full" />
            </div>
          ))}
        </div>
      )}

      {!isLoading && !error && bookings.length === 0 && (
        <div className="flex-1 flex flex-col items-center justify-center py-8 text-center">
          <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center mb-3">
            <svg className="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <p className="text-xs font-medium text-gray-500">У вас поки немає</p>
          <p className="text-xs text-gray-400">запланованих зустрічей</p>
        </div>
      )}

      {!isLoading && bookings.length > 0 && (
        <div className="flex-1 overflow-y-auto -mx-1 px-1 space-y-1.5 max-h-72">
          {bookings.map(b => {
            const start = b.startTime.toDate();
            const end = b.endTime.toDate();
            const cfg = STATUS_CONFIG[b.status];
            const canCancel = b.status !== 'rejected';

            return (
              <div
                key={b.id}
                className="group flex items-center gap-3 p-2.5 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className={`w-2 h-2 rounded-full shrink-0 ${cfg.dot}`} />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-gray-800 truncate">{b.title}</p>
                  <p className="text-[11px] text-gray-500 truncate">
                    {b.roomName} · {fmtDate(start)}, {fmtTime(start)}–{fmtTime(end)}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${cfg.badge}`}>
                    {cfg.label}
                  </span>
                  {canCancel && (
                    <button
                      onClick={() => handleRemove(b.id)}
                      disabled={removingId === b.id}
                      title="Скасувати"
                      className="opacity-0 group-hover:opacity-100 transition-opacity w-5 h-5 rounded flex items-center justify-center text-gray-400 hover:text-red-500 hover:bg-red-50 disabled:opacity-50"
                    >
                      {removingId === b.id ? (
                        <span className="w-3 h-3 animate-spin rounded-full border border-gray-400 border-t-transparent" />
                      ) : (
                        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5}
                            d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      )}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Index;
