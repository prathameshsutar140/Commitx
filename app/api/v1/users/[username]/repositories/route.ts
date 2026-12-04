import { NextRequest, NextResponse } from 'next/server';
import { PUBLIC_API_CORS_HEADERS, validatePublicApiRequest } from '@/lib/api/v1-guard';
import { paginationSchema } from '@/lib/validation/schemas';

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: PUBLIC_API_CORS_HEADERS });
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ username: string }> }
) {
  const { username } = await context.params;
  const guard = await validatePublicApiRequest(req, username);
  if (!guard.ok) return guard.response;

  const d = guard.data;
  if (!d.privacy.showRepositories) {
    return NextResponse.json(
      { error: 'Repositories are hidden by profile privacy settings', code: 'METRIC_PRIVATE' },
      { status: 403, headers: guard.headers }
    );
  }

  const parsedPage = paginationSchema.safeParse({
    limit: req.nextUrl.searchParams.get('limit') ?? 25,
    cursor: req.nextUrl.searchParams.get('cursor') ?? undefined,
  });
  const limit = parsedPage.success ? parsedPage.data.limit : 25;
  const offset = parsedPage.success && parsedPage.data.cursor ? Number(parsedPage.data.cursor) || 0 : 0;

  // Strictly enforce public repositories only on public API
  const publicRepos = d.repositories.filter((r) => !r.isPrivate);
  const sliced = publicRepos.slice(offset, offset + limit);
  const nextCursor = offset + limit < publicRepos.length ? String(offset + limit) : null;

  return NextResponse.json(
    {
      version: 'v1',
      username: d.profile.username,
      total: publicRepos.length,
      nextCursor,
      repositories: sliced,
    },
    { status: 200, headers: guard.headers }
  );
}
