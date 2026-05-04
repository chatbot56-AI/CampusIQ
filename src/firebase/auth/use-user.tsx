'use client';
import { useState, useEffect } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import { getDoc, doc } from 'firebase/firestore';
import { useAuth, useFirestore } from '../provider';
import { checkAndResetStreakOnLogin, UserData } from '../firestore/streak-logic';
import { updateDocumentNonBlocking } from '../non-blocking-updates';

export function useUser() {
  const auth = useAuth();
  const db = useFirestore();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    return onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      setLoading(false);

      if (firebaseUser && db) {
        try {
          const userRef = doc(db, 'users', firebaseUser.uid);
          const snap = await getDoc(userRef);
          if (snap.exists()) {
            const userData = snap.data() as UserData;
            const patch = checkAndResetStreakOnLogin(userData);
            if (patch) {
              updateDocumentNonBlocking(userRef, patch);
            }
          }
        } catch (error) {
          console.error("Failed to check streak on login:", error);
        }
      }
    });
  }, [auth, db]);

  return { user, loading };
}
