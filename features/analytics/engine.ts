import type {
  ActivityEventDoc,
  ContributionDayDoc,
  DeveloperScoreBreakdown,
  LanguageSummary,
  RepositoryDoc,
  RepositoryLanguageDoc,
} from '@/types/commitx';

export interface StreakCalculationResult {
  currentStreak: number;
  currentStreakStart: string | null;
  currentStreakEnd: string | null;
  longestStreak: number;
  longestStreakStart: string | null;
  longestStreakEnd: string | null;
  activeDays: number;
  contributionFreeDays: number;
  totalDaysEvaluated: number;
  weeklyStreak: number;
  monthlyStreak: number;
}

const MS_PER_DAY = 86_400_000;

export function parseIsoDateUtc(dateStr: string): number {
  const [y, m, d] = dateStr.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
}

export function formatUtcDate(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10);
}

/**
 * Converts an ISO timestamp into YYYY-MM-DD in the specified IANA timezone.
 * Falls back to UTC if the timezone identifier is invalid.
 */
export function shiftTimestampToTimezoneDate(isoTimestamp: string, timeZone = 'UTC'): string {
  const date = new Date(isoTimestamp);
  if (Number.isNaN(date.getTime())) {
    return isoTimestamp.slice(0, 10);
  }
  try {
    const formatter = new Intl.DateTimeFormat('en-CA', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
    return formatter.format(date);
  } catch {
    return date.toISOString().slice(0, 10);
  }
}

/**
 * Deterministic streak calculation engine using calendar dates (YYYY-MM-DD)
 * aligned to the user's configured timezone policy.
 */
export function computeStreaks(
  days: Array<Pick<ContributionDayDoc, 'date' | 'count'>>,
  referenceDateIso?: string
): StreakCalculationResult {
  if (!days || days.length === 0) {
    return {
      currentStreak: 0,
      currentStreakStart: null,
      currentStreakEnd: null,
      longestStreak: 0,
      longestStreakStart: null,
      longestStreakEnd: null,
      activeDays: 0,
      contributionFreeDays: 0,
      totalDaysEvaluated: 0,
      weeklyStreak: 0,
      monthlyStreak: 0,
    };
  }

  // Deduplicate by date and sort chronologically ascending
  const dateMap = new Map<string, number>();
  for (const d of days) {
    const prev = dateMap.get(d.date) ?? 0;
    dateMap.set(d.date, Math.max(prev, d.count));
  }

  const sortedDates = Array.from(dateMap.keys()).sort();
  const activeDates = sortedDates.filter((dt) => (dateMap.get(dt) ?? 0) > 0);
  const activeDays = activeDates.length;
  const totalDaysEvaluated = sortedDates.length;
  const contributionFreeDays = Math.max(0, totalDaysEvaluated - activeDays);

  if (activeDays === 0) {
    return {
      currentStreak: 0,
      currentStreakStart: null,
      currentStreakEnd: null,
      longestStreak: 0,
      longestStreakStart: null,
      longestStreakEnd: null,
      activeDays: 0,
      contributionFreeDays,
      totalDaysEvaluated,
      weeklyStreak: 0,
      monthlyStreak: 0,
    };
  }

  // Longest streak scan across contiguous calendar days (+1 day = 86,400,000 ms)
  let longestStreak = 1;
  let longestStreakStart = activeDates[0];
  let longestStreakEnd = activeDates[0];

  let runLength = 1;
  let runStart = activeDates[0];

  for (let i = 1; i < activeDates.length; i++) {
    const prevMs = parseIsoDateUtc(activeDates[i - 1]);
    const currMs = parseIsoDateUtc(activeDates[i]);
    if (currMs - prevMs === MS_PER_DAY) {
      runLength += 1;
    } else {
      runLength = 1;
      runStart = activeDates[i];
    }

    if (runLength > longestStreak) {
      longestStreak = runLength;
      longestStreakStart = runStart;
      longestStreakEnd = activeDates[i];
    }
  }

  // Current streak: must include today (referenceDate) or yesterday
  const refDate = referenceDateIso || sortedDates[sortedDates.length - 1];
  const refMs = parseIsoDateUtc(refDate);
  const yesterdayStr = formatUtcDate(refMs - MS_PER_DAY);

  let anchorDate: string | null = null;
  if ((dateMap.get(refDate) ?? 0) > 0) {
    anchorDate = refDate;
  } else if ((dateMap.get(yesterdayStr) ?? 0) > 0) {
    anchorDate = yesterdayStr;
  }

  let currentStreak = 0;
  let currentStreakStart: string | null = null;
  let currentStreakEnd: string | null = null;

  if (anchorDate) {
    currentStreakEnd = anchorDate;
    let cursorMs = parseIsoDateUtc(anchorDate);
    while ((dateMap.get(formatUtcDate(cursorMs)) ?? 0) > 0) {
      currentStreakStart = formatUtcDate(cursorMs);
      currentStreak += 1;
      cursorMs -= MS_PER_DAY;
    }
  }

  // Weekly streak (consecutive ISO weeks with >= 1 contribution)
  const activeWeekKeys = new Set<string>();
  const activeMonthKeys = new Set<string>();
  for (const dt of activeDates) {
    const ms = parseIsoDateUtc(dt);
    const d = new Date(ms);
    const weekStartMs = ms - d.getUTCDay() * MS_PER_DAY;
    activeWeekKeys.add(formatUtcDate(weekStartMs));
    activeMonthKeys.add(dt.slice(0, 7));
  }

  const refWeekStartMs = refMs - new Date(refMs).getUTCDay() * MS_PER_DAY;
  let weeklyStreak = 0;
  let weekCursor = activeWeekKeys.has(formatUtcDate(refWeekStartMs))
    ? refWeekStartMs
    : activeWeekKeys.has(formatUtcDate(refWeekStartMs - 7 * MS_PER_DAY))
      ? refWeekStartMs - 7 * MS_PER_DAY
      : null;

  while (weekCursor !== null && activeWeekKeys.has(formatUtcDate(weekCursor))) {
    weeklyStreak += 1;
    weekCursor -= 7 * MS_PER_DAY;
  }

  // Monthly streak
  let monthlyStreak = 0;
  const refYear = Number(refDate.slice(0, 4));
  const refMonth = Number(refDate.slice(5, 7));
  let mIdx = refYear * 12 + (refMonth - 1);
  const keyFromIdx = (idx: number) => {
    const y = Math.floor(idx / 12);
    const m = (idx % 12) + 1;
    return `${y}-${String(m).padStart(2, '0')}`;
  };
  if (!activeMonthKeys.has(keyFromIdx(mIdx))) {
    mIdx -= 1;
  }
  while (activeMonthKeys.has(keyFromIdx(mIdx))) {
    monthlyStreak += 1;
    mIdx -= 1;
  }

  return {
    currentStreak,
    currentStreakStart,
    currentStreakEnd,
    longestStreak,
    longestStreakStart,
    longestStreakEnd,
    activeDays,
    contributionFreeDays,
    totalDaysEvaluated,
    weeklyStreak,
    monthlyStreak,
  };
}

export function buildLanguageSummary(
  repoLanguages: RepositoryLanguageDoc[],
  repositories: RepositoryDoc[]
): LanguageSummary[] {
  const byLanguage = new Map<string, { bytes: number; color: string; repos: Set<string> }>();
  for (const rl of repoLanguages) {
    const entry = byLanguage.get(rl.language) ?? {
      bytes: 0,
      color: rl.color || '#64748B',
      repos: new Set<string>(),
    };
    entry.bytes += rl.bytes;
    entry.repos.add(rl.repositoryId);
    byLanguage.set(rl.language, entry);
  }

  // Include primary languages from repos if no byte entries exist
  if (byLanguage.size === 0) {
    for (const r of repositories) {
      if (!r.primaryLanguage) continue;
      const entry = byLanguage.get(r.primaryLanguage) ?? {
        bytes: 0,
        color: '#3B82F6',
        repos: new Set<string>(),
      };
      entry.bytes += 10000;
      entry.repos.add(r.id);
      byLanguage.set(r.primaryLanguage, entry);
    }
  }

  const totalBytes = Array.from(byLanguage.values()).reduce((sum, item) => sum + item.bytes, 0);
  if (totalBytes === 0) return [];

  return Array.from(byLanguage.entries())
    .map(([language, info]) => ({
      language,
      color: info.color,
      bytes: info.bytes,
      percentage: Number(((info.bytes / totalBytes) * 100).toFixed(1)),
      repoCount: info.repos.size,
    }))
    .sort((a, b) => b.bytes - a.bytes);
}

const WEEKDAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function computeMostActiveTime(days: ContributionDayDoc[]): {
  mostActiveWeekday: string;
  mostActiveMonth: string;
  weekdayTotals: Array<{ weekday: string; contributions: number }>;
  monthlyTotals: Array<{ month: string; contributions: number }>;
} {
  const weekdayCounts = new Array<number>(7).fill(0);
  const monthCounts = new Array<number>(12).fill(0);

  for (const d of days) {
    const wd = typeof d.weekday === 'number' ? d.weekday : new Date(parseIsoDateUtc(d.date)).getUTCDay();
    weekdayCounts[wd] = (weekdayCounts[wd] ?? 0) + d.count;
    const mIdx = Math.max(0, Math.min(11, Number(d.date.slice(5, 7)) - 1));
    monthCounts[mIdx] = (monthCounts[mIdx] ?? 0) + d.count;
  }

  let bestDayIdx = 0;
  for (let i = 1; i < 7; i++) {
    if (weekdayCounts[i] > weekdayCounts[bestDayIdx]) bestDayIdx = i;
  }

  let bestMonthIdx = 0;
  for (let i = 1; i < 12; i++) {
    if (monthCounts[i] > monthCounts[bestMonthIdx]) bestMonthIdx = i;
  }

  return {
    mostActiveWeekday: WEEKDAY_NAMES[bestDayIdx] || 'Wednesday',
    mostActiveMonth: MONTH_NAMES[bestMonthIdx] || 'Nov',
    weekdayTotals: WEEKDAY_NAMES.map((weekday, idx) => ({
      weekday: weekday.slice(0, 3),
      contributions: weekdayCounts[idx],
    })),
    monthlyTotals: MONTH_NAMES.map((month, idx) => ({
      month,
      contributions: monthCounts[idx],
    })),
  };
}

export function computeHourlyDistribution(
  events: ActivityEventDoc[],
  timeZone = 'UTC'
): Array<{ hour: string; events: number }> {
  const counts = new Array<number>(24).fill(0);
  for (const evt of events) {
    try {
      const date = new Date(evt.occurredAt);
      const hourStr = new Intl.DateTimeFormat('en-US', {
        timeZone,
        hour: '2-digit',
        hour12: false,
      }).format(date);
      const hour = Number(hourStr) % 24;
      if (!Number.isNaN(hour)) counts[hour] += 1;
    } catch {
      // Ignore unparseable timestamps
    }
  }
  return counts.map((eventsCount, hour) => ({
    hour: `${String(hour).padStart(2, '0')}:00`,
    events: eventsCount,
  }));
}

/**
 * Transparent, explainable, product-created CommitX Activity Index (0-100).
 * Explicitly not an official GitHub metric or measure of developer skill.
 */
export function computeDeveloperScore(inputs: {
  totalContributions: number;
  currentStreak: number;
  longestStreak: number;
  activeDays: number;
  publicRepos: number;
  totalStars: number;
  pullRequestContributions: number;
  languageCount: number;
}): DeveloperScoreBreakdown {
  const consistencyScore = Math.min(30, Math.round((inputs.activeDays / 240) * 30));
  const volumeScore = Math.min(25, Math.round((inputs.totalContributions / 1200) * 25));
  const collaborationScore = Math.min(20, Math.round((inputs.pullRequestContributions / 100) * 20));
  const repositoryImpactScore = Math.min(15, Math.round(((inputs.totalStars + inputs.publicRepos * 5) / 500) * 15));
  const diversityScore = Math.min(10, Math.round((inputs.languageCount / 6) * 10));

  const total =
    consistencyScore +
    volumeScore +
    collaborationScore +
    repositoryImpactScore +
    diversityScore;

  return {
    total,
    components: [
      {
        label: 'Consistency Cadence',
        score: consistencyScore,
        maxScore: 30,
        explanation: `${inputs.activeDays} active contribution days normalized against a 240-day annual benchmark.`,
      },
      {
        label: 'Contribution Volume',
        score: volumeScore,
        maxScore: 25,
        explanation: `${inputs.totalContributions} total public contributions across commits, PRs, issues, and reviews.`,
      },
      {
        label: 'Collaboration & PRs',
        score: collaborationScore,
        maxScore: 20,
        explanation: `${inputs.pullRequestContributions} pull request contributions recorded in the selected window.`,
      },
      {
        label: 'Repository Footprint',
        score: repositoryImpactScore,
        maxScore: 15,
        explanation: `${inputs.publicRepos} repositories and ${inputs.totalStars} community stars.`,
      },
      {
        label: 'Language Breadth',
        score: diversityScore,
        maxScore: 10,
        explanation: `${inputs.languageCount} distinct repository languages detected.`,
      },
    ],
    methodologyNote:
      'CommitX Activity Index is a transparent, product-created summary derived solely from synced public activity metrics. It does not measure personal engineering skill or coding hours.',
  };
}
