import { describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { GET as getStreakSvg } from '@/app/api/streak/[username]/route';
import { GET as getCodingDnaSvg } from '@/app/api/coding-dna/[username]/route';
import { GET as getCardSvg } from '@/app/api/card/[username]/route';
import { GET as getPublicStats } from '@/app/api/v1/users/[username]/stats/route';
import { GET as getPublicRepos } from '@/app/api/v1/users/[username]/repositories/route';
import { POST as postSync } from '@/app/api/github/sync/route';
import { DELETE as deleteAccount } from '@/app/api/account/route';
import { GET as getCronSync } from '@/app/api/cron/sync/route';
import { fetchGitHubProfile, GitHubApiError } from '@/features/github/client';

describe('API & SVG Integration Tests', () => {
  it('serves valid SVG with correct Content-Type and Cache-Control headers', async () => {
    const req = new NextRequest('http://localhost:3000/api/streak/alex-rivera-dev?theme=obsidian');
    const res = await getStreakSvg(req, { params: Promise.resolve({ username: 'alex-rivera-dev' }) });
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toContain('image/svg+xml');
    expect(res.headers.get('cache-control')).toContain('stale-while-revalidate');
    const body = await res.text();
    expect(body).toContain('<svg');
    expect(body).toContain('Current Streak');
  });

  it('serves Coding DNA and Developer Stats SVG cards', async () => {
    const dnaReq = new NextRequest('http://localhost:3000/api/coding-dna/alex-rivera-dev?theme=aurora');
    const dnaRes = await getCodingDnaSvg(dnaReq, {
      params: Promise.resolve({ username: 'alex-rivera-dev' }),
    });
    expect(dnaRes.status).toBe(200);
    expect(await dnaRes.text()).toContain('Coding DNA');

    const cardReq = new NextRequest('http://localhost:3000/api/card/alex-rivera-dev?type=stats');
    const cardRes = await getCardSvg(cardReq, {
      params: Promise.resolve({ username: 'alex-rivera-dev' }),
    });
    expect(cardRes.status).toBe(200);
    expect(await cardRes.text()).toContain('Developer Stats');
  });

  it('returns 400 fallback SVG for invalid username characters', async () => {
    const req = new NextRequest('http://localhost:3000/api/streak/invalid$user!');
    const res = await getStreakSvg(req, { params: Promise.resolve({ username: 'invalid$user!' }) });
    expect(res.status).toBe(400);
    expect(res.headers.get('content-type')).toContain('image/svg+xml');
    expect(await res.text()).toContain('Invalid GitHub username');
  });

  it('serves Public API v1 stats and paginated public repositories', async () => {
    const statsReq = new NextRequest('http://localhost:3000/api/v1/users/alex-rivera-dev/stats');
    const statsRes = await getPublicStats(statsReq, {
      params: Promise.resolve({ username: 'alex-rivera-dev' }),
    });
    expect(statsRes.status).toBe(200);
    expect(statsRes.headers.get('x-ratelimit-limit')).toBe('30');
    const statsJson = (await statsRes.json()) as { username: string; metrics: { totalStars: number } };
    expect(statsJson.username).toBe('alex-rivera-dev');
    expect(statsJson.metrics.totalStars).toBeGreaterThan(0);

    const repoReq = new NextRequest(
      'http://localhost:3000/api/v1/users/alex-rivera-dev/repositories?limit=2&cursor=0'
    );
    const repoRes = await getPublicRepos(repoReq, {
      params: Promise.resolve({ username: 'alex-rivera-dev' }),
    });
    expect(repoRes.status).toBe(200);
    const repoJson = (await repoRes.json()) as { repositories: Array<{ isPrivate: boolean }>; nextCursor: string | null };
    expect(repoJson.repositories).toHaveLength(2);
    expect(repoJson.repositories.every((r) => r.isPrivate === false)).toBe(true);
    expect(repoJson.nextCursor).toBe('2');
  });

  it('rejects unauthenticated sync, account deletion, and unauthorized cron calls', async () => {
    const syncReq = new NextRequest('http://localhost:3000/api/github/sync', { method: 'POST' });
    const syncRes = await postSync(syncReq);
    expect(syncRes.status).toBe(401);

    const delRes = await deleteAccount();
    expect(delRes.status).toBe(401);

    const cronReq = new NextRequest('http://localhost:3000/api/cron/sync');
    const cronRes = await getCronSync(cronReq);
    expect(cronRes.status).toBe(401);
  });

  it('handles GitHub API invalid usernames and rate limits gracefully', async () => {
    await expect(fetchGitHubProfile('bad username!')).rejects.toThrow(GitHubApiError);

    const originalFetch = globalThis.fetch;
    globalThis.fetch = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ message: 'API rate limit exceeded' }), {
        status: 403,
        headers: { 'x-ratelimit-remaining': '0' },
      })
    ) as unknown as typeof fetch;

    try {
      await expect(fetchGitHubProfile('octocat')).rejects.toMatchObject({
        status: 403,
        rateLimited: true,
      });
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
});
