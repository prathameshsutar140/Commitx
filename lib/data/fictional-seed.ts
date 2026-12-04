import type {
  ActivityEventDoc,
  AIInsightDoc,
  ContributionDayDoc,
  ContributionSnapshotDoc,
  DeveloperProfileDoc,
  RepositoryDoc,
  RepositoryLanguageDoc,
  SyncJobDoc,
  UserPrivacySettingsDoc,
  WorkspacePayload,
} from '@/types/commitx';
import {
  buildLanguageSummary,
  computeDeveloperScore,
  computeMostActiveTime,
  computeStreaks,
} from '@/features/analytics/engine';
import { evaluateAchievements } from '@/features/achievements/catalog';

function deterministicRandom(seed: number): number {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

export function buildFictionalDevelopmentWorkspace(year = 2026): WorkspacePayload {
  const userId = 'demo_alex_rivera';
  const username = 'alex-rivera-dev';
  const nowIso = '2026-12-03T18:00:00.000Z';

  const profile: DeveloperProfileDoc = {
    userId,
    username,
    displayName: 'Alex Rivera',
    bio: 'Systems engineer & open-source maintainer building distributed developer tooling, TypeScript compilers, and telemetry pipelines.',
    avatarUrl: '/images/avatar_demo_developer_1796351298094.jpg',
    githubUrl: 'https://github.com/alex-rivera-dev',
    location: 'Seattle, WA',
    company: 'Northwind Telemetry (Fictional)',
    blog: 'https://commitx.dev/u/alex-rivera-dev',
    followers: 418,
    following: 92,
    publicReposCount: 10,
    isPublic: true,
    timezone: 'UTC',
    lastSyncedAt: nowIso,
    updatedAt: nowIso,
  };

  // Generate 365 days ending 2026-12-03 for realistic streak and heatmap
  const contributionDays: ContributionDayDoc[] = [];
  const endDate = new Date(Date.UTC(2026, 11, 3));
  for (let i = 364; i >= 0; i--) {
    const d = new Date(endDate.getTime() - i * 86_400_000);
    const isoDate = d.toISOString().slice(0, 10);
    const dayYear = d.getUTCFullYear();
    const weekday = d.getUTCDay();
    const seed = i + dayYear * 13;
    const r = deterministicRandom(seed);

    let count = 0;
    // Ensure an authentic active 19-day current streak ending today
    if (i < 19) {
      count = 2 + Math.floor(r * 9);
    } else if (i >= 60 && i < 102) {
      // 42-day longest streak earlier in the year
      count = 1 + Math.floor(r * 11);
    } else {
      const weekdayBoost = weekday >= 1 && weekday <= 5 ? 0.72 : 0.45;
      if (r < weekdayBoost) {
        count = Math.floor(deterministicRandom(seed + 7) * 8) + 1;
      }
    }

    const level: 0 | 1 | 2 | 3 | 4 =
      count === 0 ? 0 : count <= 2 ? 1 : count <= 5 ? 2 : count <= 8 ? 3 : 4;

    contributionDays.push({
      id: `${userId}_${isoDate}`,
      userId,
      username,
      date: isoDate,
      year: dayYear,
      count,
      level,
      weekday,
    });
  }

  const streakResult = computeStreaks(contributionDays, '2026-12-03');
  const totalContributions = contributionDays.reduce((sum, d) => sum + d.count, 0);

  const snapshots: ContributionSnapshotDoc[] = [
    {
      id: `${userId}_2026`,
      userId,
      username,
      year: 2026,
      totalContributions,
      commitContributions: Math.round(totalContributions * 0.74),
      pullRequestContributions: Math.round(totalContributions * 0.14),
      issueContributions: Math.round(totalContributions * 0.07),
      reviewContributions: Math.round(totalContributions * 0.05),
      restrictedContributions: 0,
      currentStreak: streakResult.currentStreak,
      longestStreak: streakResult.longestStreak,
      activeDays: streakResult.activeDays,
      timezone: 'UTC',
      syncedAt: nowIso,
    },
    {
      id: `${userId}_2025`,
      userId,
      username,
      year: 2025,
      totalContributions: 1184,
      commitContributions: 892,
      pullRequestContributions: 158,
      issueContributions: 76,
      reviewContributions: 58,
      restrictedContributions: 0,
      currentStreak: 0,
      longestStreak: 31,
      activeDays: 214,
      timezone: 'UTC',
      syncedAt: nowIso,
    },
  ];

  const repositories: RepositoryDoc[] = [
    {
      id: `${userId}_repo_1`,
      userId,
      username,
      githubRepoId: '900101',
      name: 'chronos-stream',
      fullName: 'alex-rivera-dev/chronos-stream',
      description: 'Deterministic time-series compaction engine written in Rust with WebAssembly bindings.',
      htmlUrl: 'https://github.com/alex-rivera-dev/chronos-stream',
      isPrivate: false,
      isFork: false,
      isArchived: false,
      primaryLanguage: 'Rust',
      stargazersCount: 342,
      forksCount: 41,
      openIssuesCount: 8,
      openPrsCount: 3,
      pushedAt: '2026-12-02T21:14:00Z',
      updatedAt: '2026-12-02T21:14:00Z',
    },
    {
      id: `${userId}_repo_2`,
      userId,
      username,
      githubRepoId: '900102',
      name: 'tracegrid-ui',
      fullName: 'alex-rivera-dev/tracegrid-ui',
      description: 'High-density canvas heatmap and flamegraph primitives for React 19 and TypeScript.',
      htmlUrl: 'https://github.com/alex-rivera-dev/tracegrid-ui',
      isPrivate: false,
      isFork: false,
      isArchived: false,
      primaryLanguage: 'TypeScript',
      stargazersCount: 218,
      forksCount: 29,
      openIssuesCount: 5,
      openPrsCount: 2,
      pushedAt: '2026-12-03T14:22:00Z',
      updatedAt: '2026-12-03T14:22:00Z',
    },
    {
      id: `${userId}_repo_3`,
      userId,
      username,
      githubRepoId: '900103',
      name: 'gitpulse-cli',
      fullName: 'alex-rivera-dev/gitpulse-cli',
      description: 'Local repository health auditor and release changelog generator in Go.',
      htmlUrl: 'https://github.com/alex-rivera-dev/gitpulse-cli',
      isPrivate: false,
      isFork: false,
      isArchived: false,
      primaryLanguage: 'Go',
      stargazersCount: 164,
      forksCount: 19,
      openIssuesCount: 4,
      openPrsCount: 1,
      pushedAt: '2026-11-28T09:40:00Z',
      updatedAt: '2026-11-28T09:40:00Z',
    },
    {
      id: `${userId}_repo_4`,
      userId,
      username,
      githubRepoId: '900104',
      name: 'py-ast-diff',
      fullName: 'alex-rivera-dev/py-ast-diff',
      description: 'Structural AST diffing utility for Python CI code-review bots.',
      htmlUrl: 'https://github.com/alex-rivera-dev/py-ast-diff',
      isPrivate: false,
      isFork: false,
      isArchived: false,
      primaryLanguage: 'Python',
      stargazersCount: 95,
      forksCount: 14,
      openIssuesCount: 3,
      openPrsCount: 0,
      pushedAt: '2026-11-19T18:05:00Z',
      updatedAt: '2026-11-19T18:05:00Z',
    },
    {
      id: `${userId}_repo_5`,
      userId,
      username,
      githubRepoId: '900105',
      name: 'schema-guard',
      fullName: 'alex-rivera-dev/schema-guard',
      description: 'Zero-dependency JSON Schema and Zod contract verifier for Edge API routes.',
      htmlUrl: 'https://github.com/alex-rivera-dev/schema-guard',
      isPrivate: false,
      isFork: false,
      isArchived: false,
      primaryLanguage: 'TypeScript',
      stargazersCount: 74,
      forksCount: 8,
      openIssuesCount: 2,
      openPrsCount: 1,
      pushedAt: '2026-11-11T16:30:00Z',
      updatedAt: '2026-11-11T16:30:00Z',
    },
    {
      id: `${userId}_repo_6`,
      userId,
      username,
      githubRepoId: '900106',
      name: 'otel-exporter-lite',
      fullName: 'alex-rivera-dev/otel-exporter-lite',
      description: 'Lightweight OpenTelemetry span batcher for serverless workers.',
      htmlUrl: 'https://github.com/alex-rivera-dev/otel-exporter-lite',
      isPrivate: false,
      isFork: false,
      isArchived: false,
      primaryLanguage: 'TypeScript',
      stargazersCount: 51,
      forksCount: 6,
      openIssuesCount: 1,
      openPrsCount: 0,
      pushedAt: '2026-10-25T12:00:00Z',
      updatedAt: '2026-10-25T12:00:00Z',
    },
    {
      id: `${userId}_repo_7`,
      userId,
      username,
      githubRepoId: '900107',
      name: 'dot-nvim-craft',
      fullName: 'alex-rivera-dev/dot-nvim-craft',
      description: 'Minimalist Lua configuration for Neovim with LSP and tree-sitter defaults.',
      htmlUrl: 'https://github.com/alex-rivera-dev/dot-nvim-craft',
      isPrivate: false,
      isFork: false,
      isArchived: false,
      primaryLanguage: 'Lua',
      stargazersCount: 38,
      forksCount: 7,
      openIssuesCount: 0,
      openPrsCount: 0,
      pushedAt: '2026-09-14T20:15:00Z',
      updatedAt: '2026-09-14T20:15:00Z',
    },
    {
      id: `${userId}_repo_8`,
      userId,
      username,
      githubRepoId: '900108',
      name: 'legacy-webhook-relay',
      fullName: 'alex-rivera-dev/legacy-webhook-relay',
      description: 'Archived prototype for deterministic webhook replay queues.',
      htmlUrl: 'https://github.com/alex-rivera-dev/legacy-webhook-relay',
      isPrivate: false,
      isFork: false,
      isArchived: true,
      primaryLanguage: 'Go',
      stargazersCount: 19,
      forksCount: 2,
      openIssuesCount: 0,
      openPrsCount: 0,
      pushedAt: '2025-07-02T10:00:00Z',
      updatedAt: '2025-07-02T10:00:00Z',
    },
  ];

  const repoLanguages: RepositoryLanguageDoc[] = [
    { id: 'rl1', userId, repositoryId: `${userId}_repo_2`, language: 'TypeScript', color: '#3178C6', bytes: 482000, percentage: 41.2, updatedAt: nowIso },
    { id: 'rl2', userId, repositoryId: `${userId}_repo_1`, language: 'Rust', color: '#DEA584', bytes: 318000, percentage: 27.2, updatedAt: nowIso },
    { id: 'rl3', userId, repositoryId: `${userId}_repo_3`, language: 'Go', color: '#00ADD8', bytes: 196000, percentage: 16.8, updatedAt: nowIso },
    { id: 'rl4', userId, repositoryId: `${userId}_repo_4`, language: 'Python', color: '#3572A5', bytes: 114000, percentage: 9.7, updatedAt: nowIso },
    { id: 'rl5', userId, repositoryId: `${userId}_repo_7`, language: 'Lua', color: '#000080', bytes: 38000, percentage: 3.3, updatedAt: nowIso },
    { id: 'rl6', userId, repositoryId: `${userId}_repo_5`, language: 'CSS', color: '#563D7C', bytes: 21000, percentage: 1.8, updatedAt: nowIso },
  ];

  const languages = buildLanguageSummary(repoLanguages, repositories);
  const timeSummary = computeMostActiveTime(contributionDays);

  const totalStars = repositories.reduce((s, r) => s + r.stargazersCount, 0);
  const totalForks = repositories.reduce((s, r) => s + r.forksCount, 0);

  const scoreBreakdown = computeDeveloperScore({
    totalContributions,
    currentStreak: streakResult.currentStreak,
    longestStreak: streakResult.longestStreak,
    activeDays: streakResult.activeDays,
    publicRepos: repositories.length,
    totalStars,
    pullRequestContributions: snapshots[0].pullRequestContributions,
    languageCount: languages.length,
  });

  const metrics = {
    userId,
    username,
    totalStars,
    totalForks,
    publicRepos: repositories.length,
    totalContributions,
    currentStreak: streakResult.currentStreak,
    longestStreak: streakResult.longestStreak,
    activeDays: streakResult.activeDays,
    activityIndex: scoreBreakdown.total,
    mostActiveWeekday: timeSummary.mostActiveWeekday,
    mostActiveMonth: timeSummary.mostActiveMonth,
    updatedAt: nowIso,
  };

  const achievements = evaluateAchievements({
    totalContributions,
    currentStreak: streakResult.currentStreak,
    longestStreak: streakResult.longestStreak,
    activeDays: streakResult.activeDays,
    publicRepos: repositories.length,
    totalStars,
    pullRequestContributions: snapshots[0].pullRequestContributions,
    issueContributions: snapshots[0].issueContributions,
    languageCount: languages.length,
  });

  const events: ActivityEventDoc[] = [
    {
      id: `${userId}_evt_1`,
      userId,
      username,
      eventType: 'push',
      title: 'Pushed 6 commits to tracegrid-ui',
      description: 'Added keyboard navigation and WCAG contrast tokens for contribution heatmaps.',
      repoName: 'alex-rivera-dev/tracegrid-ui',
      isPrivate: false,
      occurredAt: '2026-12-03T14:22:00Z',
      year: 2026,
    },
    {
      id: `${userId}_evt_2`,
      userId,
      username,
      eventType: 'release',
      title: 'Published chronos-stream v1.8.0',
      description: 'Zero-copy snapshot reader with 22% smaller WASM binary size.',
      repoName: 'alex-rivera-dev/chronos-stream',
      isPrivate: false,
      occurredAt: '2026-12-01T19:10:00Z',
      year: 2026,
    },
    {
      id: `${userId}_evt_3`,
      userId,
      username,
      eventType: 'pull_request',
      title: 'Merged PR #84 in gitpulse-cli',
      description: 'Support monorepo workspace detection for Go and Rust packages.',
      repoName: 'alex-rivera-dev/gitpulse-cli',
      isPrivate: false,
      occurredAt: '2026-11-28T09:40:00Z',
      year: 2026,
    },
    {
      id: `${userId}_evt_4`,
      userId,
      username,
      eventType: 'issue',
      title: 'Triaged issue #41 in schema-guard',
      description: 'Added strict discriminated union boundary test case.',
      repoName: 'alex-rivera-dev/schema-guard',
      isPrivate: false,
      occurredAt: '2026-11-20T16:45:00Z',
      year: 2026,
    },
    {
      id: `${userId}_evt_5`,
      userId,
      username,
      eventType: 'milestone',
      title: 'Reached 1,000+ GitHub Stars across public repositories',
      description: 'Cumulative stargazers across chronos-stream, tracegrid-ui, and gitpulse-cli.',
      repoName: null,
      isPrivate: false,
      occurredAt: '2026-11-12T12:00:00Z',
      year: 2026,
    },
    {
      id: `${userId}_evt_6`,
      userId,
      username,
      eventType: 'create_repo',
      title: 'Created repository otel-exporter-lite',
      description: 'Initialized TypeScript package with automated Vitest suite.',
      repoName: 'alex-rivera-dev/otel-exporter-lite',
      isPrivate: false,
      occurredAt: '2026-10-14T08:30:00Z',
      year: 2026,
    },
  ];

  const insights: AIInsightDoc[] = [
    {
      id: `${userId}_insight_1`,
      userId,
      username,
      kind: 'summary',
      prompt: 'Summarize recent public GitHub activity and repository balance.',
      summary:
        'Public repository activity shows steady contributions centered around TypeScript UI tooling and Rust systems libraries, with a 19-day active streak and consistent pull request collaboration.',
      observations: [
        `Recorded ${totalContributions} public contributions across ${streakResult.activeDays} active days in the trailing 12-month window.`,
        'TypeScript (41.2%) and Rust (27.2%) account for over two-thirds of tracked repository bytes.',
        'Most recent commits are concentrated in tracegrid-ui and chronos-stream.',
      ],
      suggestions: [
        'Consider archiving or consolidating older single-purpose prototypes to keep your pinned repositories focused.',
        'Add contributor quickstart guides to chronos-stream where open issue volume is highest.',
      ],
      dataCaveats:
        'Sample development data for @alex-rivera-dev. Repository byte counts reflect committed source files rather than time spent coding.',
      includedPrivateData: false,
      model: 'gemini-4-hydrogen',
      createdAt: nowIso,
    },
  ];

  const privacy: UserPrivacySettingsDoc = {
    userId,
    publicProfileEnabled: true,
    showStreaks: true,
    showContributions: true,
    showLanguages: true,
    showRepositories: true,
    showAchievements: true,
    showActivityScore: true,
    showAiSummariesPublicly: true,
    allowAiProcessing: true,
    includePrivateInAi: false,
    timezone: 'UTC',
    updatedAt: nowIso,
  };

  const syncJobs: SyncJobDoc[] = [
    {
      id: `${userId}_sync_1`,
      userId,
      username,
      trigger: 'manual',
      status: 'completed',
      itemsSynced: repositories.length + contributionDays.length,
      errorMessage: null,
      startedAt: '2026-12-03T17:59:55.000Z',
      completedAt: nowIso,
    },
  ];

  const filteredDays = contributionDays.filter((d) => d.year === year || year === 2026);

  return {
    isDemo: true,
    sourceLabel: 'Fictional Development Workspace (@alex-rivera-dev)',
    profile,
    metrics,
    scoreBreakdown,
    snapshots,
    contributionDays: filteredDays.length > 0 ? filteredDays : contributionDays,
    repositories,
    languages,
    events,
    achievements,
    insights,
    privacy,
    connection: {
      status: 'demo',
      scopes: 'public_profile (sample fixture)',
      includePrivateRepos: false,
      lastSyncedAt: nowIso,
    },
    syncJobs,
  };
}
