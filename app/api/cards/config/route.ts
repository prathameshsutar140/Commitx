import { NextRequest, NextResponse } from 'next/server';
import { getCommitXSession } from '@/lib/auth/auth';
import { COLLECTIONS, getAdminDb, isFirestorePermissionError } from '@/lib/firebase/admin';
import { cardConfigSaveSchema } from '@/lib/validation/schemas';

export async function GET() {
  const session = await getCommitXSession();
  if (!session) {
    return NextResponse.json({ configs: [] });
  }

  const db = getAdminDb();
  if (!db) {
    return NextResponse.json({ configs: [] });
  }

  try {
    const snap = await db
      .collection(COLLECTIONS.CARD_CONFIGURATIONS)
      .where('userId', '==', session.userId)
      .limit(20)
      .get();

    return NextResponse.json({ configs: snap.docs.map((d) => d.data()) });
  } catch (err) {
    if (isFirestorePermissionError(err)) {
      return NextResponse.json({ configs: [] });
    }
    return NextResponse.json({ error: 'Failed to load configurations' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const session = await getCommitXSession();
  if (!session) {
    return NextResponse.json(
      { error: 'Sign in with GitHub to save README Studio presets.' },
      { status: 401 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const parsed = cardConfigSaveSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid card configuration' }, { status: 400 });
  }

  const db = getAdminDb();
  if (!db) {
    return NextResponse.json({ error: 'Firestore Admin SDK unavailable' }, { status: 503 });
  }

  try {
    const id = `${session.userId}_${parsed.data.cardType}`;
    const doc = {
      id,
      userId: session.userId,
      ...parsed.data,
      updatedAt: new Date().toISOString(),
    };
    await db.collection(COLLECTIONS.CARD_CONFIGURATIONS).doc(id).set(doc, { merge: true });
    return NextResponse.json({ config: doc });
  } catch (err) {
    if (isFirestorePermissionError(err)) {
      return NextResponse.json({ error: 'Firestore permissions required' }, { status: 403 });
    }
    return NextResponse.json({ error: 'Failed to save configuration' }, { status: 500 });
  }
}
