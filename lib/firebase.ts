// lib/firebase.ts
import { initializeApp, getApps, getApp, FirebaseApp } from "firebase/app";
import { getAnalytics, Analytics } from "firebase/analytics";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// Check if we have valid Firebase config
const hasValidConfig = firebaseConfig.apiKey && 
  firebaseConfig.authDomain && 
  firebaseConfig.projectId && 
  firebaseConfig.storageBucket && 
  firebaseConfig.messagingSenderId && 
  firebaseConfig.appId;

console.log('🔍 Firebase Config Check:');
console.log('🔍 API Key:', firebaseConfig.apiKey ? '✅ Present' : '❌ Missing');
console.log('🔍 Auth Domain:', firebaseConfig.authDomain ? '✅ Present' : '❌ Missing');
console.log('🔍 Project ID:', firebaseConfig.projectId ? '✅ Present' : '❌ Missing');
console.log('🔍 Has Valid Config:', hasValidConfig ? '✅ Yes' : '❌ No');

// ✅ Only initialize once and only if we have valid config
let app: FirebaseApp | undefined;
if (hasValidConfig) {
  app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
  console.log('✅ Firebase App initialized successfully');
} else {
  console.error('❌ Firebase App not initialized - missing configuration');
}

// ✅ Analytics only in the browser and only if app is initialized
let analytics: Analytics | undefined;
if (typeof window !== "undefined" && app) {
  try {
    analytics = getAnalytics(app);
  } catch (error) {
    console.warn("Failed to initialize Firebase Analytics:", error);
  }
}

export { app, analytics };
