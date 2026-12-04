import { z } from 'zod';

export const usernameSchema = z
  .string()
  .trim()
  .min(1)
  .max(64)
  .regex(/^[a-zA-Z0-9-]+$/, 'Invalid GitHub username format');

export const cardTypeSchema = z.enum([
  'streak',
  'contributions',
  'stats',
  'coding-dna',
  'repositories',
  'achievements',
  'galaxy',
  'growth',
  'ai-insight',
  'compact',
]);

export const cardThemeSchema = z.enum([
  'obsidian',
  'cobalt',
  'daylight',
  'aurora',
  'amber',
  'monochrome',
]);

export const svgCardQuerySchema = z.object({
  theme: cardThemeSchema.default('obsidian'),
  accent: z
    .string()
    .regex(/^[0-9a-fA-F]{6}$/, 'Accent must be a 6-character hex code')
    .optional(),
  year: z.coerce.number().int().min(2008).max(2030).optional(),
  compact: z
    .enum(['true', 'false', '1', '0'])
    .transform((v) => v === 'true' || v === '1')
    .optional(),
  hide_border: z
    .enum(['true', 'false', '1', '0'])
    .transform((v) => v === 'true' || v === '1')
    .optional(),
  show_icons: z
    .enum(['true', 'false', '1', '0'])
    .transform((v) => v === 'true' || v === '1')
    .optional(),
  width: z.coerce.number().int().min(280).max(900).optional(),
  height: z.coerce.number().int().min(120).max(600).optional(),
});

export const privacySettingsUpdateSchema = z.object({
  publicProfileEnabled: z.boolean().optional(),
  showStreaks: z.boolean().optional(),
  showContributions: z.boolean().optional(),
  showLanguages: z.boolean().optional(),
  showRepositories: z.boolean().optional(),
  showAchievements: z.boolean().optional(),
  showActivityScore: z.boolean().optional(),
  showAiSummariesPublicly: z.boolean().optional(),
  allowAiProcessing: z.boolean().optional(),
  includePrivateInAi: z.boolean().optional(),
  timezone: z.string().min(2).max(64).optional(),
});

export const aiInsightRequestSchema = z.object({
  kind: z.enum(['summary', 'trends', 'languages', 'repositories', 'monthly_report', 'qa']),
  prompt: z.string().trim().min(3).max(500).optional(),
  year: z.coerce.number().int().min(2008).max(2030).optional(),
});

export const apiKeyCreateSchema = z.object({
  name: z.string().trim().min(2).max(80),
});

export const paginationSchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(25),
  cursor: z.string().max(128).optional(),
});

export const cardConfigSaveSchema = z.object({
  cardType: cardTypeSchema,
  theme: cardThemeSchema,
  accent: z.string().regex(/^[0-9a-fA-F]{6}$/),
  compact: z.boolean(),
  hideBorder: z.boolean(),
  showIcons: z.boolean(),
});

export function getServerEnv() {
  return {
    appUrl: process.env.APP_URL || 'http://localhost:3000',
    authSecret: process.env.AUTH_SECRET || '',
    authGithubId: process.env.AUTH_GITHUB_ID || '',
    authGithubSecret: process.env.AUTH_GITHUB_SECRET || '',
    geminiApiKey: process.env.GEMINI_API_KEY || '',
    cronSecret: process.env.CRON_SECRET || '',
    encryptionKey: process.env.GITHUB_TOKEN_ENCRYPTION_KEY || '',
    firebaseProjectId: process.env.FIREBASE_PROJECT_ID || '',
    firebaseClientEmail: process.env.FIREBASE_CLIENT_EMAIL || '',
    firebasePrivateKey: process.env.FIREBASE_PRIVATE_KEY || '',
  };
}
