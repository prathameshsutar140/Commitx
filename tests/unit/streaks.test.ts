import { describe, expect, it } from 'vitest';
import {
  buildLanguageSummary,
  computeDeveloperScore,
  computeStreaks,
  shiftTimestampToTimezoneDate,
} from '@/features/analytics/engine';
import { evaluateAchievements } from '@/features/achievements/catalog';
import type { RepositoryDoc, RepositoryLanguageDoc } from '@/types/commitx';

describe('Contribution Streak Engine', () => {
  it('handles empty contribution history', () => {
    const res = computeStreaks([]);
    expect(res.currentStreak).toBe(0);
    expect(res.longestStreak).toBe(0);
    expect(res.activeDays).toBe(0);
  });

  it('calculates one-day streak on current day', () => {
    const res = computeStreaks(
      [
        { date: '2026-12-02', count: 0 },
        { date: '2026-12-03', count: 3 },
      ],
      '2026-12-03'
    );
    expect(res.currentStreak).toBe(1);
    expect(res.longestStreak).toBe(1);
  });

  it('keeps streak active when yesterday had contributions and today is 0', () => {
    const res = computeStreaks(
      [
        { date: '2026-12-01', count: 2 },
        { date: '2026-12-02', count: 4 },
        { date: '2026-12-03', count: 0 },
      ],
      '2026-12-03'
    );
    expect(res.currentStreak).toBe(2);
    expect(res.longestStreak).toBe(2);
  });

  it('resets current streak when both today and yesterday are 0', () => {
    const res = computeStreaks(
      [
        { date: '2026-11-29', count: 5 },
        { date: '2026-11-30', count: 3 },
        { date: '2026-12-01', count: 2 },
        { date: '2026-12-02', count: 0 },
        { date: '2026-12-03', count: 0 },
      ],
      '2026-12-03'
    );
    expect(res.currentStreak).toBe(0);
    expect(res.longestStreak).toBe(3);
  });

  it('handles leap year Feb 29 continuity', () => {
    const res = computeStreaks(
      [
        { date: '2024-02-28', count: 1 },
        { date: '2024-02-29', count: 2 },
        { date: '2024-03-01', count: 3 },
      ],
      '2024-03-01'
    );
    expect(res.currentStreak).toBe(3);
    expect(res.longestStreak).toBe(3);
  });

  it('handles year boundary Dec 31 to Jan 1', () => {
    const res = computeStreaks(
      [
        { date: '2025-12-30', count: 1 },
        { date: '2025-12-31', count: 4 },
        { date: '2026-01-01', count: 2 },
      ],
      '2026-01-01'
    );
    expect(res.currentStreak).toBe(3);
    expect(res.longestStreak).toBe(3);
  });

  it('shifts ISO timestamps consistently across timezone boundaries', () => {
    const iso = '2026-12-03T23:30:00Z';
    expect(shiftTimestampToTimezoneDate(iso, 'UTC')).toBe('2026-12-03');
    expect(shiftTimestampToTimezoneDate(iso, 'Asia/Tokyo')).toBe('2026-12-04');
    expect(shiftTimestampToTimezoneDate('2026-12-03T02:00:00Z', 'America/Los_Angeles')).toBe(
      '2026-12-02'
    );
  });
});

describe('Coding DNA, Activity Index, and Achievements', () => {
  it('computes repository-based language percentages accurately', () => {
    const repos: RepositoryDoc[] = [
      {
        id: 'r1',
        userId: 'u1',
        username: 'dev',
        githubRepoId: '1',
        name: 'app',
        fullName: 'dev/app',
        description: null,
        htmlUrl: 'https://github.com/dev/app',
        isPrivate: false,
        isFork: false,
        isArchived: false,
        primaryLanguage: 'TypeScript',
        stargazersCount: 10,
        forksCount: 2,
        openIssuesCount: 0,
        openPrsCount: 0,
        pushedAt: '2026-12-01T00:00:00Z',
        updatedAt: '2026-12-01T00:00:00Z',
      },
    ];
    const langs: RepositoryLanguageDoc[] = [
      { id: 'l1', userId: 'u1', repositoryId: 'r1', language: 'TypeScript', color: '#3178C6', bytes: 750, percentage: 75, updatedAt: '' },
      { id: 'l2', userId: 'u1', repositoryId: 'r1', language: 'Rust', color: '#DEA584', bytes: 250, percentage: 25, updatedAt: '' },
    ];
    const summary = buildLanguageSummary(langs, repos);
    expect(summary[0].language).toBe('TypeScript');
    expect(summary[0].percentage).toBe(75);
    expect(summary[1].percentage).toBe(25);
  });

  it('computes explainable developer activity index with bounded components', () => {
    const score = computeDeveloperScore({
      totalContributions: 1200,
      currentStreak: 30,
      longestStreak: 45,
      activeDays: 240,
      publicRepos: 10,
      totalStars: 500,
      pullRequestContributions: 100,
      languageCount: 6,
    });
    expect(score.total).toBe(100);
    expect(score.components).toHaveLength(5);
  });

  it('awards verifiable badges without duplicates and preserves existing unlock dates', () => {
    const existing = new Map<string, string>([['first-commit', '2025-01-10T00:00:00.000Z']]);
    const list = evaluateAchievements(
      {
        totalContributions: 15,
        currentStreak: 7,
        longestStreak: 7,
        activeDays: 10,
        publicRepos: 5,
        totalStars: 12,
        pullRequestContributions: 2,
        issueContributions: 1,
        languageCount: 2,
      },
      existing
    );
    const first = list.find((a) => a.id === 'first-commit');
    const seven = list.find((a) => a.id === 'seven-day-streak');
    const century = list.find((a) => a.id === 'hundred-day-streak');

    expect(first?.unlocked).toBe(true);
    expect(first?.unlockedAt).toBe('2025-01-10T00:00:00.000Z');
    expect(seven?.unlocked).toBe(true);
    expect(century?.unlocked).toBe(false);
  });
});
