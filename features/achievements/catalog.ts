import type { AchievementDoc } from '@/types/commitx';

export const ACHIEVEMENT_CATALOG: AchievementDoc[] = [
  {
    id: 'first-commit',
    name: 'First Contribution',
    description: 'Recorded your first verifiable GitHub contribution in CommitX.',
    icon: 'GitCommit',
    criteria: 'Total contributions >= 1',
    rarity: 'Common',
    category: 'Milestones',
  },
  {
    id: 'seven-day-streak',
    name: 'Seven-Day Streak',
    description: 'Maintained daily GitHub activity for 7 consecutive calendar days.',
    icon: 'Flame',
    criteria: 'Longest streak >= 7 days',
    rarity: 'Common',
    category: 'Streaks',
  },
  {
    id: 'thirty-day-streak',
    name: 'Thirty-Day Streak',
    description: 'Sustained a full 30-day unbroken contribution streak.',
    icon: 'Zap',
    criteria: 'Longest streak >= 30 days',
    rarity: 'Rare',
    category: 'Streaks',
  },
  {
    id: 'hundred-day-streak',
    name: 'Century Streak',
    description: 'Reached 100 consecutive days with verified GitHub contributions.',
    icon: 'Crown',
    criteria: 'Longest streak >= 100 days',
    rarity: 'Legendary',
    category: 'Streaks',
  },
  {
    id: 'repo-creator',
    name: 'Repository Creator',
    description: 'Published at least 5 public repositories to share work with the community.',
    icon: 'FolderGit2',
    criteria: 'Public repositories >= 5',
    rarity: 'Common',
    category: 'Repositories',
  },
  {
    id: 'pr-contributor',
    name: 'Pull Request Contributor',
    description: 'Opened or merged 15+ pull requests across synced repositories.',
    icon: 'GitPullRequest',
    criteria: 'Pull request contributions >= 15',
    rarity: 'Uncommon',
    category: 'Collaboration',
  },
  {
    id: 'open-source-contributor',
    name: 'Open Source Collaborator',
    description: 'Combined 50+ pull requests and issue interactions.',
    icon: 'Users',
    criteria: 'PR + Issue contributions >= 50',
    rarity: 'Rare',
    category: 'Collaboration',
  },
  {
    id: 'multi-language-dev',
    name: 'Polyglot Stack',
    description: 'Active source repositories spanning 4 or more programming languages.',
    icon: 'Code2',
    criteria: 'Detected languages >= 4',
    rarity: 'Uncommon',
    category: 'Languages',
  },
  {
    id: 'consistent-contributor',
    name: 'Consistent Contributor',
    description: 'Contributed on at least 150 distinct days within a rolling year.',
    icon: 'CalendarCheck',
    criteria: 'Active contribution days >= 150',
    rarity: 'Rare',
    category: 'Streaks',
  },
  {
    id: 'star-collector',
    name: 'Star Collector',
    description: 'Earned 100+ cumulative stars across public repositories.',
    icon: 'Star',
    criteria: 'Total stars >= 100',
    rarity: 'Rare',
    category: 'Repositories',
  },
  {
    id: 'community-contributor',
    name: 'Community Steward',
    description: 'Earned 500+ cumulative stars while maintaining active issue triage.',
    icon: 'Award',
    criteria: 'Total stars >= 500 and issues >= 10',
    rarity: 'Epic',
    category: 'Repositories',
  },
  {
    id: 'annual-milestone',
    name: 'Annual 1K Milestone',
    description: 'Logged 1,000+ verifiable GitHub contributions in a single year.',
    icon: 'Trophy',
    criteria: 'Annual contributions >= 1,000',
    rarity: 'Epic',
    category: 'Milestones',
  },
];

export interface AchievementEvaluationInput {
  totalContributions: number;
  currentStreak: number;
  longestStreak: number;
  activeDays: number;
  publicRepos: number;
  totalStars: number;
  pullRequestContributions: number;
  issueContributions: number;
  languageCount: number;
}

export function evaluateAchievements(
  input: AchievementEvaluationInput,
  existingUnlockedMap: Map<string, string> = new Map()
): Array<AchievementDoc & { unlocked: boolean; unlockedAt?: string; evidenceValue?: number }> {
  const nowIso = new Date().toISOString();

  const checks: Record<string, { unlocked: boolean; value: number }> = {
    'first-commit': { unlocked: input.totalContributions >= 1, value: input.totalContributions },
    'seven-day-streak': { unlocked: input.longestStreak >= 7, value: input.longestStreak },
    'thirty-day-streak': { unlocked: input.longestStreak >= 30, value: input.longestStreak },
    'hundred-day-streak': { unlocked: input.longestStreak >= 100, value: input.longestStreak },
    'repo-creator': { unlocked: input.publicRepos >= 5, value: input.publicRepos },
    'pr-contributor': {
      unlocked: input.pullRequestContributions >= 15,
      value: input.pullRequestContributions,
    },
    'open-source-contributor': {
      unlocked: input.pullRequestContributions + input.issueContributions >= 50,
      value: input.pullRequestContributions + input.issueContributions,
    },
    'multi-language-dev': { unlocked: input.languageCount >= 4, value: input.languageCount },
    'consistent-contributor': { unlocked: input.activeDays >= 150, value: input.activeDays },
    'star-collector': { unlocked: input.totalStars >= 100, value: input.totalStars },
    'community-contributor': {
      unlocked: input.totalStars >= 500 && input.issueContributions >= 10,
      value: input.totalStars,
    },
    'annual-milestone': {
      unlocked: input.totalContributions >= 1000,
      value: input.totalContributions,
    },
  };

  return ACHIEVEMENT_CATALOG.map((ach) => {
    const res = checks[ach.id] ?? { unlocked: false, value: 0 };
    const previouslyUnlocked = existingUnlockedMap.get(ach.id);
    const isUnlocked = Boolean(previouslyUnlocked) || res.unlocked;
    return {
      ...ach,
      unlocked: isUnlocked,
      unlockedAt: isUnlocked ? previouslyUnlocked || nowIso : undefined,
      evidenceValue: res.value,
    };
  });
}
