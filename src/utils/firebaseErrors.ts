import { FirebaseError } from 'firebase/app';

const ERROR_MESSAGES: Record<string, string> = {
  'auth/user-not-found': 'No account found with this email.',
  'auth/wrong-password': 'Incorrect password. Please try again.',
  'auth/email-already-in-use': 'An account with this email already exists.',
  'auth/weak-password': 'Password must be at least 6 characters.',
  'auth/invalid-email': 'Please enter a valid email address.',
  'auth/too-many-requests': 'Too many failed attempts. Please try again later.',
  'auth/invalid-credential': 'Invalid email or password.',
  'auth/network-request-failed': 'Network error. Please check your connection.',
};

export const getFirebaseErrorMessage = (error: unknown): string => {
  if (error instanceof FirebaseError) {
    console.error(`[Firebase ${error.code}]`, error.message);
    return ERROR_MESSAGES[error.code] ?? error.message ?? 'An unexpected error occurred. Please try again.';
  }
  if (error instanceof Error) {
    console.error('[Error]', error.message);
    return error.message;
  }
  return 'An unexpected error occurred. Please try again.';
};
