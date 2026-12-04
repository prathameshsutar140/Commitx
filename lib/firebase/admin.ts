import { initializeApp, getApps, getApp, cert, type App } from 'firebase-admin/app';
import { getFirestore, type Firestore } from 'firebase-admin/firestore';
import firebaseAppletConfig from '@/firebase-applet-config.json';

export const COLLECTIONS = {
  USERS: 'users',
  DEVELOPER_PROFILES: 'developerProfiles',
  GITHUB_CONNECTIONS: 'githubConnections',
  REPOSITORIES: 'repositories',
  REPOSITORY_LANGUAGES: 'repositoryLanguages',
  CONTRIBUTION_SNAPSHOTS: 'contributionSnapshots',
  CONTRIBUTION_DAYS: 'contributionDays',
  ACTIVITY_EVENTS: 'activityEvents',
  DEVELOPER_METRICS: 'developerMetrics',
  ACHIEVEMENTS: 'achievements',
  USER_ACHIEVEMENTS: 'userAchievements',
  AI_INSIGHTS: 'aiInsights',
  GENERATED_CARDS: 'generatedCards',
  CARD_CONFIGURATIONS: 'cardConfigurations',
  SYNC_JOBS: 'syncJobs',
  API_KEYS: 'apiKeys',
  AUDIT_LOGS: 'auditLogs',
  USER_PRIVACY_SETTINGS: 'userPrivacySettings',
} as const;

let cachedDb: Firestore | null = null;

export function getAdminApp(): App | null {
  if (getApps().length > 0) {
    return getApp();
  }

  const projectId =
    process.env.FIREBASE_PROJECT_ID ||
    (firebaseAppletConfig.projectId !== 'remixed-project-id'
      ? firebaseAppletConfig.projectId
      : '');

  if (!projectId) {
    return null;
  }

  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');

  if (clientEmail && privateKey) {
    return initializeApp({
      credential: cert({
        projectId,
        clientEmail,
        privateKey,
      }),
      projectId,
    });
  }

  return initializeApp({ projectId });
}

export function getAdminDb(): Firestore | null {
  if (cachedDb) return cachedDb;
  const app = getAdminApp();
  if (!app) return null;

  const databaseId =
    process.env.FIREBASE_DATABASE_ID ||
    (firebaseAppletConfig.firestoreDatabaseId !== 'remixed-firestore-database-id'
      ? firebaseAppletConfig.firestoreDatabaseId
      : '');

  cachedDb =
    databaseId && databaseId !== '(default)'
      ? getFirestore(app, databaseId)
      : getFirestore(app);

  return cachedDb;
}

export function isFirestorePermissionError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const msg = err instanceof Error ? err.message : String(err);
  const code = (err as { code?: unknown }).code;
  return (
    code === 7 ||
    code === 'permission-denied' ||
    msg.includes('PERMISSION_DENIED') ||
    msg.includes('Could not load the default credentials')
  );
}

/**
 * Deletes all documents belonging to a user across all CommitX Firestore collections
 * in atomic 400-operation batches.
 */
export async function deleteUserWorkspaceData(userId: string, username: string): Promise<number> {
  const db = getAdminDb();
  if (!db) return 0;

  const userOwnedCollections = [
    COLLECTIONS.REPOSITORIES,
    COLLECTIONS.REPOSITORY_LANGUAGES,
    COLLECTIONS.CONTRIBUTION_SNAPSHOTS,
    COLLECTIONS.CONTRIBUTION_DAYS,
    COLLECTIONS.ACTIVITY_EVENTS,
    COLLECTIONS.USER_ACHIEVEMENTS,
    COLLECTIONS.AI_INSIGHTS,
    COLLECTIONS.GENERATED_CARDS,
    COLLECTIONS.CARD_CONFIGURATIONS,
    COLLECTIONS.SYNC_JOBS,
    COLLECTIONS.API_KEYS,
    COLLECTIONS.AUDIT_LOGS,
  ];

  let deletedCount = 0;

  for (const colName of userOwnedCollections) {
    let hasMore = true;
    while (hasMore) {
      const snap = await db
        .collection(colName)
        .where('userId', '==', userId)
        .limit(400)
        .get();

      if (snap.empty) {
        hasMore = false;
        break;
      }

      const batch = db.batch();
      snap.docs.forEach((d) => batch.delete(d.ref));
      await batch.commit();
      deletedCount += snap.size;
      if (snap.size < 400) hasMore = false;
    }
  }

  // Delete 1:1 keyed documents atomically
  const directBatch = db.batch();
  directBatch.delete(db.collection(COLLECTIONS.USERS).doc(userId));
  directBatch.delete(db.collection(COLLECTIONS.GITHUB_CONNECTIONS).doc(userId));
  directBatch.delete(db.collection(COLLECTIONS.DEVELOPER_METRICS).doc(userId));
  directBatch.delete(db.collection(COLLECTIONS.USER_PRIVACY_SETTINGS).doc(userId));
  if (username) {
    directBatch.delete(
      db.collection(COLLECTIONS.DEVELOPER_PROFILES).doc(username.toLowerCase())
    );
  }
  await directBatch.commit();
  deletedCount += 5;

  return deletedCount;
}
