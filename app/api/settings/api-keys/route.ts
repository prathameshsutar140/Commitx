import { NextRequest, NextResponse } from 'next/server';
import { getCommitXSession } from '@/lib/auth/auth';
import { COLLECTIONS, getAdminDb, isFirestorePermissionError } from '@/lib/firebase/admin';
import { generateApiKey } from '@/lib/security/encryption';
import { apiKeyCreateSchema } from '@/lib/validation/schemas';

export async function GET() {
  const session = await getCommitXSession();
  if (!session) {
    return NextResponse.json({ keys: [] });
  }

  const db = getAdminDb();
  if (!db) {
    return NextResponse.json({ keys: [] });
  }

  try {
    const snap = await db
      .collection(COLLECTIONS.API_KEYS)
      .where('userId', '==', session.userId)
      .orderBy('createdAt', 'desc')
      .limit(25)
      .get();

    const keys = snap.docs.map((doc) => {
      const d = doc.data();
      // Never return keyHash
      return {
        id: d.id,
        name: d.name,
        prefix: d.prefix,
        status: d.status,
        lastUsedAt: d.lastUsedAt || null,
        createdAt: d.createdAt,
      };
    });

    return NextResponse.json({ keys });
  } catch (err) {
    if (isFirestorePermissionError(err)) {
      return NextResponse.json({ keys: [] });
    }
    return NextResponse.json({ error: 'Failed to list API keys' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const session = await getCommitXSession();
  if (!session) {
    return NextResponse.json({ error: 'Sign in with GitHub to create API keys.' }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const parsed = apiKeyCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid API key name' }, { status: 400 });
  }

  const db = getAdminDb();
  if (!db) {
    return NextResponse.json({ error: 'Firestore Admin SDK unavailable' }, { status: 503 });
  }

  try {
    const { rawKey, prefix, keyHash } = generateApiKey();
    const nowIso = new Date().toISOString();
    const keyRef = db.collection(COLLECTIONS.API_KEYS).doc();

    const batch = db.batch();
    batch.set(keyRef, {
      id: keyRef.id,
      userId: session.userId,
      name: parsed.data.name,
      prefix,
      keyHash,
      status: 'active',
      lastUsedAt: null,
      createdAt: nowIso,
    });

    const auditRef = db.collection(COLLECTIONS.AUDIT_LOGS).doc();
    batch.set(auditRef, {
      id: auditRef.id,
      userId: session.userId,
      action: 'api_key_created',
      target: prefix,
      createdAt: nowIso,
    });

    await batch.commit();

    // Return secret once upon creation
    return NextResponse.json(
      {
        key: {
          id: keyRef.id,
          name: parsed.data.name,
          prefix,
          status: 'active',
          createdAt: nowIso,
        },
        secretOnce: rawKey,
      },
      { status: 201 }
    );
  } catch (err) {
    if (isFirestorePermissionError(err)) {
      return NextResponse.json({ error: 'Firestore permissions required' }, { status: 403 });
    }
    return NextResponse.json({ error: 'Failed to create API key' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const session = await getCommitXSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const id = req.nextUrl.searchParams.get('id')?.trim();
  if (!id || !/^[a-zA-Z0-9_-]+$/.test(id)) {
    return NextResponse.json({ error: 'Valid API key ID is required' }, { status: 400 });
  }

  const db = getAdminDb();
  if (!db) {
    return NextResponse.json({ error: 'Firestore Admin SDK unavailable' }, { status: 503 });
  }

  try {
    const keyRef = db.collection(COLLECTIONS.API_KEYS).doc(id);
    const snap = await keyRef.get();
    if (!snap.exists || snap.data()?.userId !== session.userId) {
      return NextResponse.json({ error: 'API key not found' }, { status: 404 });
    }

    const batch = db.batch();
    batch.set(keyRef, { status: 'revoked' }, { merge: true });
    const auditRef = db.collection(COLLECTIONS.AUDIT_LOGS).doc();
    batch.set(auditRef, {
      id: auditRef.id,
      userId: session.userId,
      action: 'api_key_revoked',
      target: snap.data()?.prefix || id,
      createdAt: new Date().toISOString(),
    });
    await batch.commit();

    return NextResponse.json({ revoked: true, id });
  } catch (err) {
    if (isFirestorePermissionError(err)) {
      return NextResponse.json({ error: 'Firestore permissions required' }, { status: 403 });
    }
    return NextResponse.json({ error: 'Failed to revoke API key' }, { status: 500 });
  }
}
