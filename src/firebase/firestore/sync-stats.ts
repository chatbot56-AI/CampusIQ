import { updateDocumentNonBlocking, setDocumentNonBlocking } from "../non-blocking-updates";
import { increment, doc, setDoc, getDoc } from "firebase/firestore";
import { initializeFirebase } from "@/firebase/index";

export const syncGameResult = async (
  userId: string, 
  topicId: string, 
  score: number, 
  type: 'quiz' | 'recall',
  topicName?: string,
  subjectName?: string
) => {
  const { firestore: db } = initializeFirebase();

  // 1. Update Global Summary Stats
  const analyticsRef = doc(db, `users/${userId}/stats/analytics`);
  
  const updateData: any = { userId: userId };
  if (type === 'quiz') {
    updateData.quizzesTaken = increment(1);
  } else if (type === 'recall') {
    updateData.recallSessions = increment(1);
  }

  // Inject userId explicitly to satisfy production firestore payload rules
  setDocumentNonBlocking(analyticsRef, updateData, { merge: true });

  // Add a specific daily trend for the real-time recharts updating
  const dayStr = new Date().toLocaleDateString('en-US', { weekday: 'short' });
  const trendPath = doc(db, `users/${userId}/stats/analytics/dailyTrends/${dayStr}`);
  
  // Try writing daily trends, but catch locally if rules are too strict
  try {
    setDoc(trendPath, {
      userId: userId,
      day: dayStr,
      score: score,
      timestamp: new Date()
    }, { merge: true }).catch(() => console.warn("dailyTrends requires rules deployment"));
  } catch (e) {}

  // 2. Update Subject Mastery (Bar Chart) - Retake Logic
  const progressPath = doc(db, `users/${userId}/learningProgress/${topicId}`);
  
  let finalScore = score;
  let attempts = 1;
  try {
    const snap = await getDoc(progressPath);
    if (snap.exists()) {
      const existingScore = snap.data().masteryScore || 0;
      finalScore = Math.max(existingScore, score);
      attempts = (snap.data().attempts || 0) + 1;
    }
  } catch (e) {
    console.warn("Could not fetch existing score, applying new score.");
  }

  // Determine weak topic flag based on the 50% threshold
  const isWeak = finalScore <= 50;
  const status = finalScore >= 80 ? 'mastered' : finalScore > 50 ? 'in_progress' : 'needs_review';

  setDocumentNonBlocking(progressPath, {
    userId: userId,
    masteryScore: finalScore,
    isWeakTopic: isWeak,
    status: status,
    lastAccessed: new Date().toISOString(),
    attempts: attempts,
    type: type,
    topicName: topicName || topicId,
    subjectName: subjectName || "General" 
  }, { merge: true });
};

export async function syncQuizStats(
  uid: string,
  scorePercent: number,
  sessionDurationSeconds: number
): Promise<void> {
  const { firestore: db } = initializeFirebase();
  if (!db) return;

  try {
    const userRef = doc(db, 'users', uid);
    const snap = await getDoc(userRef);
    const data = snap.exists() ? snap.data() : {};

    const totalQuizAttempts = data.totalQuizAttempts ?? 0;
    const totalQuizScoreSum = data.totalQuizScoreSum ?? 0;
    const totalTimeStudiedSeconds = data.totalTimeStudiedSeconds ?? 0;

    const newAttempts = totalQuizAttempts + 1;
    const newScoreSum = totalQuizScoreSum + scorePercent;
    const newAvg = Math.round(newScoreSum / newAttempts);
    const newTime = totalTimeStudiedSeconds + sessionDurationSeconds;

    updateDocumentNonBlocking(userRef, {
      totalQuizAttempts: newAttempts,
      totalQuizScoreSum: newScoreSum,
      avgQuizScore: newAvg,
      totalTimeStudiedSeconds: newTime,
    });
  } catch (err) {
    console.error("Failed to sync quiz stats:", err);
  }
}


