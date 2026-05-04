import { getDoc, doc, serverTimestamp, Timestamp } from 'firebase/firestore';
import { initializeFirebase } from '@/firebase/index';
import { updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';

export interface UserData {
  currentStreak?: number;
  lastQuizDate?: string;
  longestStreak?: number;
  lastUpdated?: Timestamp;
  [key: string]: any;
}

/**
 * Core Streak Engine: Updates the streak after a qualifying quiz completion (Score >= 75%)
 * 
 * Rules:
 * 1. Uses local YYYY-MM-DD date format.
 * 2. +1 increment if the last quiz was exactly yesterday.
 * 3. Resets to 1 if the last quiz was 2+ days ago or never taken.
 * 4. Idempotent on the same day.
 */
export async function updateStreakOnQuizComplete(uid: string): Promise<void> {
  const { firestore: db } = initializeFirebase();
  if (!db) return;

  const userRef = doc(db, 'users', uid);
  const snap = await getDoc(userRef);
  const data = snap.exists() ? (snap.data() as UserData) : {};

  // Local date in YYYY-MM-DD format based on user's browser timezone
  // e.g. '2025-04-28'
  const todayStr = new Date().toLocaleDateString('en-CA');
  
  let currentStreak = data.currentStreak || 0;
  let longestStreak = data.longestStreak || 0;
  const lastQuizDate = data.lastQuizDate;

  // Case A: Same day - do nothing
  if (lastQuizDate === todayStr) {
    return;
  }

  // Calculate if yesterday
  const todayDate = new Date();
  const yesterdayDate = new Date(todayDate);
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const yesterdayStr = yesterdayDate.toLocaleDateString('en-CA');

  // Case B: Yesterday - increment
  if (lastQuizDate === yesterdayStr) {
    currentStreak += 1;
  } 
  // Case C: Gap or first time - reset to 1
  else {
    currentStreak = 1;
  }

  // Update longest streak
  if (currentStreak > longestStreak) {
    longestStreak = currentStreak;
  }

  // Write changes using non-blocking pattern
  updateDocumentNonBlocking(userRef, {
    currentStreak,
    longestStreak,
    lastQuizDate: todayStr,
    lastUpdated: serverTimestamp()
  });
}

/**
 * Pure helper to check if the streak is broken (2+ days without a quiz).
 * Called on login/app mount to passively reset the streak to 0.
 * Returns a patch object if a reset is needed, otherwise null.
 */
export function checkAndResetStreakOnLogin(userData: UserData): Partial<UserData> | null {
  const currentStreak = userData.currentStreak || 0;
  const lastQuizDate = userData.lastQuizDate;

  // If streak is already 0 or doesn't exist, no reset needed
  if (currentStreak === 0 || !lastQuizDate) {
    return null;
  }

  // Calculate difference
  const todayStr = new Date().toLocaleDateString('en-CA');
  
  // If today is the last quiz date, or yesterday, the streak is alive
  if (todayStr === lastQuizDate) {
    return null;
  }

  const todayDate = new Date();
  const yesterdayDate = new Date(todayDate);
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const yesterdayStr = yesterdayDate.toLocaleDateString('en-CA');

  if (yesterdayStr === lastQuizDate) {
    return null; // Still alive, they have today to complete it
  }

  // It's been 2+ days, the streak is broken
  return { currentStreak: 0 };
}
