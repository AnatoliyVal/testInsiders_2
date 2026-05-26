import { Timestamp } from 'firebase/firestore';

export type UserRole = 'ADMIN' | 'USER';

export interface User {
  id: string;
  email: string;
  displayName: string;
  photoURL: string | null;
  role: UserRole;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export type CreateUserPayload = Omit<User, 'id' | 'createdAt' | 'updatedAt'>;
export type UpdateUserPayload = Partial<Omit<User, 'id' | 'createdAt'>>;
