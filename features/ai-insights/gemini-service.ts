import { GoogleGenAI, Type } from '@google/genai';
import type { AIInsightDoc, WorkspacePayload } from '@/types/commitx';

export interface GeneratedInsightResult {
  summary: string;
  observations: string[];
  suggestions: string[];
  dataCaveats: string;
}

export function buildSanitizedAnalyticsPayload(
  workspace: WorkspacePayload,
  includePrivateInAi: boolean
) {
  const allowedRepos = workspace.repositories
    .filter((r) => includePrivateInAi || !r.isPrivate)
    .slice(0, 12)
    .map((r) => ({
      name: r.name,
      primaryLanguage: r.primaryLanguage,
      stars: r.stargazersCount,
      forks: r.forksCount,
      openIssues: r.openIssuesCount,
      isArchived: r.isArchived,
      pushedAt: r.pushedAt,
    }));

  return {
    username: workspace.profile.username,
    metrics: {
      totalContributions: workspace.metrics.totalContributions,
      currentStreak: workspace.metrics.currentStreak,
      longestStreak: workspace.metrics.longestStreak,
      activeDays: workspace.metrics.activeDays,
      publicRepos: workspace.metrics.publicRepos,
      totalStars: workspace.metrics.totalStars,
      totalForks: workspace.metrics.totalForks,
      mostActiveWeekday: workspace.metrics.mostActiveWeekday,
      mostActiveMonth: workspace.metrics.mostActiveMonth,
    },
    topLanguages: workspace.languages.slice(0, 6).map((l) => ({
      language: l.language,
      percentage: l.percentage,
      repoCount: l.repoCount,
    })),
    repositories: allowedRepos,
    recentSnapshots: workspace.snapshots.slice(0, 2).map((s) => ({
      year: s.year,
      total: s.totalContributions,
      commits: s.commitContributions,
      pullRequests: s.pullRequestContributions,
      issues: s.issueContributions,
      reviews: s.reviewContributions,
    })),
    includedPrivateData: includePrivateInAi,
  };
}

export async function generateDeveloperInsightWithGemini(params: {
  workspace: WorkspacePayload;
  kind: AIInsightDoc['kind'];
  userPrompt?: string;
}): Promise<AIInsightDoc> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error(
      'GEMINI_API_KEY is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets to generate live AI insights.'
    );
  }

  if (!params.workspace.privacy.allowAiProcessing) {
    throw new Error('AI insights processing is disabled in your Privacy Settings.');
  }

  const includePrivate =
    params.workspace.privacy.includePrivateInAi &&
    params.workspace.connection.includePrivateRepos;

  const sanitizedData = buildSanitizedAnalyticsPayload(params.workspace, includePrivate);

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  const taskInstruction =
    params.userPrompt ||
    `Generate a concise ${params.kind.replace('_', ' ')} analysis for this developer's GitHub analytics.`;

  const systemInstruction = [
    'You are CommitX Analytics Assistant. Analyze ONLY the verified JSON telemetry provided.',
    'Never invent numbers, repositories, or contributions not present in the JSON.',
    'Clearly separate factual observations from practical suggestions.',
    'Never claim to measure personal engineering skill, intelligence, or total hours worked.',
    'Acknowledge missing data or caveats (such as repository language bytes not equaling coding hours).',
  ].join(' ');

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: `Request: ${taskInstruction}\n\nVerified Telemetry:\n${JSON.stringify(sanitizedData)}`,
    config: {
      systemInstruction,
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          summary: {
            type: Type.STRING,
            description: '2-3 sentence concise factual overview.',
          },
          observations: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: '3-4 verifiable observations citing exact numbers from the telemetry.',
          },
          suggestions: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: '2-3 practical next-step suggestions or learning goals.',
          },
          dataCaveats: {
            type: Type.STRING,
            description: 'Brief note on data scope, missing fields, or metric limitations.',
          },
        },
        required: ['summary', 'observations', 'suggestions', 'dataCaveats'],
      },
    },
  });

  const rawText = (response.text || '').trim();
  if (!rawText) {
    throw new Error('Gemini returned an empty response.');
  }

  const parsed = JSON.parse(rawText) as GeneratedInsightResult;

  return {
    id: `insight_${params.workspace.profile.userId}_${Date.now()}`,
    userId: params.workspace.profile.userId,
    username: params.workspace.profile.username,
    kind: params.kind,
    prompt: taskInstruction,
    summary: parsed.summary,
    observations: Array.isArray(parsed.observations) ? parsed.observations.slice(0, 6) : [],
    suggestions: Array.isArray(parsed.suggestions) ? parsed.suggestions.slice(0, 5) : [],
    dataCaveats:
      parsed.dataCaveats ||
      'Observations are derived solely from synced GitHub metrics and do not measure coding hours or skill.',
    includedPrivateData: includePrivate,
    model: 'gemini-4-hydrogen',
    createdAt: new Date().toISOString(),
  };
}
