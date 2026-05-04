'use server';

import { initializeFirebase } from '@/firebase';
import { doc, writeBatch } from 'firebase/firestore';
import { type SyllabusOutput } from '@/ai/flows/parse-syllabus-pdf';

/**
 * Saves a structured syllabus to Firestore.
 */
export async function saveSyllabus(data: SyllabusOutput) {
  const { firestore } = initializeFirebase();
  const batch = writeBatch(firestore);
  const now = new Date().toISOString();

  data.subjects.forEach((sub) => {
    const ref = doc(firestore, 'subjects', sub.id);
    batch.set(ref, { ...sub, createdAt: now, updatedAt: now }, { merge: true });
  });

  data.units.forEach((unit) => {
    const ref = doc(firestore, 'subjects', unit.subjectId, 'units', unit.id);
    batch.set(ref, { ...unit, createdAt: now, updatedAt: now }, { merge: true });
  });

  data.topics.forEach((topic) => {
    const ref = doc(firestore, 'subjects', topic.subjectId, 'units', topic.unitId, 'topics', topic.id);
    batch.set(ref, { ...topic, createdAt: now, updatedAt: now }, { merge: true });
  });

  await batch.commit();
  return { success: true };
}