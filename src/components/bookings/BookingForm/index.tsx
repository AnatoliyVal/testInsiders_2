import { useState } from 'react';
import { useForm } from 'react-hook-form';
import InputField from '@/components/common/InputField';
import { BookingConflictError } from '@/services/bookingService';
import type { BookingFormValues, BookingFormProps } from '@/interfaces/booking';
import { getFirebaseErrorMessage } from '@/utils/firebaseErrors';

const pad = (n: number) => String(n).padStart(2, '0');
const toLocalDateStr = (d: Date) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const toLocalTimeStr = (d: Date) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;

const combineDateAndTime = (dateStr: string, timeStr: string): Date => {
  const [year, month, day] = dateStr.split('-').map(Number);
  const [hours, minutes] = timeStr.split(':').map(Number);
  return new Date(year, month - 1, day, hours, minutes, 0, 0);
};

const BookingForm = ({ roomId, defaultDate, existingBooking, onClose, onSubmit }: BookingFormProps) => {
  const isEditMode = !!existingBooking;
  const [conflictError, setConflictError] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const today = toLocalDateStr(new Date());

  const buildDefaults = (): BookingFormValues => {
    if (existingBooking) {
      const s = existingBooking.startTime.toDate();
      const e = existingBooking.endTime.toDate();
      return {
        title: existingBooking.title,
        date: toLocalDateStr(s),
        startTime: toLocalTimeStr(s),
        endTime: toLocalTimeStr(e),
        description: existingBooking.description ?? '',
      };
    }
    return { title: '', date: defaultDate ?? today, startTime: '09:00', endTime: '10:00', description: '' };
  };

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<BookingFormValues>({ defaultValues: buildDefaults() });

  const handleFormSubmit = async (values: BookingFormValues) => {
    setConflictError(null);
    setServerError(null);

    const startTime = combineDateAndTime(values.date, values.startTime);
    const endTime = combineDateAndTime(values.date, values.endTime);

    try {
      await onSubmit({ roomId, title: values.title, description: values.description || null, startTime, endTime });
    } catch (err) {
      if (err instanceof BookingConflictError) {
        setConflictError(err.message);
      } else {
        setServerError(getFirebaseErrorMessage(err));
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />

      <div className="relative z-10 bg-white rounded-2xl shadow-2xl w-full max-w-md flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">
          {isEditMode ? 'Редагувати бронювання' : 'Нове бронювання'}
        </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form
          id="booking-form"
          onSubmit={handleSubmit(handleFormSubmit)}
          noValidate
          className="px-6 py-5 space-y-4"
        >
          <InputField
            label="Назва зустрічі"
            type="text"
            placeholder="Наприклад: Planning Sprint 5"
            error={errors.title?.message}
            registration={register('title', {
              required: "Назва обов'язкова.",
              minLength: { value: 2, message: 'Мінімум 2 символи.' },
            })}
          />

          <InputField
            label="Дата"
            type="date"
            min={isEditMode ? undefined : today}
            error={errors.date?.message}
            registration={register('date', {
              required: "Дата обов'язкова.",
              validate: (v: string) => {
                if (isEditMode) return true;
                const [y, m, d] = v.split('-').map(Number);
                return new Date(y, m - 1, d) >= new Date(new Date().setHours(0, 0, 0, 0))
                  || 'Не можна бронювати у минулому.';
              },
            })}
          />

          <div className="grid grid-cols-2 gap-4">
            <InputField
              label="Початок"
              type="time"
              min="08:00"
              max="20:00"
              error={errors.startTime?.message}
              registration={register('startTime', {
                required: "Час початку обов'язковий.",
                validate: (v: string) =>
                  (v >= '08:00' && v <= '19:45') || 'Робочий час: 08:00 – 20:00.',
              })}
            />

            <InputField
              label="Завершення"
              type="time"
              min="08:15"
              max="20:00"
              error={errors.endTime?.message}
              registration={register('endTime', {
                required: "Час завершення обов'язковий.",
                validate: (v: string) => {
                  if (v > '20:00') return 'Не пізніше 20:00.';
                  if (v <= getValues('startTime')) return 'Має бути після часу початку.';
                  return true;
                },
              })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Опис <span className="font-normal text-gray-400">(необов'язково)</span>
            </label>
            <textarea
              {...register('description')}
              rows={2}
              placeholder="Деталі зустрічі..."
              className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 text-sm shadow-sm resize-none bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors"
            />
          </div>

          {conflictError && (
            <div className="flex gap-2.5 p-3.5 rounded-xl bg-amber-50 border border-amber-200">
              <svg className="w-5 h-5 shrink-0 text-amber-500 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-sm text-amber-800">{conflictError}</p>
            </div>
          )}

          {serverError && (
            <div className="flex gap-2.5 p-3.5 rounded-xl bg-red-50 border border-red-200">
              <svg className="w-5 h-5 shrink-0 text-red-500 mt-0.5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z"
                  clipRule="evenodd" />
              </svg>
              <p className="text-sm text-red-700">{serverError}</p>
            </div>
          )}
        </form>

        <div className="flex gap-3 px-6 py-4 border-t border-gray-100">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 rounded-lg border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
          >
            Скасувати
          </button>
          <button
            type="submit"
            form="booking-form"
            disabled={isSubmitting}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isSubmitting ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                Перевірка...
              </>
            ) : (
              isEditMode ? 'Зберегти зміни' : 'Забронювати'
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default BookingForm;
