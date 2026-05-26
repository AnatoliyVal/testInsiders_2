import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  deleteDoc,
  query,
  where,
  serverTimestamp,
  Timestamp,
  type DocumentData,
  type QueryDocumentSnapshot,
} from 'firebase/firestore';
import { auth, db } from '@/config/firebase';
import type { RoomMember, RoomMemberRole } from '@/types';

const MEMBERS_COL = 'roomMembers';
const USERS_COL = 'users';

const memberDocId = (roomId: string, userId: string) => `${roomId}_${userId}`;

const docToMember = (snap: QueryDocumentSnapshot<DocumentData>): RoomMember =>
  ({ id: snap.id, ...snap.data() } as RoomMember);

export const addRoomCreator = async (roomId: string): Promise<void> => {
  const user = auth.currentUser;
  if (!user) return;

  await setDoc(doc(db, MEMBERS_COL, memberDocId(roomId, user.uid)), {
    roomId,
    userId: user.uid,
    email: user.email ?? '',
    displayName: user.displayName ?? user.email ?? 'Unknown',
    role: 'admin' as RoomMemberRole,
    addedBy: user.uid,
    addedAt: serverTimestamp(),
  });
};

export const getUserRoleInRoom = async (
  roomId: string,
  userId: string,
): Promise<RoomMemberRole | null> => {
  const snap = await getDoc(doc(db, MEMBERS_COL, memberDocId(roomId, userId)));
  if (!snap.exists()) return null;
  return (snap.data() as RoomMember).role;
};
export const getUserRoomRoles = async (userId: string): Promise<Map<string, RoomMemberRole>> => {
  const q = query(collection(db, MEMBERS_COL), where('userId', '==', userId));
  const snapshot = await getDocs(q);
  const map = new Map<string, RoomMemberRole>();
  snapshot.docs.forEach(d => {
    const data = d.data() as RoomMember;
    map.set(data.roomId, data.role);
  });
  return map;
};

export const getRoomMembers = async (roomId: string): Promise<RoomMember[]> => {
  const q = query(collection(db, MEMBERS_COL), where('roomId', '==', roomId));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(docToMember);
};
export const addMemberByEmail = async (
  roomId: string,
  email: string,
  role: RoomMemberRole,
): Promise<RoomMember> => {
  const addedBy = auth.currentUser?.uid;
  if (!addedBy) throw new Error('Необхідна авторизація.');

  const usersSnap = await getDocs(
    query(collection(db, USERS_COL), where('email', '==', email)),
  );

  if (usersSnap.empty) {
    throw new Error(`Користувача з email "${email}" не знайдено в системі.`);
  }

  const userDoc = usersSnap.docs[0];
  const userId = userDoc.id;
  const userData = userDoc.data();

  const existingSnap = await getDoc(doc(db, MEMBERS_COL, memberDocId(roomId, userId)));
  if (existingSnap.exists()) {
    throw new Error('Цей користувач вже є учасником кімнати.');
  }

  const now = Timestamp.now();
  const memberData: Omit<RoomMember, 'id'> = {
    roomId,
    userId,
    email: userData['email'] as string,
    displayName: userData['displayName'] as string,
    role,
    addedBy,
    addedAt: now,
  };

  await setDoc(doc(db, MEMBERS_COL, memberDocId(roomId, userId)), {
    ...memberData,
    addedAt: serverTimestamp(),
  });

  return { id: memberDocId(roomId, userId), ...memberData };
};


export const removeMember = async (roomId: string, userId: string): Promise<void> => {
  await deleteDoc(doc(db, MEMBERS_COL, memberDocId(roomId, userId)));
};
