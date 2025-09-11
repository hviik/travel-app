// lib/firebaseServices.ts
import { getAuth, GoogleAuthProvider, Auth } from "firebase/auth";
import { getFirestore, Firestore } from "firebase/firestore";
import { app } from "./firebase";

// Initialize Firebase services only if app is available
let auth: Auth | undefined;
let db: Firestore | undefined;

// Only initialize auth and firestore in the browser where user auth is available
if (typeof window !== 'undefined' && app) {
  try {
    auth = getAuth(app);
    db = getFirestore(app);
    console.log('✅ Firebase services initialized in browser');
  } catch (error) {
    console.error('❌ Failed to initialize Firebase services:', error);
  }
} else {
  console.warn('⚠️ Firebase services not initialized on server - no authenticated context');
}

export { auth, db };
export const googleProvider = new GoogleAuthProvider();
