import { COLLECTIONS, getAdminDb, isFirestorePermissionError } from '@/lib/firebase/admin';
import { decryptToken } from '@/lib/security/encryption';
import {
  fetchGitHubContributionsGraphQL,
  fetchGitHubProfile,
  fetchGitHubPublicEvents,
  fetchGitHubRepositoriesPaginated,
  fetchGitHubRepositoryLanguages,
  getLanguageColor,
} from '@/features/github/client';
import {
  buildLanguageSummary,
  computeDeveloperScore,
  computeMostActiveTime,
  computeStreaks,
} from '@/features/analytics/engine';
import { evaluateAchievements } from '@/features/achievements/catalog';
import type {
  ActivityEventDoc,
  ActivityEventType,
  ContributionDayDoc,
  RepositoryDoc,
  RepositoryLanguageDoc,
  SyncJobDoc,
} from '@/types/commitx';

function mapLevel(level: string): 0 | 1 | 2 | 3 | 4 {
  switch (level) {
    case 'FIRST_QUARTILE':
      return 1;
    case 'SECOND_QUARTILE':
      return 2;
    case 'THIRD_QUARTILE':
      return 3;
    case 'FOURTH_QUARTILE':
      return 4;
    default:
      return 0;
  }
}

function mapEventType(ghType: string): ActivityEventType {
  switch (ghType) {
    case 'PushEvent':
      return 'push';
    case 'PullRequestEvent':
    case 'PullRequestReviewEvent':
      return 'pull_request';
    case 'IssuesEvent':
    case 'IssueCommentEvent':
      return 'issue';
    case 'ReleaseEvent':
      return 'release';
    case 'CreateEvent':
      return 'create_repo';
    default:
      return 'milestone';
  }
}

export async function runGitHubSyncForUser(params: {
  userId: string;
  username: string;
  trigger: 'initial' | 'manual' | 'cron';
  year?: number;
}): Promise<SyncJobDoc> {
  const db = getAdminDb();
  const startedAt = new Date().toISOString();
  const jobId = `sync_${params.userId}_${Date.now()}`;
  const targetYear = params.year || new Date().getUTCFullYear();

  if (!db) {
    return {
      id: jobId,
      userId: params.userId,
      username: params.username,
      trigger: params.trigger,
      status: 'failed',
      itemsSynced: 0,
      errorMessage: 'Firestore Admin SDK is not initialized in this environment.',
      startedAt,
      completedAt: new Date().toISOString(),
    };
  }

  const syncRef = db.collection(COLLECTIONS.SYNC_JOBS).doc(jobId);

  try {
    await syncRef.set({
      id: jobId,
      userId: params.userId,
      username: params.username.toLowerCase(),
      trigger: params.trigger,
      status: 'running',
      itemsSynced: 0,
      errorMessage: null,
      startedAt,
      completedAt: null,
    });

    const connSnap = await db.collection(COLLECTIONS.GITHUB_CONNECTIONS).doc(params.userId).get();
    const connData = connSnap.data();

    let accessToken: string | undefined;
    let includePrivateRepos = false;
    if (connData && connData.status === 'connected' && connData.encryptedAccessToken) {
      accessToken = decryptToken({
        encryptedAccessToken: connData.encryptedAccessToken,
        iv: connData.iv,
        authTag: connData.authTag,
      });
      includePrivateRepos = Boolean(connData.includePrivateRepos);
    }

    const privacySnap = await db.collection(COLLECTIONS.USER_PRIVACY_SETTINGS).doc(params.userId).get();
    const timezone = privacySnap.data()?.timezone || 'UTC';

    const profile = await fetchGitHubProfile(params.username, accessToken);
    const repos = await fetchGitHubRepositoriesPaginated(profile.login, {
      accessToken,
      includePrivate: includePrivateRepos,
      maxPages: 3,
    });

    // Fetch languages for top 15 active non-fork repositories
    const topRepos = repos.filter((r) => !r.fork).slice(0, 15);
    const langDocs: RepositoryLanguageDoc[] = [];
    const nowIso = new Date().toISOString();

    for (const r of topRepos) {
      const langBytes = await fetchGitHubRepositoryLanguages(r.full_name, accessToken);
      const repoDocId = `${params.userId}_${r.id}`;
      const total = Object.values(langBytes).reduce((s, b) => s + b, 0);
      for (const [language, bytes] of Object.entries(langBytes)) {
        const cleanLangId = `${repoDocId}_${language.replace(/[^a-zA-Z0-9_-]/g, '_')}`;
        langDocs.push({
          id: cleanLangId,
          userId: params.userId,
          repositoryId: repoDocId,
          language,
          color: getLanguageColor(language),
          bytes,
          percentage: total > 0 ? Number(((bytes / total) * 100).toFixed(1)) : 0,
          updatedAt: nowIso,
        });
      }
    }

    let contribDays: ContributionDayDoc[] = [];
    let commitContributions = 0;
    let pullRequestContributions = 0;
    let issueContributions = 0;
    let reviewContributions = 0;
    let restrictedContributions = 0;
    let totalContributions = 0;

    if (accessToken) {
      const gql = await fetchGitHubContributionsGraphQL(profile.login, targetYear, accessToken);
      commitContributions = gql.commitContributions;
      pullRequestContributions = gql.pullRequestContributions;
      issueContributions = gql.issueContributions;
      reviewContributions = gql.reviewContributions;
      restrictedContributions = gql.restrictedContributions;
      totalContributions = gql.totalContributions;
      contribDays = gql.days.map((d) => ({
        id: `${params.userId}_${d.date}`,
        userId: params.userId,
        username: profile.login.toLowerCase(),
        date: d.date,
        year: Number(d.date.slice(0, 4)),
        count: d.contributionCount,
        level: mapLevel(d.contributionLevel),
        weekday: d.weekday,
      }));
    }

    const publicEvents = await fetchGitHubPublicEvents(profile.login, accessToken);
    const eventDocs: ActivityEventDoc[] = publicEvents.map((e) => ({
      id: `${params.userId}_evt_${e.id}`,
      userId: params.userId,
      username: profile.login.toLowerCase(),
      eventType: mapEventType(e.type),
      title: `${e.type.replace(/Event$/, '')} on ${e.repo.name}`,
      description: null,
      repoName: e.repo.name,
      isPrivate: !e.public,
      occurredAt: e.created_at,
      year: Number(e.created_at.slice(0, 4)),
    }));

    const repoDocs: RepositoryDoc[] = repos.map((r) => ({
      id: `${params.userId}_${r.id}`,
      userId: params.userId,
      username: profile.login.toLowerCase(),
      githubRepoId: String(r.id),
      name: r.name,
      fullName: r.full_name,
      description: r.description,
      htmlUrl: r.html_url,
      isPrivate: r.private,
      isFork: r.fork,
      isArchived: r.archived,
      primaryLanguage: r.language,
      stargazersCount: r.stargazers_count,
      forksCount: r.forks_count,
      openIssuesCount: r.open_issues_count,
      openPrsCount: 0,
      pushedAt: r.pushed_at,
      updatedAt: r.updated_at,
    }));

    const streakResult = computeStreaks(contribDays);
    const languagesSummary = buildLanguageSummary(langDocs, repoDocs);
    const timeSummary = computeMostActiveTime(contribDays);

    const totalStars = repoDocs.reduce((s, r) => s + r.stargazersCount, 0);
    const totalForks = repoDocs.reduce((s, r) => s + r.forksCount, 0);
    const publicReposCount = repoDocs.filter((r) => !r.isPrivate).length;

    const scoreBreakdown = computeDeveloperScore({
      totalContributions,
      currentStreak: streakResult.currentStreak,
      longestStreak: streakResult.longestStreak,
      activeDays: streakResult.activeDays,
      publicRepos: publicReposCount,
      totalStars,
      pullRequestContributions,
      languageCount: languagesSummary.length,
    });

    // Idempotent deterministic batch writes (prevents duplicate records on re-sync)
    const allWrites: Array<{ ref: FirebaseFirestore.DocumentReference; data: FirebaseFirestore.DocumentData }> = [];

    allWrites.push({
      ref: db.collection(COLLECTIONS.DEVELOPER_PROFILES).doc(profile.login.toLowerCase()),
      data: {
        userId: params.userId,
        username: profile.login.toLowerCase(),
        displayName: profile.name || profile.login,
        bio: profile.bio,
        avatarUrl: profile.avatar_url,
        githubUrl: profile.html_url,
        location: profile.location,
        company: profile.company,
        blog: profile.blog,
        followers: profile.followers,
        following: profile.following,
        publicReposCount: profile.public_repos,
        isPublic: privacySnap.data()?.publicProfileEnabled ?? true,
        timezone,
        lastSyncedAt: nowIso,
        updatedAt: nowIso,
      },
    });

    allWrites.push({
      ref: db.collection(COLLECTIONS.CONTRIBUTION_SNAPSHOTS).doc(`${params.userId}_${targetYear}`),
      data: {
        id: `${params.userId}_${targetYear}`,
        userId: params.userId,
        username: profile.login.toLowerCase(),
        year: targetYear,
        totalContributions,
        commitContributions,
        pullRequestContributions,
        issueContributions,
        reviewContributions,
        restrictedContributions,
        currentStreak: streakResult.currentStreak,
        longestStreak: streakResult.longestStreak,
        activeDays: streakResult.activeDays,
        timezone,
        syncedAt: nowIso,
      },
    });

    allWrites.push({
      ref: db.collection(COLLECTIONS.DEVELOPER_METRICS).doc(params.userId),
      data: {
        userId: params.userId,
        username: profile.login.toLowerCase(),
        totalStars,
        totalForks,
        publicRepos: publicReposCount,
        totalContributions,
        currentStreak: streakResult.currentStreak,
        longestStreak: streakResult.longestStreak,
        activeDays: streakResult.activeDays,
        activityIndex: scoreBreakdown.total,
        mostActiveWeekday: timeSummary.mostActiveWeekday,
        mostActiveMonth: timeSummary.mostActiveMonth,
        updatedAt: nowIso,
      },
    });

    for (const r of repoDocs) {
      allWrites.push({ ref: db.collection(COLLECTIONS.REPOSITORIES).doc(r.id), data: r });
    }
    for (const l of langDocs) {
      allWrites.push({ ref: db.collection(COLLECTIONS.REPOSITORY_LANGUAGES).doc(l.id), data: l });
    }
    for (const d of contribDays) {
      allWrites.push({ ref: db.collection(COLLECTIONS.CONTRIBUTION_DAYS).doc(d.id), data: d });
    }
    for (const e of eventDocs) {
      allWrites.push({ ref: db.collection(COLLECTIONS.ACTIVITY_EVENTS).doc(e.id), data: e });
    }

    // Evaluate and deduplicate unlocked achievements
    const existingUaSnap = await db
      .collection(COLLECTIONS.USER_ACHIEVEMENTS)
      .where('userId', '==', params.userId)
      .get();
    const existingMap = new Map<string, string>();
    existingUaSnap.docs.forEach((doc) => {
      const data = doc.data();
      existingMap.set(data.achievementId, data.unlockedAt);
    });

    const evaluatedAchievements = evaluateAchievements(
      {
        totalContributions,
        currentStreak: streakResult.currentStreak,
        longestStreak: streakResult.longestStreak,
        activeDays: streakResult.activeDays,
        publicRepos: publicReposCount,
        totalStars,
        pullRequestContributions,
        issueContributions,
        languageCount: languagesSummary.length,
      },
      existingMap
    );

    for (const ach of evaluatedAchievements) {
      if (ach.unlocked) {
        const uaId = `${params.userId}_${ach.id}`;
        allWrites.push({
          ref: db.collection(COLLECTIONS.USER_ACHIEVEMENTS).doc(uaId),
          data: {
            id: uaId,
            userId: params.userId,
            username: profile.login.toLowerCase(),
            achievementId: ach.id,
            unlockedAt: ach.unlockedAt || nowIso,
            evidenceValue: ach.evidenceValue ?? 0,
          },
        });
      }
    }

    // Commit in atomic chunks of 400 operations
    for (let i = 0; i < allWrites.length; i += 400) {
      const chunk = allWrites.slice(i, i + 400);
      const batch = db.batch();
      for (const item of chunk) {
        batch.set(item.ref, item.data, { merge: true });
      }
      await batch.commit();
    }

    const completedJob: SyncJobDoc = {
      id: jobId,
      userId: params.userId,
      username: profile.login.toLowerCase(),
      trigger: params.trigger,
      status: 'completed',
      itemsSynced: allWrites.length,
      errorMessage: null,
      startedAt,
      completedAt: new Date().toISOString(),
    };
    await syncRef.set(completedJob, { merge: true });
    return completedJob;
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : isFirestorePermissionError(err)
          ? 'Firestore permission denied'
          : 'Unknown sync failure';
    const failedJob: SyncJobDoc = {
      id: jobId,
      userId: params.userId,
      username: params.username.toLowerCase(),
      trigger: params.trigger,
      status: 'failed',
      itemsSynced: 0,
      errorMessage: message.slice(0, 480),
      startedAt,
      completedAt: new Date().toISOString(),
    };
    try {
      await syncRef.set(failedJob, { merge: true });
    } catch {
      // Ignore secondary write failure
    }
    return failedJob;
  }
}
