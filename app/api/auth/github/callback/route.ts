import { NextRequest, NextResponse } from 'next/server';
import crypto from 'node:crypto';
import {
  getAuthSecret,
  persistGitHubOAuthAccount,
  POPUP_SESSION_COOKIE,
  signPopupSession,
} from '@/lib/auth/auth';

function renderPopupCloseHtml(status: 'success' | 'error', message: string) {
  const safeMsg = message.replace(/[<>&"']/g, '');
  return new NextResponse(
    `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><title>CommitX Authentication</title></head>
<body style="background:#0B0F17;color:#E2E8F0;font-family:system-ui,sans-serif;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;">
  <div style="text-align:center;max-width:360px;padding:24px;">
    <p style="font-size:15px;margin-bottom:8px;">${safeMsg}</p>
    <p style="font-size:13px;color:#94A3B8;">This window will close automatically.</p>
  </div>
  <script>
    if (window.opener) {
      window.opener.postMessage({ type: '${status === 'success' ? 'OAUTH_AUTH_SUCCESS' : 'OAUTH_AUTH_ERROR'}', message: '${safeMsg}' }, '*');
      window.close();
    } else {
      window.location.href = '${status === 'success' ? '/dashboard' : '/login?error=oauth'}';
    }
  </script>
</body>
</html>`,
    {
      status: status === 'success' ? 200 : 400,
      headers: { 'Content-Type': 'text/html; charset=utf-8' },
    }
  );
}

export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get('code');
  const state = req.nextUrl.searchParams.get('state');
  const oauthError = req.nextUrl.searchParams.get('error');

  if (oauthError) {
    return renderPopupCloseHtml('error', 'GitHub authorization was canceled or denied.');
  }

  if (!code || !state) {
    return renderPopupCloseHtml('error', 'Missing OAuth authorization code or state.');
  }

  const cookieState = req.cookies.get('commitx_oauth_state')?.value;
  const [nonce, sig] = state.split('.');
  if (!nonce || !sig || !cookieState || cookieState !== state) {
    return renderPopupCloseHtml('error', 'OAuth state verification failed.');
  }

  const expectedSig = crypto.createHmac('sha256', getAuthSecret()).update(nonce).digest('hex');
  if (sig !== expectedSig) {
    return renderPopupCloseHtml('error', 'Invalid OAuth signature.');
  }

  const clientId = process.env.AUTH_GITHUB_ID;
  const clientSecret = process.env.AUTH_GITHUB_SECRET;
  if (!clientId || !clientSecret) {
    return renderPopupCloseHtml('error', 'Server GitHub OAuth credentials are not configured.');
  }

  const appUrl = (process.env.APP_URL || req.nextUrl.origin).replace(/\/$/, '');
  const redirectUri = `${appUrl}/api/auth/github/callback`;

  try {
    const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        client_id: clientId,
        client_secret: clientSecret,
        code,
        redirect_uri: redirectUri,
      }),
    });

    const tokenJson = (await tokenRes.json()) as {
      access_token?: string;
      scope?: string;
      error_description?: string;
    };

    if (!tokenRes.ok || !tokenJson.access_token) {
      return renderPopupCloseHtml(
        'error',
        tokenJson.error_description || 'Failed to exchange GitHub OAuth code.'
      );
    }

    const userRes = await fetch('https://api.github.com/user', {
      headers: {
        Authorization: `Bearer ${tokenJson.access_token}`,
        Accept: 'application/vnd.github+json',
        'User-Agent': 'CommitX-Analytics',
      },
    });

    if (!userRes.ok) {
      return renderPopupCloseHtml('error', 'Failed to retrieve GitHub user profile.');
    }

    const ghUser = (await userRes.json()) as {
      id: number;
      login: string;
      name: string | null;
      email: string | null;
      avatar_url: string | null;
    };

    const scopes = tokenJson.scope || 'read:user';
    const { userId } = await persistGitHubOAuthAccount({
      githubId: String(ghUser.id),
      username: ghUser.login,
      name: ghUser.name,
      email: ghUser.email,
      avatarUrl: ghUser.avatar_url,
      accessToken: tokenJson.access_token,
      scopes,
      includePrivateRepos: scopes.includes('repo'),
    });

    const sessionCookieValue = signPopupSession({
      userId,
      githubId: String(ghUser.id),
      username: ghUser.login.toLowerCase(),
      name: ghUser.name,
      email: ghUser.email,
      avatarUrl: ghUser.avatar_url,
      scopes,
    });

    const response = renderPopupCloseHtml('success', `Connected @${ghUser.login} to CommitX.`);
    const isHttps = appUrl.startsWith('https://');
    response.cookies.set(POPUP_SESSION_COOKIE, sessionCookieValue, {
      httpOnly: true,
      secure: isHttps,
      sameSite: isHttps ? 'none' : 'lax',
      path: '/',
      maxAge: 7 * 24 * 60 * 60,
      ...(isHttps ? { partitioned: true } : {}),
    });
    response.cookies.delete('commitx_oauth_state');
    return response;
  } catch {
    return renderPopupCloseHtml('error', 'Unexpected error during GitHub authentication.');
  }
}
