// MASTERY CALCULATION — Core utility for computing topic mastery percentages

export interface TopicProgress {
  totalCorrect: number;
  totalAttempted: number;
  attemptCount: number;
  lastAttemptDate: Date | null;
}

export interface MasteryResult {
  masteryPercent: number;
  masteryLabel: string;
  quizAccuracy: number;
  consistencyScore: number;
  recencyScore: number;
}

/**
 * Calculates a weighted mastery percentage for a topic.
 *
 * Formula:
 *   masteryPercent = round(
 *     (quizAccuracy * 0.60) +
 *     (consistencyScore * 0.25) +
 *     (recencyScore * 0.15)
 *   )
 *
 * - Quiz Accuracy (60%):  (totalCorrect / totalAttempted) * 100
 * - Consistency  (25%):   min(attemptCount / 5, 1) * 100
 * - Recency      (15%):   max(0, 100 - (daysSinceLastAttempt * 5))
 */
export function calculateMastery(progress: TopicProgress): MasteryResult {
  // Quiz accuracy score (weight: 60%)
  const quizAccuracy =
    progress.totalAttempted > 0
      ? (progress.totalCorrect / progress.totalAttempted) * 100
      : 0;

  // Attempt consistency score (weight: 25%)
  const consistencyScore = Math.min(progress.attemptCount / 5, 1) * 100;

  // Recency score (weight: 15%)
  let recencyScore = 0;
  if (progress.lastAttemptDate) {
    const now = new Date();
    const last =
      progress.lastAttemptDate instanceof Date
        ? progress.lastAttemptDate
        : new Date(progress.lastAttemptDate);
    const diffMs = now.getTime() - last.getTime();
    const daysSinceLastAttempt = Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)));
    recencyScore = Math.max(0, 100 - daysSinceLastAttempt * 5);
  }

  // Final weighted mastery
  const raw =
    quizAccuracy * 0.6 +
    consistencyScore * 0.25 +
    recencyScore * 0.15;

  const masteryPercent = Math.min(100, Math.max(0, Math.round(raw)));
  const masteryLabel = getMasteryLabel(masteryPercent);

  return {
    masteryPercent,
    masteryLabel,
    quizAccuracy: Math.round(quizAccuracy),
    consistencyScore: Math.round(consistencyScore),
    recencyScore: Math.round(recencyScore),
  };
}

/**
 * Maps a mastery percentage to a human-readable label.
 */
export function getMasteryLabel(percent: number): string {
  if (percent >= 90) return 'Expert';
  if (percent >= 71) return 'Advanced';
  if (percent >= 41) return 'Proficient';
  if (percent >= 21) return 'Developing';
  return 'Beginner';
}

/**
 * Returns a Tailwind text-color class for a mastery percentage.
 */
export function getMasteryColor(percent: number): string {
  if (percent >= 90) return 'text-green-500';
  if (percent >= 71) return 'text-blue-500';
  if (percent >= 41) return 'text-yellow-500';
  if (percent >= 21) return 'text-orange-500';
  return 'text-red-500';
}
