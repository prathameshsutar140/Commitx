import { NextRequest, NextResponse } from 'next/server';
import { getCommitXSession } from '@/lib/auth/auth';
import { COLLECTIONS, getAdminDb, isFirestorePermissionError } from '@/lib/firebase/admin';
import { getWorkspaceForCurrentUser } from '@/lib/services/workspace-service';
import { generateDeveloperInsightWithGemini } from '@/features/ai-insights/gemini-service';
import { aiInsightRequestSchema } from '@/lib/validation/schemas';
import { checkRateLimit } from '@/lib/security/rate-limit';

export async function GET() {
  const workspace = await getWorkspaceForCurrentUser();
  return NextResponse.json({ insights: workspace.insights });
}

export async function POST(req: NextRequest) {
  const session = await getCommitXSession();
  const rateId = session ? `ai:${session.userId}` : `ai:${req.headers.get('x-forwarded-for') || 'preview'}`;
  const rate = checkRateLimit(rateId, { limit: 12, windowMs: 60_000 });
  if (!rate.allowed) {
    return NextResponse.json(
      { error: 'AI insight rate limit reached. Please wait a minute.' },
      { status: 429, headers: rate.headers }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body' }, { status: 400 });
  }

  const parsed = aiInsightRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid AI insight parameters', details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  try {
    const workspace = await getWorkspaceForCurrentUser(parsed.data.year ?? 2026);
    const insight = await generateDeveloperInsightWithGemini({
      workspace,
      kind: parsed.data.kind,
      userPrompt: parsed.data.prompt,
    });

    if (session) {
      const db = getAdminDb();
      if (db) {
        try {
          await db.collection(COLLECTIONS.AI_INSIGHTS).doc(insight.id).set(insight);
        } catch (err) {
          if (!isFirestorePermissionError(err)) {
            throw err;
          }
        }
      }
    }

    return NextResponse.json({ insight });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to generate AI insight.';
    const status = message.includes('GEMINI_API_KEY') ? 503 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
