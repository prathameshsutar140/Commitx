export type UserRole = 'user' | 'admin';

export interface UserDoc {
  id: string;
  githubId: string;
  username: string;
  name: string | null;
  email: string | null;
  avatarUrl: string | null;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
}

export interface DeveloperProfileDoc {
  userId: string;
  username: string;
  displayName: string;
  bio: string | null;
  avatarUrl: string | null;
  githubUrl: string;
  location: string | null;
  company: string | null;
  blog: string | null;
  followers: number;
  following: number;
  publicReposCount: number;
  isPublic: boolean;
  timezone: string;
  lastSyncedAt: string | null;
  updatedAt: string;
}

export interface GitHubConnectionDoc {
  userId: string;
  githubUserId: string;
  username: string;
  encryptedAccessToken: string;
  iv: string;
  authTag: string;
  scopes: string;
  includePrivateRepos: boolean;
  status: 'connected' | 'revoked' | 'expired';
  connectedAt: string;
  updatedAt: string;
}

export interface RepositoryDoc {
  id: string;
  userId: string;
  username: string;
  githubRepoId: string;
  name: string;
  fullName: string;
  description: string | null;
  htmlUrl: string;
  isPrivate: boolean;
  isFork: boolean;
  isArchived: boolean;
  primaryLanguage: string | null;
  stargazersCount: number;
  forksCount: number;
  openIssuesCount: number;
  openPrsCount: number;
  pushedAt: string;
  updatedAt: string;
}

export interface RepositoryLanguageDoc {
  id: string;
  userId: string;
  repositoryId: string;
  language: string;
  color: string;
  bytes: number;
  percentage: number;
  updatedAt: string;
}

export interface ContributionSnapshotDoc {
  id: string;
  userId: string;
  username: string;
  year: number;
  totalContributions: number;
  commitContributions: number;
  pullRequestContributions: number;
  issueContributions: number;
  reviewContributions: number;
  restrictedContributions: number;
  currentStreak: number;
  longestStreak: number;
  activeDays: number;
  timezone: string;
  syncedAt: string;
}

export interface ContributionDayDoc {
  id: string;
  userId: string;
  username: string;
  date: string; // YYYY-MM-DD
  year: number;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
  weekday: number; // 0 (Sunday) - 6 (Saturday)
}

export type ActivityEventType =
  | 'push'
  | 'pull_request'
  | 'issue'
  | 'release'
  | 'create_repo'
  | 'achievement'
  | 'milestone';

export interface ActivityEventDoc {
  id: string;
  userId: string;
  username: string;
  eventType: ActivityEventType;
  title: string;
  description: string | null;
  repoName: string | null;
  isPrivate: boolean;
  occurredAt: string;
  year: number;
}

export interface DeveloperScoreBreakdown {
  total: number;
  components: {
    label: string;
    score: number;
    maxScore: number;
    explanation: string;
  }[];
  methodologyNote: string;
}

export interface DeveloperMetricDoc {
  userId: string;
  username: string;
  totalStars: number;
  totalForks: number;
  publicRepos: number;
  totalContributions: number;
  currentStreak: number;
  longestStreak: number;
  activeDays: number;
  activityIndex: number;
  mostActiveWeekday: string;
  mostActiveMonth: string;
  updatedAt: string;
}

export type AchievementRarity = 'Common' | 'Uncommon' | 'Rare' | 'Epic' | 'Legendary';

export interface AchievementDoc {
  id: string;
  name: string;
  description: string;
  icon: string;
  criteria: string;
  rarity: AchievementRarity;
  category: 'Streaks' | 'Repositories' | 'Collaboration' | 'Languages' | 'Milestones';
}

export interface UserAchievementDoc {
  id: string;
  userId: string;
  username: string;
  achievementId: string;
  unlockedAt: string;
  evidenceValue: number;
}

export interface AIInsightDoc {
  id: string;
  userId: string;
  username: string;
  kind: 'summary' | 'trends' | 'languages' | 'repositories' | 'monthly_report' | 'qa';
  prompt: string;
  summary: string;
  observations: string[];
  suggestions: string[];
  dataCaveats: string;
  includedPrivateData: boolean;
  model: string;
  createdAt: string;
}

export type SvgCardType =
  | 'streak'
  | 'contributions'
  | 'stats'
  | 'coding-dna'
  | 'repositories'
  | 'achievements'
  | 'galaxy'
  | 'growth'
  | 'ai-insight'
  | 'compact';

export type SvgCardTheme =
  | 'obsidian'
  | 'cobalt'
  | 'daylight'
  | 'aurora'
  | 'amber'
  | 'monochrome';

export interface GeneratedCardDoc {
  id: string;
  userId: string;
  username: string;
  cardType: SvgCardType;
  theme: SvgCardTheme;
  renderCount: number;
  lastRenderedAt: string;
}

export interface CardConfigurationDoc {
  id: string;
  userId: string;
  cardType: SvgCardType;
  theme: SvgCardTheme;
  accent: string;
  compact: boolean;
  hideBorder: boolean;
  showIcons: boolean;
  updatedAt: string;
}

export interface SyncJobDoc {
  id: string;
  userId: string;
  username: string;
  trigger: 'initial' | 'manual' | 'cron';
  status: 'pending' | 'running' | 'completed' | 'failed';
  itemsSynced: number;
  errorMessage: string | null;
  startedAt: string;
  completedAt: string | null;
}

export interface ApiKeyDoc {
  id: string;
  userId: string;
  name: string;
  prefix: string;
  keyHash: string;
  status: 'active' | 'revoked';
  lastUsedAt: string | null;
  createdAt: string;
}

export interface AuditLogDoc {
  id: string;
  userId: string;
  action: string;
  target: string;
  createdAt: string;
}

export interface UserPrivacySettingsDoc {
  userId: string;
  publicProfileEnabled: boolean;
  showStreaks: boolean;
  showContributions: boolean;
  showLanguages: boolean;
  showRepositories: boolean;
  showAchievements: boolean;
  showActivityScore: boolean;
  showAiSummariesPublicly: boolean;
  allowAiProcessing: boolean;
  includePrivateInAi: boolean;
  timezone: string;
  updatedAt: string;
}

export interface LanguageSummary {
  language: string;
  color: string;
  bytes: number;
  percentage: number;
  repoCount: number;
}

export interface WorkspacePayload {
  isDemo: boolean;
  sourceLabel: string;
  profile: DeveloperProfileDoc;
  metrics: DeveloperMetricDoc;
  scoreBreakdown: DeveloperScoreBreakdown;
  snapshots: ContributionSnapshotDoc[];
  contributionDays: ContributionDayDoc[];
  repositories: RepositoryDoc[];
  languages: LanguageSummary[];
  events: ActivityEventDoc[];
  achievements: Array<AchievementDoc & { unlocked: boolean; unlockedAt?: string; evidenceValue?: number }>;
  insights: AIInsightDoc[];
  privacy: UserPrivacySettingsDoc;
  connection: {
    status: 'connected' | 'revoked' | 'expired' | 'demo';
    scopes: string;
    includePrivateRepos: boolean;
    lastSyncedAt: string | null;
  };
  syncJobs: SyncJobDoc[];
}
