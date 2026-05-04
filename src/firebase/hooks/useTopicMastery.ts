// MASTERY CALCULATION — Real-time Firestore hooks for topic mastery data
'use client';

import { useState, useEffect } from 'react';
import {
  collection,
  doc,
  onSnapshot,
  Firestore,
} from 'firebase/firestore';
import {
  calculateMastery,
  type TopicProgress,
  type MasteryResult,
} from '@/lib/mastery';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type ProgressDoc = TopicProgress & {
  topicId: string;
  topicName: string;
  subjectId: string;
  subjectName: string;
  masteryPercent: number;
  masteryLabel: string;
};

export type MasteryEntry = ProgressDoc & MasteryResult;

// ---------------------------------------------------------------------------
// useTopicMastery — single topic
// ---------------------------------------------------------------------------

export function useTopicMastery(
  db: Firestore | null,
  userId: string | undefined,
  topicId: string | undefined,
): { mastery: MasteryEntry | null; loading: boolean } {
  const [mastery, setMastery] = useState<MasteryEntry | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!db || !userId || !topicId) {
      setLoading(false);
      return;
    }

    const ref = doc(db, 'users', userId, 'progress', topicId);
    const unsubscribe = onSnapshot(
      ref,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data() as ProgressDoc;
          // Re-compute mastery client-side so recency is always fresh
          const progress: TopicProgress = {
            totalCorrect: data.totalCorrect ?? 0,
            totalAttempted: data.totalAttempted ?? 0,
            attemptCount: data.attemptCount ?? 0,
            lastAttemptDate: data.lastAttemptDate
              ? (data.lastAttemptDate as any).toDate?.() ?? new Date(data.lastAttemptDate as any)
              : null,
          };
          const result = calculateMastery(progress);
          setMastery({ ...data, ...result });
        } else {
          setMastery(null);
        }
        setLoading(false);
      },
      (error) => {
        if (error.code === 'permission-denied') {
          setLoading(false);
          return;
        }
        console.error('[useTopicMastery] onSnapshot error:', error);
        setLoading(false);
      },
    );

    return () => {
      try {
        unsubscribe();
      } catch (e) {
        // Ignore internal Firestore assertion failures if already unsubscribed
      }
    };
  }, [db, userId, topicId]);

  return { mastery, loading };
}

// ---------------------------------------------------------------------------
// useAllMastery — all topics for a user
// ---------------------------------------------------------------------------

export function useAllMastery(
  db: Firestore | null,
  userId: string | undefined,
): { masteryMap: Record<string, MasteryEntry>; loading: boolean } {
  const [masteryMap, setMasteryMap] = useState<Record<string, MasteryEntry>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!db || !userId) {
      setLoading(false);
      return;
    }

    const colRef = collection(db, 'users', userId, 'progress');
    const unsubscribe = onSnapshot(
      colRef,
      (snapshot) => {
        const map: Record<string, MasteryEntry> = {};
        snapshot.forEach((docSnap) => {
          const data = docSnap.data() as ProgressDoc;
          const progress: TopicProgress = {
            totalCorrect: data.totalCorrect ?? 0,
            totalAttempted: data.totalAttempted ?? 0,
            attemptCount: data.attemptCount ?? 0,
            lastAttemptDate: data.lastAttemptDate
              ? (data.lastAttemptDate as any).toDate?.() ?? new Date(data.lastAttemptDate as any)
              : null,
          };
          const result = calculateMastery(progress);
          map[docSnap.id] = { ...data, topicId: docSnap.id, ...result };
        });
        setMasteryMap(map);
        setLoading(false);
      },
      (error) => {
        if (error.code === 'permission-denied') {
          setLoading(false);
          return;
        }
        console.error('[useAllMastery] onSnapshot error:', error);
        setLoading(false);
      },
    );

    return () => {
      try {
        unsubscribe();
      } catch {
        // Suppress internal Firestore assertion failures during cleanup (ID: ca9)
      }
    };
  }, [db, userId]);

  return { masteryMap, loading };
}
