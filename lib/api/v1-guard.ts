import { NextRequest, NextResponse } from 'next/server';
import { COLLECTIONS, getAdminDb, isFirestorePermissionError } from '@/lib/firebase/admin';
import { hashApiKey } from '@/lib/security/encryption';
import { checkRateLimit } from '@/lib/security/rate-limit';
import { getPublicDeveloperData } from '@/lib/services/workspace-service';
import { usernameSchema } from '@/lib/validation/schemas';
import type { WorkspacePayload } from '@/types/commitx';

export const PUBLIC_API_CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-API-Key',
  'Cache-Control': 'public, max-age=60, s-maxage=300, stale-while-revalidate=600',
};

export async function validatePublicApiRequest(
  req: NextRequest,
  usernameRaw: string
): Promise<
  | { ok: true; data: WorkspacePayload; headers: Record<string, string> }
  | { ok: false; response: NextResponse }
> {
  const parsedUser = usernameSchema.safeParse(usernameRaw);
  if (!parsedUser.success) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'Invalid GitHub username format', code: 'INVALID_USERNAME' },
        { status: 400, headers: PUBLIC_API_CORS_HEADERS }
      ),
    };
  }

  const rawKey =
    req.headers.get('x-api-key')?.trim() ||
    req.headers.get('authorization')?.replace(/^Bearer\s+/i, '').trim() ||
    '';

  let limit = 30;
  let rateIdentifier = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'anon';

  if (rawKey) {
    const db = getAdminDb();
    if (!db) {
      return {
        ok: false,
        response: NextResponse.json(
          { error: 'API key verification unavailable', code: 'SERVICE_UNAVAILABLE' },
          { status: 503, headers: PUBLIC_API_CORS_HEADERS }
        ),
      };
    }

    try {
      const keyHash = hashApiKey(rawKey);
      const keySnap = await db
        .collection(COLLECTIONS.API_KEYS)
        .where('keyHash', '==', keyHash)
        .limit(1)
        .get();

      if (keySnap.empty || keySnap.docs[0].data()?.status !== 'active') {
        return {
          ok: false,
          response: NextResponse.json(
            { error: 'Invalid or revoked API key', code: 'INVALID_API_KEY' },
            { status: 401, headers: PUBLIC_API_CORS_HEADERS }
          ),
        };
      }

      const keyDoc = keySnap.docs[0];
      limit = 300;
      rateIdentifier = `key:${keyDoc.id}`;
      // Update lastUsedAt asynchronously without blocking response
      void keyDoc.ref.set({ lastUsedAt: new Date().toISOString() }, { merge: true });
    } catch (err) {
      if (isFirestorePermissionError(err)) {
        return {
          ok: false,
          response: NextResponse.json(
            { error: 'Invalid or unverifiable API key', code: 'INVALID_API_KEY' },
            { status: 401, headers: PUBLIC_API_CORS_HEADERS }
          ),
        };
      }
      throw err;
    }
  }

  const rate = checkRateLimit(rateIdentifier, { limit, windowMs: 60_000 });
  const headers = {
    ...PUBLIC_API_CORS_HEADERS,
    ...rate.headers,
  };

  if (!rate.allowed) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'Rate limit exceeded. Provide a CommitX API key for higher limits.', code: 'RATE_LIMITED' },
        { status: 429, headers }
      ),
    };
  }

  const yearParam = Number(req.nextUrl.searchParams.get('year') || '2026');
  const year = Number.isInteger(yearParam) && yearParam >= 2008 && yearParam <= 2030 ? yearParam : 2026;

  const publicData = await getPublicDeveloperData(parsedUser.data, year);
  if (!publicData.found || !publicData.data) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: `Developer @${parsedUser.data} not found`, code: 'NOT_FOUND' },
        { status: 404, headers }
      ),
    };
  }

  if (!publicData.isPublic) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'This developer profile is private', code: 'PROFILE_PRIVATE' },
        { status: 403, headers }
      ),
    };
  }

  return { ok: true, data: publicData.data, headers };
}
