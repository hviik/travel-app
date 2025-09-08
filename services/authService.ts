import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signInWithPopup, 
  signOut, 
  User,
  UserCredential
} from 'firebase/auth';
import { auth, googleProvider } from '../lib/firebaseServices';

export interface AuthUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}

// Convert Firebase User to our AuthUser interface
const mapFirebaseUser = (user: User): AuthUser => ({
  uid: user.uid,
  email: user.email,
  displayName: user.displayName,
  photoURL: user.photoURL,
});

// Sign in with email and password
export const signInWithEmail = async (email: string, password: string): Promise<AuthUser> => {
  if (!auth) {
    throw new Error('Firebase Auth is not initialized. Please check your Firebase configuration.');
  }
  try {
    const userCredential: UserCredential = await signInWithEmailAndPassword(auth, email, password);
    return mapFirebaseUser(userCredential.user);
  } catch (error: any) {
    throw new Error(error.message || 'Failed to sign in with email');
  }
};

// Sign up with email and password
export const signUpWithEmail = async (email: string, password: string): Promise<AuthUser> => {
  if (!auth) {
    throw new Error('Firebase Auth is not initialized. Please check your Firebase configuration.');
  }
  try {
    const userCredential: UserCredential = await createUserWithEmailAndPassword(auth, email, password);
    return mapFirebaseUser(userCredential.user);
  } catch (error: any) {
    throw new Error(error.message || 'Failed to create account with email');
  }
};

// Sign in with Google
export const signInWithGoogle = async (): Promise<AuthUser> => {
  console.log('🔍 Attempting Google sign-in...');
  console.log('🔍 Auth object:', auth);
  
  if (!auth) {
    console.error('❌ Firebase Auth is not initialized');
    throw new Error('Firebase Auth is not initialized. Please check your Firebase configuration.');
  }
  
  try {
    console.log('🔍 Calling signInWithPopup...');
    const result = await signInWithPopup(auth, googleProvider);
    console.log('✅ Google sign-in successful:', result.user);
    return mapFirebaseUser(result.user);
  } catch (error: any) {
    console.error('❌ Google sign-in failed:', error);
    throw new Error(error.message || 'Failed to sign in with Google');
  }
};

// Sign out
export const signOutUser = async (): Promise<void> => {
  if (!auth) {
    throw new Error('Firebase Auth is not initialized. Please check your Firebase configuration.');
  }
  try {
    await signOut(auth);
  } catch (error: any) {
    throw new Error(error.message || 'Failed to sign out');
  }
};

// Get current user
export const getCurrentUser = (): User | null => {
  return auth?.currentUser || null;
};

// Listen to auth state changes
export const onAuthStateChanged = (callback: (user: User | null) => void) => {
  if (!auth) {
    console.warn('Firebase Auth is not initialized. Please check your Firebase configuration.');
    return () => {}; // Return empty unsubscribe function
  }
  return auth.onAuthStateChanged(callback);
};
