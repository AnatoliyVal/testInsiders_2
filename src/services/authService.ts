import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '@/config/firebase';
import type { RegisterCredentials, LoginCredentials } from '@/interfaces/auth';

export type { RegisterCredentials, LoginCredentials };

export const registerUser = async ({ name, email, password }: RegisterCredentials): Promise<void> => {
  const { user } = await createUserWithEmailAndPassword(auth, email, password);

  await updateProfile(user, { displayName: name });

  await setDoc(doc(db, 'users', user.uid), {
    id: user.uid,
    email,
    displayName: name,
    photoURL: null,
    role: 'USER',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
};

export const loginUser = async ({ email, password }: LoginCredentials): Promise<void> => {
  await signInWithEmailAndPassword(auth, email, password);
};

export const logoutUser = async (): Promise<void> => {
  await signOut(auth);
};
