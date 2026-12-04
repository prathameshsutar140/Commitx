import { NextRequest, NextResponse } from 'next/server';
import crypto from 'node:crypto';
import { getAuthSecret, isGitHubOAuthConfigured } from '@/lib/auth/auth';

export async function GET(req: NextRequest) {
  if (!isGitHubOAuthConfigured()) {
    return NextResponse.json(
      {
        error: 'GitHub OAuth credentials (AUTH_GITHUB_ID, AUTH_GITHUB_SECRET) are not configured on this server.',
        configured: false,
      },
      { status: 503 }
    );
  }

  const includePrivate = req.nextUrl.searchParams.get('include_private') === 'true';
  const scope = includePrivate ? 'read:user user:email repo' : 'read:user user:email';

  const nonce = crypto.randomBytes(20).toString('hex');
  const sig = crypto.createHmac('sha256', getAuthSecret()).update(nonce).digest('hex');
  const state = `${nonce}.${sig}`;

  const appUrl = (process.env.APP_URL || req.nextUrl.origin).replace(/\/$/, '');
  const redirectUri = `${appUrl}/api/auth/github/callback`;

  const params = new URLSearchParams({
    client_id: process.env.AUTH_GITHUB_ID!,
    redirect_uri: redirectUri,
    scope,
    state,
  });

  const url = `https://github.com/login/oauth/authorize?${params.toString()}`;
  const res = NextResponse.json({ url, scope, redirectUri });

  const isHttps = appUrl.startsWith('https://');
  res.cookies.set('commitx_oauth_state', state, {
    httpOnly: true,
    secure: isHttps,
    sameSite: isHttps ? 'none' : 'lax',
    path: '/',
    maxAge: 600,
    ...(isHttps ? { partitioned: true } : {}),
  });

  return res;
}
