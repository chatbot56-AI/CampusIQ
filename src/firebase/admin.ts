import * as admin from 'firebase-admin';

// Safely initialize to prevent crashes if env vars are missing
let isInitialized = false;

if (!admin.apps.length) {
  try {
    if (process.env.FIREBASE_PRIVATE_KEY) {
      admin.initializeApp({
        credential: admin.credential.cert({
          projectId: process.env.FIREBASE_PROJECT_ID,
          clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
          privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
        }),
      });
      isInitialized = true;
    } else {
      console.warn("Firebase Admin SDK: FIREBASE_PRIVATE_KEY is missing. Admin features will not work.");
    }
  } catch (error: any) {
    console.error('Firebase Admin Initialization Error:', error.stack);
  }
} else {
  isInitialized = true;
}

// Create getter functions instead of exporting the initialized services directly
// This prevents crashes on import if the app failed to initialize
export const getAdminDb = () => {
  if (!isInitialized) throw new Error("Firebase Admin not initialized. Check your .env.local file.");
  return admin.firestore();
};

export const getAdminAuth = () => {
  if (!isInitialized) throw new Error("Firebase Admin not initialized. Check your .env.local file.");
  return admin.auth();
};
