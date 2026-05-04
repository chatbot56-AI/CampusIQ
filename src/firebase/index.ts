'use client';

import { firebaseConfig } from '@/firebase/config';
import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { 
  getFirestore, 
  initializeFirestore, 
  persistentLocalCache, 
  persistentMultipleTabManager,
  memoryLocalCache,
  Firestore 
} from 'firebase/firestore'

// IMPORTANT: DO NOT MODIFY THIS FUNCTION
export function initializeFirebase() {
  if (!getApps().length) {
    // Important! initializeApp() is called without any arguments because Firebase App Hosting
    // integrates with the initializeApp() function to provide the environment variables needed to
    // populate the FirebaseOptions in production. It is critical that we attempt to call initializeApp()
    // without arguments.
    let firebaseApp;
    try {
      // Attempt to initialize via Firebase App Hosting environment variables
      firebaseApp = initializeApp();
    } catch (e) {
      // Only warn in production because it's normal to use the firebaseConfig to initialize
      // during development
      if (process.env.NODE_ENV === "production") {
        console.warn('Automatic initialization failed. Falling back to firebase config object.', e);
      }
      firebaseApp = initializeApp(firebaseConfig);
    }

    return getSdks(firebaseApp);
  }

  // If already initialized, return the SDKs with the already initialized App
  return getSdks(getApp());
}

export function getSdks(firebaseApp: FirebaseApp) {
  let firestore: Firestore;

  if (typeof window !== "undefined") {
    // Client-side: Enable offline persistence with multi-tab support
    try {
      // Use memory cache in development to avoid IndexedDB multi-tab assertion
      // failures (ID: ca9) triggered by Turbopack HMR re-initialization.
      // Production uses persistent cache for offline support.
      const isDev = process.env.NODE_ENV === 'development';
      firestore = initializeFirestore(firebaseApp, {
        localCache: isDev
          ? memoryLocalCache()
          : persistentLocalCache({
              tabManager: persistentMultipleTabManager()
            })
      });
    } catch (error) {
      // If firestore is already initialized (e.g. during hot reload), use getFirestore
      firestore = getFirestore(firebaseApp);
    }
  } else {
    // Server-side: Standard initialization
    firestore = getFirestore(firebaseApp);
  }

  return {
    firebaseApp,
    auth: getAuth(firebaseApp),
    firestore
  };
}

export * from './provider';
export * from './client-provider';
export * from './firestore/use-collection';
export * from './firestore/use-doc';
export * from './non-blocking-updates';
export * from './non-blocking-login';
export * from './errors';
export * from './error-emitter';
