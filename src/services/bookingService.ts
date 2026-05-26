import {
  collection,
  addDoc,
  getDocs,
  getDoc,
  doc,
  deleteDoc,
  updateDoc,
  arrayUnion,
  arrayRemove,
  query,
  where,
  serverTimestamp,
  Timestamp,
  type DocumentData,
  type QueryDocumentSnapshot,
} from 'firebase/firestore';
import { auth, db } from '@/config/firebase';
import type { Booking, BookingStatus, Participant } from '@/types';
import type { CreateBookingInput, UpdateBookingInput } from '@/interfaces/booking';

export type { CreateBookingInput, UpdateBookingInput };

const BOOKINGS_COL = 'bookings';
const USERS_COL = 'users';


export class BookingConflictError extends Error {
  constructor(conflictWith?: Booking) {
    const detail = conflictWith
      ? ` Конфлікт з бронюванням "${conflictWith.title}" (${formatTime(conflictWith.startTime.toDate())} – ${formatTime(conflictWith.endTime.toDate())}).`
      : '';
    super(`Цей часовий слот вже зайнятий.${detail}`);
    this.name = 'BookingConflictError';
  }
}


const formatTime = (date: Date): string =>
  date.toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit' });

const docToBooking = (snap: QueryDocumentSnapshot<DocumentData>): Booking =>
  ({ id: snap.id, ...snap.data() } as Booking);


export const getBookingsByRoom = async (roomId: string, date: Date): Promise<Booking[]> => {
  const dayStart = new Date(date);
  dayStart.setHours(0, 0, 0, 0);
  const dayEnd = new Date(date);
  dayEnd.setHours(23, 59, 59, 999);

  const q = query(collection(db, BOOKINGS_COL), where('roomId', '==', roomId));
  const snapshot = await getDocs(q);
  return snapshot.docs
    .map(docToBooking)
    .filter(b => {
      const t = b.startTime.toDate();
      return t >= dayStart && t <= dayEnd;
    })
    .sort((a, b) => a.startTime.toDate().getTime() - b.startTime.toDate().getTime());
};

export const checkBookingConflict = async (
  roomId: string,
  startTime: Date,
  endTime: Date,
  excludeId?: string,
): Promise<Booking | null> => {
  const existing = await getBookingsByRoom(roomId, startTime);
  const conflict = existing.find(b => {
    if (b.id === excludeId) return false;
    if (b.status === 'rejected') return false;
    const bStart = b.startTime.toDate();
    const bEnd = b.endTime.toDate();
    return startTime < bEnd && endTime > bStart;
  });
  return conflict ?? null;
};

export const getUserBookings = async (userId: string): Promise<Booking[]> => {
  const q = query(
    collection(db, BOOKINGS_COL),
    where('attendeeIds', 'array-contains', userId),
  );
  const snapshot = await getDocs(q);
  return snapshot.docs
    .map(docToBooking)
    .sort((a, b) => a.startTime.toDate().getTime() - b.startTime.toDate().getTime());
};

export const getTeamCalendar = async (): Promise<Booking[]> => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const q = query(collection(db, BOOKINGS_COL), where('status', '==', 'approved'));
  const snapshot = await getDocs(q);
  return snapshot.docs
    .map(docToBooking)
    .filter(b => b.startTime.toDate() >= today)
    .sort((a, b) => a.startTime.toDate().getTime() - b.startTime.toDate().getTime());
};

export const getPendingBookings = async (): Promise<Booking[]> => {
  const q = query(collection(db, BOOKINGS_COL), where('status', '==', 'pending'));
  const snapshot = await getDocs(q);
  return snapshot.docs
    .map(docToBooking)
    .sort((a, b) => a.startTime.toDate().getTime() - b.startTime.toDate().getTime());
};


export const addBooking = async (
  input: CreateBookingInput,
  isAdmin: boolean,
): Promise<Booking> => {
  const fbUser = auth.currentUser;
  if (!fbUser) throw new Error('Необхідна авторизація для бронювання.');

  if (input.startTime >= input.endTime)
    throw new Error('Час завершення має бути після часу початку.');

  const conflict = await checkBookingConflict(input.roomId, input.startTime, input.endTime);
  if (conflict) throw new BookingConflictError(conflict);

  const status: BookingStatus = isAdmin ? 'approved' : 'pending';
  const userName = fbUser.displayName ?? fbUser.email ?? 'Unknown';
  const userEmail = fbUser.email ?? '';
  const organizer: Participant = { userId: fbUser.uid, userName, userEmail };
  const now = Timestamp.now();

  const docRef = await addDoc(collection(db, BOOKINGS_COL), {
    roomId: input.roomId,
    organizerId: fbUser.uid,
    userName,
    userEmail,
    title: input.title,
    description: input.description,
    startTime: Timestamp.fromDate(input.startTime),
    endTime: Timestamp.fromDate(input.endTime),
    attendeeIds: [fbUser.uid],
    participants: [organizer],
    status,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return {
    id: docRef.id,
    roomId: input.roomId,
    organizerId: fbUser.uid,
    userName,
    userEmail,
    title: input.title,
    description: input.description,
    startTime: Timestamp.fromDate(input.startTime),
    endTime: Timestamp.fromDate(input.endTime),
    attendeeIds: [fbUser.uid],
    participants: [organizer],
    status,
    createdAt: now,
    updatedAt: now,
  };
};

export const updateBooking = async (
  id: string,
  roomId: string,
  input: UpdateBookingInput,
): Promise<void> => {
  if (input.startTime >= input.endTime)
    throw new Error('Час завершення має бути після часу початку.');

  const conflict = await checkBookingConflict(roomId, input.startTime, input.endTime, id);
  if (conflict) throw new BookingConflictError(conflict);

  await updateDoc(doc(db, BOOKINGS_COL, id), {
    title: input.title,
    description: input.description,
    startTime: Timestamp.fromDate(input.startTime),
    endTime: Timestamp.fromDate(input.endTime),
    updatedAt: serverTimestamp(),
  });
};

export const deleteBooking = async (id: string): Promise<void> => {
  await deleteDoc(doc(db, BOOKINGS_COL, id));
};

export const updateBookingStatus = async (id: string, status: BookingStatus): Promise<void> => {
  await updateDoc(doc(db, BOOKINGS_COL, id), { status, updatedAt: serverTimestamp() });
};

export const joinBooking = async (bookingId: string, participant: Participant): Promise<void> => {
  await updateDoc(doc(db, BOOKINGS_COL, bookingId), {
    participants: arrayUnion(participant),
    attendeeIds: arrayUnion(participant.userId),
    updatedAt: serverTimestamp(),
  });
};

export const leaveBooking = async (bookingId: string, participant: Participant): Promise<void> => {
  await updateDoc(doc(db, BOOKINGS_COL, bookingId), {
    participants: arrayRemove(participant),
    attendeeIds: arrayRemove(participant.userId),
    updatedAt: serverTimestamp(),
  });
};


export const inviteUserToBooking = async (
  bookingId: string,
  email: string,
): Promise<Participant> => {
  if (!auth.currentUser) throw new Error('Необхідна авторизація.');

  const normalizedEmail = email.trim().toLowerCase();

  const usersSnap = await getDocs(
    query(collection(db, USERS_COL), where('email', '==', normalizedEmail)),
  );
  if (usersSnap.empty)
    throw new Error(`Користувача з email "${normalizedEmail}" не знайдено в системі.`);

  const userDoc = usersSnap.docs[0];
  const userData = userDoc.data();

  const bookingSnap = await getDoc(doc(db, BOOKINGS_COL, bookingId));
  if (!bookingSnap.exists()) throw new Error('Бронювання не знайдено.');

  const existingParticipants = (bookingSnap.data()['participants'] ?? []) as Participant[];
  if (existingParticipants.some(p => p.userId === userDoc.id))
    throw new Error('Цей користувач вже є учасником зустрічі.');

  const participant: Participant = {
    userId: userDoc.id,
    userName: (userData['displayName'] as string) ?? normalizedEmail,
    userEmail: normalizedEmail,
  };

  await updateDoc(doc(db, BOOKINGS_COL, bookingId), {
    participants: arrayUnion(participant),
    attendeeIds: arrayUnion(participant.userId),
    updatedAt: serverTimestamp(),
  });

  return participant;
};
