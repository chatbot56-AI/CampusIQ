'use client';
    
import {
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  CollectionReference,
  DocumentReference,
  SetOptions,
} from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import {FirestorePermissionError} from '@/firebase/errors';
import { initializeFirebase } from '@/firebase/index';

/**
 * Initiates a setDoc operation for a document reference.
 * Does NOT await the write operation internally.
 */
export function setDocumentNonBlocking(docRef: DocumentReference, data: any, options: SetOptions) {
  setDoc(docRef, data, options).catch(error => {
    errorEmitter.emit(
      'permission-error',
      new FirestorePermissionError({
        path: docRef.path,
        operation: 'write', // or 'create'/'update' based on options
        requestResourceData: data,
      })
    )
  })
  // Execution continues immediately
}


/**
 * Initiates an addDoc operation for a collection reference.
 * Does NOT await the write operation internally.
 * Returns the Promise for the new doc ref, but typically not awaited by caller.
 */
export function addDocumentNonBlocking(colRef: CollectionReference, data: any) {
  const promise = addDoc(colRef, data)
    .catch(error => {
      errorEmitter.emit(
        'permission-error',
        new FirestorePermissionError({
          path: colRef.path,
          operation: 'create',
          requestResourceData: data,
        })
      )
    });
  return promise;
}


/**
 * Initiates an updateDoc operation for a document reference.
 * Does NOT await the write operation internally.
 */
export function updateDocumentNonBlocking(docRef: DocumentReference, data: any) {
  updateDoc(docRef, data)
    .catch(error => {
      errorEmitter.emit(
        'permission-error',
        new FirestorePermissionError({
          path: docRef.path,
          operation: 'update',
          requestResourceData: data,
        })
      )
    });
}


/**
 * Initiates a deleteDoc operation for a document reference.
 * Does NOT await the write operation internally.
 */
export function deleteDocumentNonBlocking(docRef: DocumentReference) {
  deleteDoc(docRef)
    .catch(error => {
      errorEmitter.emit(
        'permission-error',
        new FirestorePermissionError({
          path: docRef.path,
          operation: 'delete',
        })
      )
    });
}

/**
 * Flushes elapsed study time to Firestore.
 * Handles day-rollover logic.
 */
export async function flushStudyTime(db: any, userId: string | null | undefined, sessionSeconds: number): Promise<void> {
  // BUG FIX — never attempt Firestore write without a verified auth user
  const { auth } = initializeFirebase();
  const user = auth.currentUser;
  if (!user) {
    console.warn("[flushStudyTime] Skipped: no authenticated user.");
    return;
  }
  if (!userId || sessionSeconds <= 0) return;

  try {
    const { doc, getDoc, setDoc, updateDoc, increment, serverTimestamp } = await import('firebase/firestore');
    const lifetimeRef = doc(db, 'users', userId, 'studyTime', 'lifetime');
    const docSnap = await getDoc(lifetimeRef);
    const today = new Date().toLocaleDateString('en-CA');

    if (!docSnap.exists()) {
      await setDoc(lifetimeRef, {
        totalSeconds: sessionSeconds,
        todaySeconds: sessionSeconds,
        lastUpdated: today,
        lastAccessedAt: serverTimestamp()
      });
    } else {
      const data = docSnap.data();
      if (data.lastUpdated !== today) {
        await updateDoc(lifetimeRef, {
          totalSeconds: increment(sessionSeconds),
          todaySeconds: sessionSeconds,
          lastUpdated: today,
          lastAccessedAt: serverTimestamp()
        });
      } else {
        await updateDoc(lifetimeRef, {
          totalSeconds: increment(sessionSeconds),
          todaySeconds: increment(sessionSeconds),
          lastAccessedAt: serverTimestamp()
        });
      }
    }
  } catch (error: any) {
    if (error?.code === 'permission-denied') return;
    console.error('Error in flushStudyTime:', error);
  }
}