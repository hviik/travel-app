// lib/firebaseAdmin.ts
import type { App as FirebaseAdminApp } from 'firebase-admin/app';
import { initializeApp, getApps, applicationDefault, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

let adminApp: FirebaseAdminApp | undefined;
let adminDb: ReturnType<typeof getFirestore> | undefined;

try {
  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY
    ?.replace(/\\\\n/g, '\n')  // Handle \\n (escaped)
    ?.replace(/\\n/g, '\n');   // Handle \n (literal string)
  const base64ServiceAccount = process.env.FIREBASE_SERVICE_ACCOUNT; // base64-encoded JSON

  // Debug logging
  console.log('🔥 Firebase Admin Debug:');
  console.log('Project ID:', projectId ? '✅ Present' : '❌ Missing');
  console.log('Client Email:', clientEmail ? '✅ Present' : '❌ Missing');
  console.log('Private Key:', privateKey ? `✅ Present (${privateKey.length} chars)` : '❌ Missing');
  console.log('Base64 Service Account:', base64ServiceAccount ? '✅ Present' : '❌ Missing');
  console.log('Existing Apps:', getApps().length);

  if (!getApps().length) {
    if (base64ServiceAccount) {
      console.log('🔧 Attempting base64 service account initialization...');
      try {
        const decoded = Buffer.from(base64ServiceAccount, 'base64').toString('utf-8');
        const svc = JSON.parse(decoded);
        console.log('✅ Service account parsed successfully');
        
        adminApp = initializeApp({
          credential: cert(svc),
        });
        console.log('✅ Firebase Admin initialized with base64 service account');
      } catch (base64Error) {
        console.error('❌ Base64 service account failed:', base64Error);
        throw base64Error;
      }
    } else if (projectId && clientEmail && privateKey) {
      console.log('🔧 Attempting individual env vars initialization...');
      
      // Additional private key validation
      if (!privateKey.includes('-----BEGIN PRIVATE KEY-----')) {
        console.warn('⚠️ Private key missing BEGIN marker');
      }
      if (!privateKey.includes('-----END PRIVATE KEY-----')) {
        console.warn('⚠️ Private key missing END marker');
      }
      
      console.log('Private key preview:', privateKey.substring(0, 50) + '...');
      
      try {
        adminApp = initializeApp({
          credential: cert({
            projectId,
            clientEmail,
            privateKey,
          }),
        });
        console.log('✅ Firebase Admin initialized with individual env vars');
      } catch (certError) {
        console.error('❌ Certificate initialization failed:', certError);
        throw certError;
      }
    } else {
      console.log('🔧 Attempting application default credentials...');
      try {
        adminApp = initializeApp({
          credential: applicationDefault(),
        });
        console.log('✅ Firebase Admin initialized with application default credentials');
      } catch (defaultError) {
        console.error('❌ Application default credentials failed:', defaultError);
        throw defaultError;
      }
    }
  } else {
    console.log('✅ Firebase Admin app already exists, using existing');
    adminApp = getApps()[0];
  }

  if (adminApp) {
    adminDb = getFirestore(adminApp);
    // Ignore undefined values to prevent write errors
    adminDb.settings({ ignoreUndefinedProperties: true } as any);
    console.log('✅ Firestore initialized successfully');
  } else {
    throw new Error('Admin app is undefined after initialization');
  }

} catch (error) {
  console.error('❌ Firebase Admin initialization FAILED:');
  console.error('Error type:', typeof error);
  console.error('Error message:', error instanceof Error ? error.message : 'Unknown error');
  console.error('Full error:', error);
  
  // Don't set to undefined, keep them undefined
  adminApp = undefined;
  adminDb = undefined;
}

// Helper to check if admin is ready
export const isAdminReady = () => {
  const ready = adminApp !== undefined && adminDb !== undefined;
  if (!ready) {
    console.warn('⚠️ Firebase Admin not ready - adminApp:', !!adminApp, 'adminDb:', !!adminDb);
  }
  return ready;
};

export { adminApp, adminDb };