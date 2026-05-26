import {
  collection,
  addDoc,
  getDocs,
  getDoc,
  doc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  Timestamp,
  query,
  orderBy,
  type DocumentData,
  type QueryDocumentSnapshot,
} from 'firebase/firestore';
import { auth, db } from '@/config/firebase';
import type { Room, CreateRoomPayload, UpdateRoomPayload } from '@/types';

export type CreateRoomInput = Omit<CreateRoomPayload, 'createdBy'>;

const ROOMS_COL = 'rooms';

const docToRoom = (snap: QueryDocumentSnapshot<DocumentData>): Room =>
  ({ id: snap.id, ...snap.data() } as Room);

export const getRooms = async (): Promise<Room[]> => {
  const q = query(collection(db, ROOMS_COL), orderBy('createdAt', 'desc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(docToRoom);
};

export const createRoom = async (input: CreateRoomInput): Promise<Room> => {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('User must be authenticated to create a room.');

  const docRef = await addDoc(collection(db, ROOMS_COL), {
    ...input,
    imageURL: input.imageURL ?? null,
    createdBy: uid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  const clientNow = Timestamp.now();
  return {
    ...input,
    id: docRef.id,
    imageURL: input.imageURL ?? null,
    createdBy: uid,
    createdAt: clientNow,
    updatedAt: clientNow,
  };
};

export const updateRoom = async (id: string, payload: UpdateRoomPayload): Promise<void> => {
  await updateDoc(doc(db, ROOMS_COL, id), {
    ...payload,
    updatedAt: serverTimestamp(),
  });
};

export const getRoomById = async (id: string): Promise<Room | null> => {
  const snap = await getDoc(doc(db, ROOMS_COL, id));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as Room;
};

export const deleteRoom = async (id: string): Promise<void> => {
  await deleteDoc(doc(db, ROOMS_COL, id));
};
