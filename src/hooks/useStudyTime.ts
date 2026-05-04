import { useState, useEffect, useRef } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { flushStudyTime } from '@/firebase/non-blocking-updates';

import { User } from 'firebase/auth';
import { Firestore } from 'firebase/firestore';

export function useStudyTime(userId: string | undefined, db: Firestore | null, user: User | null, flushRef?: React.MutableRefObject<() => Promise<void>>) {
  const [totalSeconds, setTotalSeconds] = useState(0);
  const [todaySeconds, setTodaySeconds] = useState(0);
  const [isActive, setIsActive] = useState(false);
  
  const sessionSecondsRef = useRef(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // Read initial data and set up onSnapshot
  useEffect(() => {
    // BUG FIX — do not start timer or flush if user is not authenticated
    if (!userId || !db) return;

    const lifetimeRef = doc(db, 'users', userId, 'studyTime', 'lifetime');
    
    // Listen for real-time updates (from this tab or other tabs)
    const unsubscribe = onSnapshot(lifetimeRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        const today = new Date().toLocaleDateString('en-CA');
        
        // Add current un-flushed sessionSeconds to the displayed total to make it "live"
        setTotalSeconds((data.totalSeconds || 0) + sessionSecondsRef.current);
        
        if (data.lastUpdated === today) {
          setTodaySeconds((data.todaySeconds || 0) + sessionSecondsRef.current);
        } else {
          setTodaySeconds(sessionSecondsRef.current);
        }
      }
    }, (error) => {
      // Suppress the permission-denied error from the console if rules aren't deployed yet
      if (error.code === 'permission-denied') return;
      console.error("useStudyTime onSnapshot error:", error);
    });

    return () => {
      try {
        unsubscribe();
      } catch {
        // Suppress internal Firestore assertion failures during cleanup (ID: ca9)
      }
    };
  }, [userId, db]);

  // Handle the active timer
  useEffect(() => {
    // BUG FIX — do not start timer or flush if user is not authenticated
    if (!userId || !user || !db) return;

    const startTimer = () => {
      setIsActive(true);
      intervalRef.current = setInterval(() => {
        sessionSecondsRef.current += 1;
        
        // Update display state every second
        setTotalSeconds(prev => prev + 1);
        setTodaySeconds(prev => prev + 1);

        // 30 second heartbeat flush
        if (sessionSecondsRef.current > 0 && sessionSecondsRef.current % 30 === 0) {
          const flushed = sessionSecondsRef.current;
          sessionSecondsRef.current = 0;
          // BUG FIX — only flush if userId is confirmed
          if (!userId) return;
          flushStudyTime(db, userId, flushed);
        }
      }, 1000);
    };

    if (flushRef) {
      flushRef.current = async () => {
        if (sessionSecondsRef.current > 0) {
          const flushed = sessionSecondsRef.current;
          sessionSecondsRef.current = 0;
          // BUG FIX — only flush if userId is confirmed
          if (!userId) return;
          await flushStudyTime(db, userId, flushed);
        }
      };
    }

    const stopTimer = () => {
      setIsActive(false);
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        stopTimer();
        if (sessionSecondsRef.current > 0) {
          const flushed = sessionSecondsRef.current;
          sessionSecondsRef.current = 0;
          // BUG FIX — only flush if userId is confirmed
          if (!userId) return;
          flushStudyTime(db, userId, flushed);
        }
      } else if (document.visibilityState === 'visible') {
        startTimer();
      }
    };

    // Start timer initially if visible
    if (document.visibilityState === 'visible') {
      startTimer();
    }

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      stopTimer();
      if (sessionSecondsRef.current > 0) {
        const flushed = sessionSecondsRef.current;
        sessionSecondsRef.current = 0;
        // BUG FIX — only flush if userId is confirmed
        if (!userId) return;
        flushStudyTime(db, userId, flushed);
      }
    };
  }, [userId, user, db]);

  // Before unload beacon flush
  useEffect(() => {
    // BUG FIX — do not start timer or flush if user is not authenticated
    if (!userId || !user) return;

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (sessionSecondsRef.current > 0) {
        const currentSession = sessionSecondsRef.current;
        sessionSecondsRef.current = 0; // Prevent double flush
        
        // Use fetch with keepalive as a modern alternative to sendBeacon that supports headers
        // BUG FIX — only flush if userId is confirmed
        if (!userId) return;
        user.getIdToken().then(token => {
          fetch('/api/study-time/flush', {
            method: 'POST',
            keepalive: true,
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ userId, sessionSeconds: currentSession })
          }).catch(err => console.error("Error flushing on unload", err));
        }).catch(err => console.error("Error getting token for unload", err));
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [userId, user]);

  return { totalSeconds, todaySeconds, isActive };
}
