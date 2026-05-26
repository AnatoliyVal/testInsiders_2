import { useState } from 'react';
import { useTeamCalendar } from '@/hooks/useTeamCalendar.ts';
import type { TeamBooking } from '@/hooks/useTeamCalendar.ts';

const fmtTime = (d: Date): string =>
  d.toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit' });

const getDateLabel = (d: Date): string => {
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);

  if (d.toDateString() === today.toDateString()) return 'Сьогодні';
  if (d.toDateString() === tomorrow.toDateString()) return 'Завтра';
  return d.toLocaleDateString('uk-UA', { weekday: 'short', day: 'numeric', month: 'short' });
};

const groupByDate = (bookings: TeamBooking[]): [string, TeamBooking[]][] => {
  const map = new Map<string, TeamBooking[]>();
  for (const b of bookings) {
    const key = b.startTime.toDate().toDateString();
    if (!map.has(key)) map.set(key, []);
    map.get(key)!.push(b);
  }
  return Array.from(map.entries());
};

interface TeamCalendarProps {
  isAdmin?: boolean;
}

const Index = ({ isAdmin = false }: TeamCalendarProps) => {
  const { bookings, isLoading, error, remove } = useTeamCalendar();
  const [removingId, setRemovingId] = useState<string | null>(null);
  const grouped = groupByDate(bookings);

  const handleRemove = async (id: string) => {
    setRemovingId(id);
    try { await remove(id); } finally { setRemovingId(null); }
  };

  return (
    <div className="flex flex-col gap-3 h-full">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center">
            <svg className="w-4 h-4 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <h3 className="font-semibold text-gray-900 text-sm">Розклад команди</h3>
        </div>
        {!isLoading && bookings.length > 0 && (
          <span className="text-xs font-semibold bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full">
            {bookings.length}
          </span>
        )}
      </div>

      {error && (
        <p className="text-xs text-red-500">{error}</p>
      )}

      {isLoading && (
        <div className="space-y-3 flex-1">
          {[1, 2].map(i => (
            <div key={i} className="animate-pulse space-y-1.5">
              <div className="h-3 bg-gray-200 rounded w-16" />
              {[1, 2].map(j => (
                <div key={j} className="flex gap-3 items-center p-2.5 rounded-lg">
                  <div className="w-10 h-10 bg-gray-200 rounded-lg shrink-0" />
                  <div className="flex-1 space-y-1.5">
                    <div className="h-3 bg-gray-200 rounded w-3/4" />
                    <div className="h-2.5 bg-gray-200 rounded w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}

      {!isLoading && !error && bookings.length === 0 && (
        <div className="flex-1 flex flex-col items-center justify-center py-8 text-center">
          <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center mb-3">
            <svg className="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <p className="text-xs font-medium text-gray-500">Немає запланованих</p>
          <p className="text-xs text-gray-400">зустрічей команди</p>
        </div>
      )}

      {!isLoading && grouped.length > 0 && (
        <div className="flex-1 overflow-y-auto -mx-1 px-1 space-y-3 max-h-72">
          {grouped.map(([dateKey, dayBookings]) => (
            <div key={dateKey}>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider px-2.5 mb-1">
                {getDateLabel(new Date(dateKey))}
              </p>
              <div className="space-y-1">
                {dayBookings.map(b => {
                  const start = b.startTime.toDate();
                  const end = b.endTime.toDate();
                  return (
                    <div
                      key={b.id}
                      className="flex gap-3 items-start p-2.5 rounded-lg hover:bg-gray-50 transition-colors group"
                    >
                      <div className="shrink-0 w-12 text-center bg-emerald-50 rounded-lg py-1.5">
                        <p className="text-[11px] font-bold text-emerald-700 leading-tight">
                          {fmtTime(start)}
                        </p>
                        <p className="text-[10px] text-emerald-500 leading-tight">
                          {fmtTime(end)}
                        </p>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-gray-800 truncate">{b.title}</p>
                        <p className="text-[11px] text-gray-500 truncate">{b.roomName}</p>
                        <p className="text-[11px] text-gray-400 truncate">{b.userName}</p>
                      </div>
                      {isAdmin && (
                        <button
                          onClick={() => handleRemove(b.id)}
                          disabled={removingId === b.id}
                          title="Видалити зустріч"
                          className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity w-6 h-6 rounded-lg flex items-center justify-center text-gray-400 hover:text-red-500 hover:bg-red-50 disabled:opacity-50"
                        >
                          {removingId === b.id ? (
                            <span className="w-3 h-3 animate-spin rounded-full border border-gray-400 border-t-transparent" />
                          ) : (
                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          )}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Index;
