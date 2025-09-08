// lib/firebaseServices.ts
import { getAuth, GoogleAuthProvider, Auth } from "firebase/auth";
import { getFirestore, Firestore } from "firebase/firestore";
import { app } from "./firebase";

// Initialize Firebase services only if app is available
export const auth: Auth | undefined = app ? getAuth(app) : undefined;
export const db: Firestore | undefined = app ? getFirestore(app) : undefined;
export const googleProvider = new GoogleAuthProvider();
