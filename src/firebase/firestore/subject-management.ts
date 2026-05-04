import { doc } from "firebase/firestore";
import { initializeFirebase } from "@/firebase/index";
import { deleteDocumentNonBlocking } from "../non-blocking-updates";

/**
 * Deactivates a subject from the user's dashboard.
 * Removes only the `activeSubjects` entry — learningProgress is preserved
 * so the user retains their mastery scores and can re-enroll later.
 */
export const deactivateSubject = (userId: string, subjectId: string) => {
  const { firestore: db } = initializeFirebase();
  const activeSubjectRef = doc(db, 'users', userId, 'activeSubjects', subjectId);
  deleteDocumentNonBlocking(activeSubjectRef);
};
