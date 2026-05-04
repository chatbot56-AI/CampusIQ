'use server';

import { initializeFirebase } from '@/firebase';
import { doc, writeBatch } from 'firebase/firestore';
import { FINALIZED_2ND_YEAR_CURRICULUM } from '@/lib/curriculum';

export async function seedSyllabus() {
  const { firestore } = initializeFirebase();
  const batch = writeBatch(firestore);
  const now = new Date().toISOString();

  FINALIZED_2ND_YEAR_CURRICULUM.forEach((sub: any) => {
    const ref = doc(firestore, 'subjects', sub.id);
    const { units, ...data } = sub;
    batch.set(ref, { ...data, createdAt: now, updatedAt: now }, { merge: true });

    if (units) {
      units.forEach((unit: any) => {
        const uRef = doc(firestore, 'subjects', sub.id, 'units', unit.id);
        const { topics, ...uData } = unit;
        batch.set(uRef, { ...uData, subjectId: sub.id, createdAt: now, updatedAt: now }, { merge: true });

        if (topics) {
          topics.forEach((topic: any) => {
            const tRef = doc(firestore, 'subjects', sub.id, 'units', unit.id, 'topics', topic.id);
            batch.set(tRef, { ...topic, subjectId: sub.id, unitId: unit.id, createdAt: now, updatedAt: now }, { merge: true });
          });
        }
      });
    }
  });

  await batch.commit();
  return { success: true };
}