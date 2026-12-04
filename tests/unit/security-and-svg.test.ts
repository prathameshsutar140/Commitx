import { describe, expect, it } from 'vitest';
import {
  decryptToken,
  encryptToken,
  generateApiKey,
  hashApiKey,
  safeCompare,
} from '@/lib/security/encryption';
import { checkRateLimit, clearRateLimitBuckets } from '@/lib/security/rate-limit';
import { buildFictionalDevelopmentWorkspace } from '@/lib/data/fictional-seed';
import {
  escapeXml,
  renderCommitXSvgCard,
  renderFallbackSvg,
} from '@/features/svg-generator/renderer';
import { buildSanitizedAnalyticsPayload } from '@/features/ai-insights/gemini-service';
import type { SvgCardType } from '@/types/commitx';

describe('Security, Encryption, and Rate Limiting', () => {
  it('encrypts and decrypts OAuth tokens using AES-256-GCM', () => {
    const sampleToken = 'gho_example_secret_token_987654321';
    const encrypted = encryptToken(sampleToken);
    expect(encrypted.encryptedAccessToken).not.toContain('gho_example');
    expect(decryptToken(encrypted)).toBe(sampleToken);
  });

  it('generates API keys storing only SHA-256 hashes', () => {
    const { rawKey, prefix, keyHash } = generateApiKey();
    expect(rawKey.startsWith('cx_live_')).toBe(true);
    expect(prefix).toBe(rawKey.slice(0, 14));
    expect(hashApiKey(rawKey)).toBe(keyHash);
    expect(safeCompare(hashApiKey(rawKey), keyHash)).toBe(true);
  });

  it('enforces sliding-window rate limits cleanly', () => {
    clearRateLimitBuckets();
    const r1 = checkRateLimit('test-ip', { limit: 2, windowMs: 60_000 });
    const r2 = checkRateLimit('test-ip', { limit: 2, windowMs: 60_000 });
    const r3 = checkRateLimit('test-ip', { limit: 2, windowMs: 60_000 });
    expect(r1.allowed).toBe(true);
    expect(r2.allowed).toBe(true);
    expect(r3.allowed).toBe(false);
    expect(r3.remaining).toBe(0);
  });
});

describe('SVG Generator & XML Safety', () => {
  it('escapes untrusted XML characters and blocks script injection', () => {
    const escaped = escapeXml('<script>alert("xss")</script> & "quote"');
    expect(escaped).not.toContain('<script>');
    expect(escaped).toContain('&lt;script&gt;');
    expect(escaped).toContain('&amp;');
  });

  it('renders valid SVG markup across all 10 card types and themes', () => {
    const workspace = buildFictionalDevelopmentWorkspace(2026);
    const cardTypes: SvgCardType[] = [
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
    ];

    for (const cardType of cardTypes) {
      const svg = renderCommitXSvgCard(workspace, {
        cardType,
        theme: 'obsidian',
        accent: '3B82F6',
      });
      expect(svg).toContain('<svg xmlns="http://www.w3.org/2000/svg"');
      expect(svg).toContain('</svg>');
      expect(svg).not.toContain('<script');
    }

    const daylightSvg = renderCommitXSvgCard(workspace, {
      cardType: 'streak',
      theme: 'daylight',
    });
    expect(daylightSvg).toContain('#FFFFFF');
  });

  it('renders deterministic fallback SVG for error states', () => {
    const svg = renderFallbackSvg('Profile <unknown> not found');
    expect(svg).toContain('<svg');
    expect(svg).toContain('&lt;unknown&gt;');
  });
});

describe('AI Privacy Sanitization', () => {
  it('excludes private repositories unless explicitly opted in', () => {
    const ws = buildFictionalDevelopmentWorkspace(2026);
    ws.repositories.push({
      ...ws.repositories[0],
      id: 'priv_1',
      name: 'secret-internal-billing',
      fullName: 'alex-rivera-dev/secret-internal-billing',
      isPrivate: true,
    });

    const sanitizedPublicOnly = buildSanitizedAnalyticsPayload(ws, false);
    expect(
      sanitizedPublicOnly.repositories.some((r) => r.name === 'secret-internal-billing')
    ).toBe(false);

    const sanitizedWithOptIn = buildSanitizedAnalyticsPayload(ws, true);
    expect(
      sanitizedWithOptIn.repositories.some((r) => r.name === 'secret-internal-billing')
    ).toBe(true);
  });
});
