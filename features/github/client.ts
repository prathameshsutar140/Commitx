export class GitHubApiError extends Error {
  status: number;
  rateLimited: boolean;

  constructor(message: string, status: number, rateLimited = false) {
    super(message);
    this.name = 'GitHubApiError';
    this.status = status;
    this.rateLimited = rateLimited;
  }
}

export interface GitHubUserProfile {
  id: number;
  login: string;
  name: string | null;
  bio: string | null;
  avatar_url: string;
  html_url: string;
  location: string | null;
  company: string | null;
  blog: string | null;
  followers: number;
  following: number;
  public_repos: number;
}

export interface GitHubRestRepo {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  private: boolean;
  fork: boolean;
  archived: boolean;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  open_issues_count: number;
  pushed_at: string;
  updated_at: string;
}

export interface GitHubContributionCalendarDay {
  date: string;
  contributionCount: number;
  contributionLevel: 'NONE' | 'FIRST_QUARTILE' | 'SECOND_QUARTILE' | 'THIRD_QUARTILE' | 'FOURTH_QUARTILE';
  weekday: number;
}

export interface GitHubContributionsResponse {
  totalContributions: number;
  commitContributions: number;
  pullRequestContributions: number;
  issueContributions: number;
  reviewContributions: number;
  restrictedContributions: number;
  days: GitHubContributionCalendarDay[];
}

export interface GitHubPublicEvent {
  id: string;
  type: string;
  repo: { name: string };
  created_at: string;
  public: boolean;
}

const LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: '#3178C6',
  JavaScript: '#F1E05A',
  Rust: '#DEA584',
  Go: '#00ADD8',
  Python: '#3572A5',
  Java: '#B07219',
  'C++': '#F34B7D',
  C: '#555555',
  Ruby: '#701516',
  Swift: '#F05138',
  Kotlin: '#A97BFF',
  HTML: '#E34C26',
  CSS: '#563D7C',
  Shell: '#89E051',
  Lua: '#000080',
};

export function getLanguageColor(language: string): string {
  return LANGUAGE_COLORS[language] || '#64748B';
}

async function fetchWithRetry(
  url: string,
  options: RequestInit,
  maxRetries = 2
): Promise<Response> {
  let attempt = 0;
  let lastError: unknown;

  while (attempt <= maxRetries) {
    try {
      const res = await fetch(url, options);
      const remaining = res.headers.get('x-ratelimit-remaining');
      if (res.status === 429 || (res.status === 403 && remaining === '0')) {
        throw new GitHubApiError('GitHub API rate limit exceeded. Please retry after reset.', res.status, true);
      }
      if (res.status >= 500 && attempt < maxRetries) {
        await new Promise((r) => setTimeout(r, 400 * Math.pow(2, attempt)));
        attempt += 1;
        continue;
      }
      return res;
    } catch (err) {
      if (err instanceof GitHubApiError && err.rateLimited) {
        throw err;
      }
      lastError = err;
      if (attempt < maxRetries) {
        await new Promise((r) => setTimeout(r, 400 * Math.pow(2, attempt)));
        attempt += 1;
      } else {
        break;
      }
    }
  }

  throw lastError instanceof Error ? lastError : new GitHubApiError('GitHub request failed', 502);
}

export async function fetchGitHubProfile(
  username: string,
  accessToken?: string
): Promise<GitHubUserProfile> {
  if (!/^[a-zA-Z0-9-]+$/.test(username)) {
    throw new GitHubApiError('Invalid GitHub username format', 400);
  }

  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'CommitX-Analytics',
  };
  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  const res = await fetchWithRetry(`https://api.github.com/users/${encodeURIComponent(username)}`, {
    headers,
    cache: 'no-store',
  });

  if (res.status === 404) {
    throw new GitHubApiError(`GitHub user "${username}" was not found.`, 404);
  }
  if (!res.ok) {
    throw new GitHubApiError(`GitHub profile lookup failed (${res.status}).`, res.status);
  }

  return (await res.json()) as GitHubUserProfile;
}

export async function fetchGitHubRepositoriesPaginated(
  username: string,
  options: { accessToken?: string; includePrivate?: boolean; maxPages?: number } = {}
): Promise<GitHubRestRepo[]> {
  const maxPages = options.maxPages ?? 3;
  const repos: GitHubRestRepo[] = [];

  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'CommitX-Analytics',
  };
  if (options.accessToken) {
    headers.Authorization = `Bearer ${options.accessToken}`;
  }

  for (let page = 1; page <= maxPages; page++) {
    const endpoint =
      options.accessToken && options.includePrivate
        ? `https://api.github.com/user/repos?per_page=100&page=${page}&sort=pushed&affiliation=owner,collaborator`
        : `https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=100&page=${page}&sort=pushed&type=owner`;

    const res = await fetchWithRetry(endpoint, { headers, cache: 'no-store' });
    if (!res.ok) {
      if (page === 1) {
        throw new GitHubApiError(`Failed to fetch repositories (${res.status})`, res.status);
      }
      break;
    }

    const batch = (await res.json()) as GitHubRestRepo[];
    if (!Array.isArray(batch) || batch.length === 0) break;

    for (const r of batch) {
      if (!options.includePrivate && r.private) continue;
      repos.push(r);
    }

    if (batch.length < 100) break;
  }

  return repos;
}

export async function fetchGitHubRepositoryLanguages(
  fullName: string,
  accessToken?: string
): Promise<Record<string, number>> {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'CommitX-Analytics',
  };
  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  const res = await fetchWithRetry(`https://api.github.com/repos/${fullName}/languages`, {
    headers,
    cache: 'no-store',
  });
  if (!res.ok) return {};
  return (await res.json()) as Record<string, number>;
}

export async function fetchGitHubPublicEvents(
  username: string,
  accessToken?: string
): Promise<GitHubPublicEvent[]> {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'CommitX-Analytics',
  };
  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  const res = await fetchWithRetry(
    `https://api.github.com/users/${encodeURIComponent(username)}/events/public?per_page=50`,
    { headers, cache: 'no-store' }
  );
  if (!res.ok) return [];
  const data = (await res.json()) as GitHubPublicEvent[];
  return Array.isArray(data) ? data : [];
}

export async function fetchGitHubContributionsGraphQL(
  username: string,
  year: number,
  accessToken: string
): Promise<GitHubContributionsResponse> {
  const from = `${year}-01-01T00:00:00Z`;
  const to = `${year}-12-31T23:59:59Z`;

  const query = `
    query($login: String!, $from: DateTime!, $to: DateTime!) {
      user(login: $login) {
        contributionsCollection(from: $from, to: $to) {
          totalCommitContributions
          totalPullRequestContributions
          totalIssueContributions
          totalPullRequestReviewContributions
          restrictedContributionsCount
          contributionCalendar {
            totalContributions
            weeks {
              contributionDays {
                date
                contributionCount
                contributionLevel
                weekday
              }
            }
          }
        }
      }
    }
  `;

  const res = await fetchWithRetry('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
      'User-Agent': 'CommitX-Analytics',
    },
    body: JSON.stringify({ query, variables: { login: username, from, to } }),
    cache: 'no-store',
  });

  if (!res.ok) {
    throw new GitHubApiError(`GitHub GraphQL query failed (${res.status})`, res.status);
  }

  const json = (await res.json()) as {
    data?: {
      user?: {
        contributionsCollection?: {
          totalCommitContributions: number;
          totalPullRequestContributions: number;
          totalIssueContributions: number;
          totalPullRequestReviewContributions: number;
          restrictedContributionsCount: number;
          contributionCalendar: {
            totalContributions: number;
            weeks: Array<{ contributionDays: GitHubContributionCalendarDay[] }>;
          };
        };
      };
    };
    errors?: Array<{ message: string }>;
  };

  if (json.errors?.length) {
    throw new GitHubApiError(json.errors[0].message, 400);
  }

  const col = json.data?.user?.contributionsCollection;
  if (!col) {
    throw new GitHubApiError(`Contribution collection unavailable for "${username}".`, 404);
  }

  const days = col.contributionCalendar.weeks.flatMap((w) => w.contributionDays);
  return {
    totalContributions: col.contributionCalendar.totalContributions,
    commitContributions: col.totalCommitContributions,
    pullRequestContributions: col.totalPullRequestContributions,
    issueContributions: col.totalIssueContributions,
    reviewContributions: col.totalPullRequestReviewContributions,
    restrictedContributions: col.restrictedContributionsCount,
    days,
  };
}
