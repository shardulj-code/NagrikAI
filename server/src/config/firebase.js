import { initializeApp, getApps, applicationDefault } from 'firebase-admin/app';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import { getAuth } from 'firebase-admin/auth';
import { env } from './env.js';

let firestoreDb = null;
let firebaseAuth = null;
let firebaseReady = false;

export function initFirebaseAdmin() {
  if (firebaseReady) return { db: firestoreDb, auth: firebaseAuth, ready: true };

  const hasAdcOrProject = Boolean(
    env.firebaseProjectId || process.env.GOOGLE_APPLICATION_CREDENTIALS || process.env.K_SERVICE
  );

  if (!hasAdcOrProject) {
    return { db: null, auth: null, ready: false };
  }

  try {
    const app = getApps().length
      ? getApps()[0]
      : initializeApp({
          credential: applicationDefault(),
          ...(env.firebaseProjectId ? { projectId: env.firebaseProjectId } : {}),
        });
    firestoreDb = getFirestore(app);
    firebaseAuth = getAuth(app);
    firebaseReady = true;
    return { db: firestoreDb, auth: firebaseAuth, ready: true };
  } catch (err) {
    console.warn('Firebase Admin initialization skipped:', err.message);
    return { db: null, auth: null, ready: false };
  }
}

export { FieldValue };
