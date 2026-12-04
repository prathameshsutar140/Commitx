import NextAuth, { type NextAuthConfig } from 'next-auth';
import GitHub from 'next-auth/providers/github';
import crypto from 'node:crypto';
import { cookies } from 'next/headers';
import { COLLECTIONS, getAdminDb, isFirestorePermissionError } from '@/lib/firebase/admin';
import { encryptToken } from '@/lib/security/encryption';

let ephemeralAuthSecret: string | null = null;

export function getAuthSecret(): string {
  const configured = process.env.AUTH_SECRET?.trim();
  if (configured) return configured;
  if (!ephemeralAuthSecret) {
    ephemeralAuthSecret = crypto.randomBytes(32).toString('hex');
  }
  return ephemeralAuthSecret;
}

export const POPUP_SESSION_COOKIE = 'commitx_popup_session';

export interface CommitXSessionUser {
  userId: string;
  githubId: string;
  username: string;
  name: string | null;
  email: string | null;
  avatarUrl: string | null;
  scopes: string;
}

export function signPopupSession(payload: CommitXSessionUser): string {
  const data = Buffer.from(
    JSON.stringify({ ...payload, exp: Date.now() + 7 * 24 * 60 * 60 * 1000 }),
    'utf8'
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', getAuthSecret())
    .update(data)
    .digest('base64url');
  return `${data}.${sig}`;
}

export function verifyPopupSession(token: string): CommitXSessionUser | null {
  try {
    const [data, sig] = token.split('.');
    if (!data || !sig) return null;
    const expectedSig = crypto
      .createHmac('sha256', getAuthSecret())
      .update(data)
      .digest('base64url');
    const bufA = Buffer.from(sig, 'utf8');
    const bufB = Buffer.from(expectedSig, 'utf8');
    if (bufA.length !== bufB.length || !crypto.timingSafeEqual(bufA, bufB)) {
      return null;
    }
    const parsed = JSON.parse(Buffer.from(data, 'base64url').toString('utf8')) as CommitXSessionUser & {
      exp: number;
    };
    if (!parsed.exp || parsed.exp < Date.now()) return null;
    return {
      userId: parsed.userId,
      githubId: parsed.githubId,
      username: parsed.username,
      name: parsed.name,
      email: parsed.email,
      avatarUrl: parsed.avatarUrl,
      scopes: parsed.scopes,
    };
  } catch {
    return null;
  }
}

export async function persistGitHubOAuthAccount(params: {
  githubId: string;
  username: string;
  name: string | null;
  email: string | null;
  avatarUrl: string | null;
  accessToken: string;
  scopes: string;
  includePrivateRepos?: boolean;
}) {
  const db = getAdminDb();
  const userId = `gh_${params.githubId}`;
  const now = new Date().toISOString();
  const normalizedUsername = params.username.toLowerCase();

  if (!db) {
    return { userId, persisted: false };
  }

  try {
    const encrypted = encryptToken(params.accessToken);
    const batch = db.batch();

    const userRef = db.collection(COLLECTIONS.USERS).doc(userId);
    const existingUser = await userRef.get();
    batch.set(
      userRef,
      {
        id: userId,
        githubId: params.githubId,
        username: normalizedUsername,
        name: params.name,
        email: params.email,
        avatarUrl: params.avatarUrl,
        role: 'user',
        createdAt: existingUser.exists ? existingUser.data()?.createdAt || now : now,
        updatedAt: now,
      },
      { merge: true }
    );

    const connRef = db.collection(COLLECTIONS.GITHUB_CONNECTIONS).doc(userId);
    batch.set(
      connRef,
      {
        userId,
        githubUserId: params.githubId,
        username: normalizedUsername,
        encryptedAccessToken: encrypted.encryptedAccessToken,
        iv: encrypted.iv,
        authTag: encrypted.authTag,
        scopes: params.scopes,
        includePrivateRepos: Boolean(params.includePrivateRepos),
        status: 'connected',
        connectedAt: now,
        updatedAt: now,
      },
      { merge: true }
    );

    const profileRef = db.collection(COLLECTIONS.DEVELOPER_PROFILES).doc(normalizedUsername);
    const existingProfile = await profileRef.get();
    if (!existingProfile.exists) {
      batch.set(profileRef, {
        userId,
        username: normalizedUsername,
        displayName: params.name || params.username,
        bio: null,
        avatarUrl: params.avatarUrl,
        githubUrl: `https://github.com/${params.username}`,
        location: null,
        company: null,
        blog: null,
        followers: 0,
        following: 0,
        publicReposCount: 0,
        isPublic: true,
        timezone: 'UTC',
        lastSyncedAt: null,
        updatedAt: now,
      });
    }

    const privacyRef = db.collection(COLLECTIONS.USER_PRIVACY_SETTINGS).doc(userId);
    const existingPrivacy = await privacyRef.get();
    if (!existingPrivacy.exists) {
      batch.set(privacyRef, {
        userId,
        publicProfileEnabled: true,
        showStreaks: true,
        showContributions: true,
        showLanguages: true,
        showRepositories: true,
        showAchievements: true,
        showActivityScore: true,
        showAiSummariesPublicly: false,
        allowAiProcessing: true,
        includePrivateInAi: false,
        timezone: 'UTC',
        updatedAt: now,
      });
    }

    const auditRef = db.collection(COLLECTIONS.AUDIT_LOGS).doc();
    batch.set(auditRef, {
      id: auditRef.id,
      userId,
      action: 'github_oauth_connected',
      target: normalizedUsername,
      createdAt: now,
    });

    await batch.commit();
    return { userId, persisted: true };
  } catch (err) {
    if (isFirestorePermissionError(err)) {
      return { userId, persisted: false };
    }
    throw err;
  }
}

const isHttpsRuntime =
  process.env.APP_URL?.startsWith('https://') || process.env.NODE_ENV === 'production';

export const authConfig: NextAuthConfig = {
  secret: getAuthSecret(),
  trustHost: true,
  session: {
    strategy: 'jwt',
    maxAge: 7 * 24 * 60 * 60,
  },
  cookies: isHttpsRuntime
    ? {
        sessionToken: {
          name: '__Secure-authjs.session-token',
          options: {
            httpOnly: true,
            sameSite: 'none',
            path: '/',
            secure: true,
          },
        },
      }
    : undefined,
  providers: process.env.AUTH_GITHUB_ID && process.env.AUTH_GITHUB_SECRET
    ? [
        GitHub({
          clientId: process.env.AUTH_GITHUB_ID,
          clientSecret: process.env.AUTH_GITHUB_SECRET,
          authorization: {
            params: {
              // Least-privilege default: public profile & public repositories only
              scope: 'read:user user:email',
            },
          },
        }),
      ]
    : [],
  pages: {
    signIn: '/login',
    error: '/login',
  },
  callbacks: {
    async signIn({ user, account, profile }) {
      if (account?.provider === 'github' && account.access_token && profile) {
        const ghProfile = profile as { id?: number | string; login?: string; avatar_url?: string };
        const githubId = String(ghProfile.id || account.providerAccountId);
        const username = ghProfile.login || user.name || `user-${githubId}`;
        const scopes = account.scope || 'read:user user:email';
        await persistGitHubOAuthAccount({
          githubId,
          username,
          name: user.name ?? null,
          email: user.email ?? null,
          avatarUrl: ghProfile.avatar_url || user.image || null,
          accessToken: account.access_token,
          scopes,
          includePrivateRepos: scopes.includes('repo'),
        });
      }
      return true;
    },
    async jwt({ token, account, profile }) {
      if (account?.provider === 'github' && profile) {
        const ghProfile = profile as { id?: number | string; login?: string; avatar_url?: string };
        const githubId = String(ghProfile.id || account.providerAccountId);
        token.userId = `gh_${githubId}`;
        token.githubId = githubId;
        token.username = (ghProfile.login || token.name || `user-${githubId}`).toLowerCase();
        token.scopes = account.scope || 'read:user user:email';
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user && token.userId) {
        (session.user as { id?: string }).id = String(token.userId);
        (session.user as { username?: string }).username = String(token.username || '');
        (session.user as { githubId?: string }).githubId = String(token.githubId || '');
        (session.user as { scopes?: string }).scopes = String(token.scopes || 'read:user');
      }
      return session;
    },
  },
};

export const { handlers, auth, signIn, signOut } = NextAuth(authConfig);

/**
 * Unified server-side session resolver supporting both standard Auth.js sessions
 * and the iframe-safe GitHub OAuth popup session cookie.
 */
export async function getCommitXSession(): Promise<CommitXSessionUser | null> {
  try {
    const cookieStore = await cookies();
    const popupToken = cookieStore.get(POPUP_SESSION_COOKIE)?.value;
    if (popupToken) {
      const verified = verifyPopupSession(popupToken);
      if (verified) return verified;
    }

    const session = await auth();
    if (session?.user) {
      const u = session.user as {
        id?: string;
        githubId?: string;
        username?: string;
        name?: string | null;
        email?: string | null;
        image?: string | null;
        scopes?: string;
      };
      if (u.id && u.username) {
        return {
          userId: u.id,
          githubId: u.githubId || u.id.replace(/^gh_/, ''),
          username: u.username,
          name: u.name ?? null,
          email: u.email ?? null,
          avatarUrl: u.image ?? null,
          scopes: u.scopes || 'read:user',
        };
      }
    }
  } catch {
    return null;
  }
  return null;
}

export function isGitHubOAuthConfigured(): boolean {
  return Boolean(process.env.AUTH_GITHUB_ID && process.env.AUTH_GITHUB_SECRET);
}
