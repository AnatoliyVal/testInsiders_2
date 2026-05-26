import { useState, useEffect, useRef } from 'react';


const WEEKDAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Нд'];

const MONTHS = [
  'Січень', 'Лютий', 'Березень', 'Квітень', 'Травень', 'Червень',
  'Липень', 'Серпень', 'Вересень', 'Жовтень', 'Листопад', 'Грудень',
];

const isSameDay = (a: Date, b: Date): boolean =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

const buildCalendarDays = (year: number, month: number): Date[] => {
  const firstDow = new Date(year, month, 1).getDay();
  const offset   = (firstDow + 6) % 7;
  const dim      = new Date(year, month + 1, 0).getDate();
  const cells: Date[] = [];

  const prevDim = new Date(year, month, 0).getDate();
  for (let i = offset - 1; i >= 0; i--)
    cells.push(new Date(year, month - 1, prevDim - i));

  for (let d = 1; d <= dim; d++)
    cells.push(new Date(year, month, d));

  for (let d = 1; cells.length < 42; d++)
    cells.push(new Date(year, month + 1, d));

  return cells;
};

export interface DatePickerPopoverProps {
  value: Date;
  onChange: (date: Date) => void;
}

const Index = ({ value, onChange }: DatePickerPopoverProps) => {
  const [open, setOpen]       = useState(false);
  const [viewYear, setViewYear]   = useState(value.getFullYear());
  const [viewMonth, setViewMonth] = useState(value.getMonth());
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      setViewYear(value.getFullYear());
      setViewMonth(value.getMonth());
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node))
        setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  const prevMonth = () => {
    if (viewMonth === 0) { setViewMonth(11); setViewYear(y => y - 1); }
    else setViewMonth(m => m - 1);
  };
  const nextMonth = () => {
    if (viewMonth === 11) { setViewMonth(0); setViewYear(y => y + 1); }
    else setViewMonth(m => m + 1);
  };
  const prevYear = () => setViewYear(y => y - 1);
  const nextYear = () => setViewYear(y => y + 1);

  const selectDay = (d: Date) => {
    onChange(new Date(d.getFullYear(), d.getMonth(), d.getDate()));
    setOpen(false);
  };

  const goToday = () => {
    const t = new Date();
    onChange(new Date(t.getFullYear(), t.getMonth(), t.getDate()));
    setOpen(false);
  };

  const today = new Date();
  const cells = buildCalendarDays(viewYear, viewMonth);

  const displayText = value.toLocaleDateString('uk-UA', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div ref={containerRef} className="relative flex justify-center">

      <button
        onClick={() => setOpen(o => !o)}
        className={`group flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl transition-colors
          ${open ? 'bg-indigo-50' : 'hover:bg-gray-50'}`}
      >
        <span className={`text-sm font-semibold capitalize leading-snug transition-colors
          ${open ? 'text-indigo-600' : 'text-gray-900 group-hover:text-indigo-600'}`}>
          {displayText}
        </span>

        {isSameDay(value, today) ? (
          <span className="text-[11px] text-indigo-500 font-medium">Сьогодні</span>
        ) : (
          <span className={`text-[10px] text-gray-400 transition-opacity ${open ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
            Натисніть щоб змінити дату
          </span>
        )}
      </button>

      {open && (
        <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 z-50 w-72 bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden">

          <div className="bg-gradient-to-r from-indigo-600 to-indigo-500 px-3 pt-3 pb-2.5 space-y-1">

            <div className="flex items-center justify-between">
              <button
                onClick={prevMonth}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-indigo-200 hover:text-white hover:bg-white/20 transition-colors"
                title="Попередній місяць"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
                </svg>
              </button>

              <span className="text-white font-bold text-sm tracking-wide">
                {MONTHS[viewMonth]}
              </span>

              <button
                onClick={nextMonth}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-indigo-200 hover:text-white hover:bg-white/20 transition-colors"
                title="Наступний місяць"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>

            <div className="flex items-center justify-between">
              <button
                onClick={prevYear}
                className="w-6 h-6 rounded-md flex items-center justify-center text-indigo-300 hover:text-white hover:bg-white/20 transition-colors"
                title="Попередній рік"
              >
                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
                </svg>
              </button>

              <span className="text-indigo-200 text-xs font-semibold tabular-nums">
                {viewYear}
              </span>

              <button
                onClick={nextYear}
                className="w-6 h-6 rounded-md flex items-center justify-center text-indigo-300 hover:text-white hover:bg-white/20 transition-colors"
                title="Наступний рік"
              >
                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>

          <div className="p-2.5">

            <div className="grid grid-cols-7 mb-1">
              {WEEKDAYS.map(wd => (
                <div key={wd} className="text-center text-[10px] font-bold text-gray-400 uppercase py-1">
                  {wd}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-0.5">
              {cells.map((d, i) => {
                const isCurrentMonth = d.getMonth() === viewMonth;
                const isSelected = isSameDay(d, value);
                const isToday    = isSameDay(d, today);

                let cls = 'relative h-8 w-full rounded-lg text-xs font-medium transition-all ';
                if (isSelected) {
                  cls += 'bg-indigo-600 text-white font-bold shadow-sm';
                } else if (isToday) {
                  cls += 'bg-indigo-50 text-indigo-700 font-bold ring-1 ring-indigo-300';
                } else if (isCurrentMonth) {
                  cls += 'text-gray-700 hover:bg-gray-100';
                } else {
                  cls += 'text-gray-300 hover:bg-gray-50';
                }

                return (
                  <button key={i} onClick={() => selectDay(d)} className={cls}>
                    {d.getDate()}
                    {isToday && !isSelected && (
                      <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-indigo-400" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="px-2.5 pb-2.5">
            <button
              onClick={goToday}
              className="w-full py-2 rounded-xl bg-gray-50 hover:bg-indigo-50 text-gray-600 hover:text-indigo-600 text-xs font-semibold transition-colors"
            >
              Сьогодні
            </button>
          </div>

        </div>
      )}
    </div>
  );
};

export default Index;
