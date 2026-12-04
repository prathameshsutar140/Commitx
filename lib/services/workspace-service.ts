import { COLLECTIONS, getAdminDb, isFirestorePermissionError } from '@/lib/firebase/admin';
import { getCommitXSession } from '@/lib/auth/auth';
import { buildFictionalDevelopmentWorkspace } from '@/lib/data/fictional-seed';
import {
  buildLanguageSummary,
  computeDeveloperScore,
  computeMostActiveTime,
  computeStreaks,
} from '@/features/analytics/engine';
import { evaluateAchievements } from '@/features/achievements/catalog';
import type {
  ActivityEventDoc,
  AIInsightDoc,
  ContributionDayDoc,
  ContributionSnapshotDoc,
  DeveloperMetricDoc,
  DeveloperProfileDoc,
  RepositoryDoc,
  RepositoryLanguageDoc,
  SyncJobDoc,
  UserPrivacySettingsDoc,
  WorkspacePayload,
} from '@/types/commitx';

export async function getWorkspaceForCurrentUser(year = 2026): Promise<WorkspacePayload> {
  const session = await getCommitXSession();
  if (!session) {
    return buildFictionalDevelopmentWorkspace(year);
  }

  const db = getAdminDb();
  if (!db) {
    return buildFictionalDevelopmentWorkspace(year);
  }

  try {
    const userId = session.userId;
    const username = session.username.toLowerCase();

    const [
      profileSnap,
      metricsSnap,
      privacySnap,
      connSnap,
      reposSnap,
      langsSnap,
      snapshotsSnap,
      daysSnap,
      eventsSnap,
      uaSnap,
      insightsSnap,
      syncSnap,
    ] = await Promise.all([
      db.collection(COLLECTIONS.DEVELOPER_PROFILES).doc(username).get(),
      db.collection(COLLECTIONS.DEVELOPER_METRICS).doc(userId).get(),
      db.collection(COLLECTIONS.USER_PRIVACY_SETTINGS).doc(userId).get(),
      db.collection(COLLECTIONS.GITHUB_CONNECTIONS).doc(userId).get(),
      db.collection(COLLECTIONS.REPOSITORIES).where('userId', '==', userId).limit(100).get(),
      db.collection(COLLECTIONS.REPOSITORY_LANGUAGES).where('userId', '==', userId).limit(250).get(),
      db.collection(COLLECTIONS.CONTRIBUTION_SNAPSHOTS).where('userId', '==', userId).limit(10).get(),
      db
        .collection(COLLECTIONS.CONTRIBUTION_DAYS)
        .where('userId', '==', userId)
        .where('year', '==', year)
        .limit(400)
        .get(),
      db
        .collection(COLLECTIONS.ACTIVITY_EVENTS)
        .where('userId', '==', userId)
        .orderBy('occurredAt', 'desc')
        .limit(60)
        .get(),
      db.collection(COLLECTIONS.USER_ACHIEVEMENTS).where('userId', '==', userId).limit(50).get(),
      db
        .collection(COLLECTIONS.AI_INSIGHTS)
        .where('userId', '==', userId)
        .orderBy('createdAt', 'desc')
        .limit(10)
        .get(),
      db
        .collection(COLLECTIONS.SYNC_JOBS)
        .where('userId', '==', userId)
        .orderBy('startedAt', 'desc')
        .limit(10)
        .get(),
    ]);

    const nowIso = new Date().toISOString();

    const profile: DeveloperProfileDoc = profileSnap.exists
      ? (profileSnap.data() as DeveloperProfileDoc)
      : {
          userId,
          username,
          displayName: session.name || session.username,
          bio: null,
          avatarUrl: session.avatarUrl,
          githubUrl: `https://github.com/${session.username}`,
          location: null,
          company: null,
          blog: null,
          followers: 0,
          following: 0,
          publicReposCount: 0,
          isPublic: true,
          timezone: 'UTC',
          lastSyncedAt: null,
          updatedAt: nowIso,
        };

    const repositories = reposSnap.docs
      .map((d) => d.data() as RepositoryDoc)
      .sort((a, b) => b.stargazersCount - a.stargazersCount);

    const repoLanguages = langsSnap.docs.map((d) => d.data() as RepositoryLanguageDoc);
    const languages = buildLanguageSummary(repoLanguages, repositories);

    const contributionDays = daysSnap.docs
      .map((d) => d.data() as ContributionDayDoc)
      .sort((a, b) => a.date.localeCompare(b.date));

    const snapshots = snapshotsSnap.docs
      .map((d) => d.data() as ContributionSnapshotDoc)
      .sort((a, b) => b.year - a.year);

    const events = eventsSnap.docs.map((d) => d.data() as ActivityEventDoc);
    const insights = insightsSnap.docs.map((d) => d.data() as AIInsightDoc);
    const syncJobs = syncSnap.docs.map((d) => d.data() as SyncJobDoc);

    const streakResult = computeStreaks(contributionDays);
    const timeSummary = computeMostActiveTime(contributionDays);
    const currentSnap = snapshots[0];

    const totalContributions =
      currentSnap?.totalContributions ?? contributionDays.reduce((s, d) => s + d.count, 0);
    const totalStars = repositories.reduce((s, r) => s + r.stargazersCount, 0);
    const totalForks = repositories.reduce((s, r) => s + r.forksCount, 0);
    const publicRepos = repositories.filter((r) => !r.isPrivate).length;

    const scoreBreakdown = computeDeveloperScore({
      totalContributions,
      currentStreak: streakResult.currentStreak,
      longestStreak: streakResult.longestStreak,
      activeDays: streakResult.activeDays,
      publicRepos,
      totalStars,
      pullRequestContributions: currentSnap?.pullRequestContributions ?? 0,
      languageCount: languages.length,
    });

    const metrics: DeveloperMetricDoc = metricsSnap.exists
      ? (metricsSnap.data() as DeveloperMetricDoc)
      : {
          userId,
          username,
          totalStars,
          totalForks,
          publicRepos,
          totalContributions,
          currentStreak: streakResult.currentStreak,
          longestStreak: streakResult.longestStreak,
          activeDays: streakResult.activeDays,
          activityIndex: scoreBreakdown.total,
          mostActiveWeekday: timeSummary.mostActiveWeekday,
          mostActiveMonth: timeSummary.mostActiveMonth,
          updatedAt: nowIso,
        };

    const existingUaMap = new Map<string, string>();
    uaSnap.docs.forEach((doc) => {
      const data = doc.data();
      existingUaMap.set(data.achievementId, data.unlockedAt);
    });

    const achievements = evaluateAchievements(
      {
        totalContributions,
        currentStreak: metrics.currentStreak,
        longestStreak: metrics.longestStreak,
        activeDays: metrics.activeDays,
        publicRepos: metrics.publicRepos,
        totalStars: metrics.totalStars,
        pullRequestContributions: currentSnap?.pullRequestContributions ?? 0,
        issueContributions: currentSnap?.issueContributions ?? 0,
        languageCount: languages.length,
      },
      existingUaMap
    );

    const privacy: UserPrivacySettingsDoc = privacySnap.exists
      ? (privacySnap.data() as UserPrivacySettingsDoc)
      : {
          userId,
          publicProfileEnabled: true,
          showStreaks: true,
          showContributions: true,
          showLanguages: true,
          showRepositories: true,
          showAchievements: true,
          showActivityScore: true,
          showAiSummariesPublicly: false,
          allowAiProcessing: true,
          includePrivateInAi: false,
          timezone: 'UTC',
          updatedAt: nowIso,
        };

    const connData = connSnap.data();

    return {
      isDemo: false,
      sourceLabel: `Live GitHub Account (@${profile.username})`,
      profile,
      metrics,
      scoreBreakdown,
      snapshots,
      contributionDays,
      repositories,
      languages,
      events,
      achievements,
      insights,
      privacy,
      connection: {
        status: connData?.status || 'connected',
        scopes: connData?.scopes || session.scopes,
        includePrivateRepos: Boolean(connData?.includePrivateRepos),
        lastSyncedAt: profile.lastSyncedAt,
      },
      syncJobs,
    };
  } catch (err) {
    if (isFirestorePermissionError(err)) {
      return buildFictionalDevelopmentWorkspace(year);
    }
    throw err;
  }
}

/**
 * Loads strictly approved public profile data for /u/[username], SVG cards, and /api/v1/*.
 * Never exposes private repositories, private events, or OAuth metadata.
 */
export async function getPublicDeveloperData(
  usernameParam: string,
  year = 2026
): Promise<{ found: boolean; isPublic: boolean; data: WorkspacePayload | null }> {
  const username = usernameParam.trim().toLowerCase();

  if (username === 'alex-rivera-dev') {
    return {
      found: true,
      isPublic: true,
      data: buildFictionalDevelopmentWorkspace(year),
    };
  }

  const db = getAdminDb();
  if (!db) {
    return { found: false, isPublic: false, data: null };
  }

  try {
    const profileSnap = await db.collection(COLLECTIONS.DEVELOPER_PROFILES).doc(username).get();
    if (!profileSnap.exists) {
      return { found: false, isPublic: false, data: null };
    }

    const profile = profileSnap.data() as DeveloperProfileDoc;
    const privacySnap = await db
      .collection(COLLECTIONS.USER_PRIVACY_SETTINGS)
      .doc(profile.userId)
      .get();

    const privacy = privacySnap.exists
      ? (privacySnap.data() as UserPrivacySettingsDoc)
      : {
          userId: profile.userId,
          publicProfileEnabled: profile.isPublic,
          showStreaks: true,
          showContributions: true,
          showLanguages: true,
          showRepositories: true,
          showAchievements: true,
          showActivityScore: true,
          showAiSummariesPublicly: false,
          allowAiProcessing: true,
          includePrivateInAi: false,
          timezone: 'UTC',
          updatedAt: profile.updatedAt,
        };

    if (!privacy.publicProfileEnabled || !profile.isPublic) {
      return { found: true, isPublic: false, data: null };
    }

    const [metricsSnap, reposSnap, langsSnap, snapshotsSnap, daysSnap, uaSnap, insightsSnap] =
      await Promise.all([
        db.collection(COLLECTIONS.DEVELOPER_METRICS).doc(profile.userId).get(),
        db
          .collection(COLLECTIONS.REPOSITORIES)
          .where('username', '==', username)
          .where('isPrivate', '==', false)
          .limit(50)
          .get(),
        db
          .collection(COLLECTIONS.REPOSITORY_LANGUAGES)
          .where('userId', '==', profile.userId)
          .limit(200)
          .get(),
        db
          .collection(COLLECTIONS.CONTRIBUTION_SNAPSHOTS)
          .where('userId', '==', profile.userId)
          .limit(5)
          .get(),
        db
          .collection(COLLECTIONS.CONTRIBUTION_DAYS)
          .where('username', '==', username)
          .where('year', '==', year)
          .limit(370)
          .get(),
        db.collection(COLLECTIONS.USER_ACHIEVEMENTS).where('userId', '==', profile.userId).limit(50).get(),
        privacy.showAiSummariesPublicly
          ? db
              .collection(COLLECTIONS.AI_INSIGHTS)
              .where('userId', '==', profile.userId)
              .orderBy('createdAt', 'desc')
              .limit(3)
              .get()
          : Promise.resolve(null),
      ]);

    const repositories = reposSnap.docs
      .map((d) => d.data() as RepositoryDoc)
      .filter((r) => !r.isPrivate)
      .sort((a, b) => b.stargazersCount - a.stargazersCount);

    const publicRepoIds = new Set(repositories.map((r) => r.id));
    const repoLanguages = langsSnap.docs
      .map((d) => d.data() as RepositoryLanguageDoc)
      .filter((l) => publicRepoIds.has(l.repositoryId));

    const languages = privacy.showLanguages ? buildLanguageSummary(repoLanguages, repositories) : [];
    const contributionDays = privacy.showContributions
      ? daysSnap.docs
          .map((d) => d.data() as ContributionDayDoc)
          .sort((a, b) => a.date.localeCompare(b.date))
      : [];
    const snapshots = snapshotsSnap.docs
      .map((d) => d.data() as ContributionSnapshotDoc)
      .sort((a, b) => b.year - a.year);

    const streakResult = computeStreaks(contributionDays);
    const timeSummary = computeMostActiveTime(contributionDays);
    const currentSnap = snapshots[0];
    const totalContributions = privacy.showContributions
      ? (currentSnap?.totalContributions ?? contributionDays.reduce((s, d) => s + d.count, 0))
      : 0;
    const totalStars = repositories.reduce((s, r) => s + r.stargazersCount, 0);
    const totalForks = repositories.reduce((s, r) => s + r.forksCount, 0);

    const scoreBreakdown = computeDeveloperScore({
      totalContributions,
      currentStreak: privacy.showStreaks ? streakResult.currentStreak : 0,
      longestStreak: privacy.showStreaks ? streakResult.longestStreak : 0,
      activeDays: privacy.showContributions ? streakResult.activeDays : 0,
      publicRepos: repositories.length,
      totalStars,
      pullRequestContributions: currentSnap?.pullRequestContributions ?? 0,
      languageCount: languages.length,
    });

    const rawMetrics = metricsSnap.exists
      ? (metricsSnap.data() as DeveloperMetricDoc)
      : {
          userId: profile.userId,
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
          updatedAt: profile.updatedAt,
        };

    const metrics: DeveloperMetricDoc = {
      ...rawMetrics,
      currentStreak: privacy.showStreaks ? rawMetrics.currentStreak : 0,
      longestStreak: privacy.showStreaks ? rawMetrics.longestStreak : 0,
      totalContributions: privacy.showContributions ? rawMetrics.totalContributions : 0,
      activeDays: privacy.showContributions ? rawMetrics.activeDays : 0,
      publicRepos: privacy.showRepositories ? repositories.length : 0,
      totalStars: privacy.showRepositories ? totalStars : 0,
      totalForks: privacy.showRepositories ? totalForks : 0,
      activityIndex: privacy.showActivityScore ? rawMetrics.activityIndex : 0,
    };

    const existingUaMap = new Map<string, string>();
    uaSnap.docs.forEach((doc) => {
      const data = doc.data();
      existingUaMap.set(data.achievementId, data.unlockedAt);
    });

    const achievements = privacy.showAchievements
      ? evaluateAchievements(
          {
            totalContributions,
            currentStreak: metrics.currentStreak,
            longestStreak: metrics.longestStreak,
            activeDays: metrics.activeDays,
            publicRepos: repositories.length,
            totalStars,
            pullRequestContributions: currentSnap?.pullRequestContributions ?? 0,
            issueContributions: currentSnap?.issueContributions ?? 0,
            languageCount: languages.length,
          },
          existingUaMap
        )
      : [];

    const insights =
      privacy.showAiSummariesPublicly && insightsSnap
        ? insightsSnap.docs
            .map((d) => d.data() as AIInsightDoc)
            .filter((i) => !i.includedPrivateData)
        : [];

    return {
      found: true,
      isPublic: true,
      data: {
        isDemo: false,
        sourceLabel: `Public Profile (@${profile.username})`,
        profile,
        metrics,
        scoreBreakdown,
        snapshots: privacy.showContributions ? snapshots : [],
        contributionDays,
        repositories: privacy.showRepositories ? repositories : [],
        languages,
        events: [],
        achievements,
        insights,
        privacy,
        connection: {
          status: 'connected',
          scopes: 'public',
          includePrivateRepos: false,
          lastSyncedAt: profile.lastSyncedAt,
        },
        syncJobs: [],
      },
    };
  } catch (err) {
    if (isFirestorePermissionError(err)) {
      return { found: false, isPublic: false, data: null };
    }
    throw err;
  }
}
