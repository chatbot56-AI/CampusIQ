import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Formats seconds → { hrs: "1.5 hrs", display: "1h 30m", todayDisplay: "1h 30m today" }
export function formatStudyTime(totalSeconds: number): { hrs: string, display: string, todayDisplay: string } {
  let hrsStr = "0.0 hrs";
  let displayStr = "0m";
  let todayDisplayStr = "0m today";

  if (totalSeconds > 0) {
    if (totalSeconds < 3600) {
      const mins = Math.round(totalSeconds / 60);
      hrsStr = `${(totalSeconds / 3600).toFixed(1)} hrs`;
      displayStr = `${mins}m`;
      todayDisplayStr = `${mins}m today`;
    } else {
      const hrs = (totalSeconds / 3600).toFixed(1);
      const exactHrs = Math.floor(totalSeconds / 3600);
      const mins = Math.round((totalSeconds % 3600) / 60);
      
      hrsStr = `${hrs} hrs`;
      if (mins === 0) {
        displayStr = `${exactHrs}h`;
        todayDisplayStr = `${exactHrs}h today`;
      } else {
        displayStr = `${exactHrs}h ${mins}m`;
        todayDisplayStr = `${exactHrs}h ${mins}m today`;
      }
    }
  }

  return { hrs: hrsStr, display: displayStr, todayDisplay: todayDisplayStr };
}

// Formats score → "72%" with fallback
export function formatAvgScore(avg: number | undefined | null): string {
  if (avg === undefined || avg === null || isNaN(avg)) return '0%';
  return `${Math.round(avg)}%`;
}

export function computeSubjectMastery(
  allTopicIds: string[],
  passedTopicIds: Set<string>
): number {
  if (allTopicIds.length === 0) return 0;
  const passed = allTopicIds.filter(id => passedTopicIds.has(id)).length;
  return Math.round((passed / allTopicIds.length) * 100);
}
