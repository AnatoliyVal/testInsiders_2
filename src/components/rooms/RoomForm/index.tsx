import { useForm } from 'react-hook-form';
import InputField from '@/components/common/InputField';
import type { RoomAmenity, RoomStatus } from '@/types';
import type { RoomFormValues, RoomFormProps } from '@/interfaces/room';

export type { RoomFormValues };

const AMENITIES: { value: RoomAmenity; label: string }[] = [
  { value: 'projector', label: 'Projector' },
  { value: 'whiteboard', label: 'Whiteboard' },
  { value: 'videoConferencing', label: 'Video Conferencing' },
  { value: 'tv', label: 'TV Screen' },
  { value: 'soundSystem', label: 'Sound System' },
  { value: 'airConditioning', label: 'Air Conditioning' },
];

const STATUS_OPTIONS: { value: RoomStatus; label: string }[] = [
  { value: 'available', label: 'Available' },
  { value: 'maintenance', label: 'Under Maintenance' },
  { value: 'disabled', label: 'Disabled' },
];

const RoomForm = ({ room, onClose, onSubmit }: RoomFormProps) => {
  const isEditMode = !!room;

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RoomFormValues>({
    defaultValues: isEditMode
      ? {
          name: room.name,
          description: room.description,
          capacity: room.capacity,
          location: room.location,
          floor: room.floor,
          amenities: room.amenities,
          status: room.status,
          imageURL: room.imageURL ?? '',
        }
      : {
          name: '',
          description: '',
          capacity: 1,
          location: '',
          floor: 1,
          amenities: [],
          status: 'available',
          imageURL: '',
        },
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />

      <div className="relative z-10 bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[92vh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">
            {isEditMode ? 'Edit Room' : 'Add New Room'}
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
          id="room-form"
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="overflow-y-auto px-6 py-5 flex-1 space-y-5"
        >
          <InputField
            label="Room name"
            type="text"
            placeholder="e.g. Boardroom Alpha"
            error={errors.name?.message}
            registration={register('name', {
              required: 'Room name is required.',
              minLength: { value: 2, message: 'Name must be at least 2 characters.' },
            })}
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Description
            </label>
            <textarea
              {...register('description', { required: 'Description is required.' })}
              rows={2}
              placeholder="Brief description of the room..."
              className={[
                'w-full px-3.5 py-2.5 rounded-lg border text-sm shadow-sm resize-none transition-colors',
                'focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent',
                errors.description ? 'border-red-400 bg-red-50' : 'border-gray-300 bg-white',
              ].join(' ')}
            />
            {errors.description && (
              <p className="mt-1 text-xs text-red-600">{errors.description.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <InputField
              label="Capacity (people)"
              type="number"
              min={1}
              error={errors.capacity?.message}
              registration={register('capacity', {
                required: 'Capacity is required.',
                valueAsNumber: true,
                min: { value: 1, message: 'Min 1 person.' },
                max: { value: 500, message: 'Max 500 people.' },
              })}
            />
            <InputField
              label="Floor"
              type="number"
              error={errors.floor?.message}
              registration={register('floor', {
                required: 'Floor is required.',
                valueAsNumber: true,
              })}
            />
          </div>

          <InputField
            label="Location"
            type="text"
            placeholder="e.g. Building A, West Wing"
            error={errors.location?.message}
            registration={register('location', { required: 'Location is required.' })}
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Status</label>
            <select
              {...register('status')}
              className="w-full px-3.5 py-2.5 rounded-lg border border-gray-300 text-sm shadow-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            >
              {STATUS_OPTIONS.map(({ value, label }) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Amenities</label>
            <div className="grid grid-cols-2 gap-2">
              {AMENITIES.map(({ value, label }) => (
                <label
                  key={value}
                  className="flex items-center gap-2.5 p-2.5 rounded-lg border border-gray-200 cursor-pointer hover:border-indigo-300 hover:bg-indigo-50 transition-colors has-[:checked]:bg-indigo-50 has-[:checked]:border-indigo-400"
                >
                  <input
                    type="checkbox"
                    value={value}
                    {...register('amenities')}
                    className="w-4 h-4 rounded accent-indigo-600"
                  />
                  <span className="text-sm text-gray-700">{label}</span>
                </label>
              ))}
            </div>
          </div>

          <InputField
            label="Image URL (optional)"
            type="url"
            placeholder="https://..."
            error={errors.imageURL?.message}
            registration={register('imageURL', {
              pattern: {
                value: /^(https?:\/\/.*)?$/,
                message: 'Enter a valid URL or leave empty.',
              },
            })}
          />
        </form>

        <div className="flex gap-3 px-6 py-4 border-t border-gray-100">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 rounded-lg border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="room-form"
            disabled={isSubmitting}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isSubmitting ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                Saving...
              </>
            ) : isEditMode ? (
              'Save Changes'
            ) : (
              'Add Room'
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default RoomForm;
