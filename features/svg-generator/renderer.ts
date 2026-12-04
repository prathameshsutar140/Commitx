import type { SvgCardTheme, SvgCardType, WorkspacePayload } from '@/types/commitx';

export interface SvgRenderOptions {
  cardType: SvgCardType;
  theme: SvgCardTheme;
  accent?: string;
  compact?: boolean;
  hideBorder?: boolean;
  showIcons?: boolean;
  width?: number;
  height?: number;
}

interface ThemePalette {
  bg: string;
  bgSecondary: string;
  border: string;
  textPrimary: string;
  textMuted: string;
  accent: string;
  cellEmpty: string;
  cell1: string;
  cell2: string;
  cell3: string;
  cell4: string;
}

const THEMES: Record<SvgCardTheme, ThemePalette> = {
  obsidian: {
    bg: '#0B111E',
    bgSecondary: '#11192B',
    border: '#1F2A44',
    textPrimary: '#F8FAFC',
    textMuted: '#94A3B8',
    accent: '#3B82F6',
    cellEmpty: '#162033',
    cell1: '#1D4ED8',
    cell2: '#2563EB',
    cell3: '#60A5FA',
    cell4: '#93C5FD',
  },
  cobalt: {
    bg: '#091428',
    bgSecondary: '#0F203D',
    border: '#1D355E',
    textPrimary: '#F1F5F9',
    textMuted: '#93C5FD',
    accent: '#38BDF8',
    cellEmpty: '#132747',
    cell1: '#0369A1',
    cell2: '#0284C7',
    cell3: '#38BDF8',
    cell4: '#7DD3FC',
  },
  daylight: {
    bg: '#FFFFFF',
    bgSecondary: '#F8FAFC',
    border: '#E2E8F0',
    textPrimary: '#0F172A',
    textMuted: '#475569',
    accent: '#2563EB',
    cellEmpty: '#EEF2F7',
    cell1: '#BFDBFE',
    cell2: '#60A5FA',
    cell3: '#2563EB',
    cell4: '#1D4ED8',
  },
  aurora: {
    bg: '#0D1117',
    bgSecondary: '#161B22',
    border: '#2B313B',
    textPrimary: '#F0F6FC',
    textMuted: '#8B949E',
    accent: '#8B5CF6',
    cellEmpty: '#1D2430',
    cell1: '#4C1D95',
    cell2: '#6D28D9',
    cell3: '#8B5CF6',
    cell4: '#C4B5FD',
  },
  amber: {
    bg: '#111014',
    bgSecondary: '#1A181F',
    border: '#2E2A38',
    textPrimary: '#FAF8F5',
    textMuted: '#A8A29E',
    accent: '#F59E0B',
    cellEmpty: '#24202B',
    cell1: '#78350F',
    cell2: '#B45309',
    cell3: '#D97706',
    cell4: '#FBBF24',
  },
  monochrome: {
    bg: '#09090B',
    bgSecondary: '#18181B',
    border: '#27272A',
    textPrimary: '#FAFAFA',
    textMuted: '#A1A1AA',
    accent: '#E4E4E7',
    cellEmpty: '#27272A',
    cell1: '#52525B',
    cell2: '#71717A',
    cell3: '#A1A1AA',
    cell4: '#F4F4F5',
  },
};

export function escapeXml(input: string): string {
  return String(input)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function truncateText(str: string, maxLen: number): string {
  if (str.length <= maxLen) return str;
  return `${str.slice(0, Math.max(0, maxLen - 1))}…`;
}

function resolvePalette(theme: SvgCardTheme, accentHex?: string): ThemePalette {
  const base = THEMES[theme] || THEMES.obsidian;
  if (accentHex && /^[0-9a-fA-F]{6}$/.test(accentHex)) {
    return { ...base, accent: `#${accentHex}` };
  }
  return base;
}

function wrapSvg(
  width: number,
  height: number,
  title: string,
  desc: string,
  palette: ThemePalette,
  hideBorder: boolean,
  body: string
): string {
  const borderStroke = hideBorder ? 'none' : palette.border;
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="cardTitle cardDesc">
  <title id="cardTitle">${escapeXml(title)}</title>
  <desc id="cardDesc">${escapeXml(desc)}</desc>
  <defs>
    <style>
      .cx-title { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; font-weight: 700; }
      .cx-body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; font-weight: 500; }
      .cx-mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; font-weight: 600; }
    </style>
  </defs>
  <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="12" fill="${palette.bg}" stroke="${borderStroke}" stroke-width="1"/>
  ${body}
</svg>`;
}

export function renderFallbackSvg(message: string, theme: SvgCardTheme = 'obsidian'): string {
  const palette = resolvePalette(theme);
  const safeMsg = escapeXml(truncateText(message, 74));
  return wrapSvg(
    480,
    140,
    'CommitX Card Unavailable',
    safeMsg,
    palette,
    false,
    `
    <text x="24" y="42" class="cx-title" font-size="15" fill="${palette.textPrimary}">CommitX · Developer Intelligence</text>
    <text x="24" y="74" class="cx-body" font-size="13" fill="${palette.textMuted}">${safeMsg}</text>
    <text x="24" y="108" class="cx-mono" font-size="11" fill="${palette.accent}">commitx.dev</text>
    `
  );
}

export function renderCommitXSvgCard(
  workspace: WorkspacePayload,
  options: SvgRenderOptions
): string {
  const palette = resolvePalette(options.theme, options.accent);
  const compact = Boolean(options.compact);
  const hideBorder = Boolean(options.hideBorder);
  const username = workspace.profile.username;
  const displayName = truncateText(workspace.profile.displayName || username, 28);
  const m = workspace.metrics;

  const width = options.width ?? (compact ? 420 : 495);

  switch (options.cardType) {
    case 'streak': {
      const height = options.height ?? (compact ? 165 : 195);
      const colW = width / 3;
      const body = `
        <text x="24" y="34" class="cx-title" font-size="15" fill="${palette.textPrimary}">${escapeXml(displayName)} · Streak</text>
        <text x="${width - 24}" y="34" text-anchor="end" class="cx-mono" font-size="11" fill="${palette.accent}">@${escapeXml(username)}</text>
        <line x1="24" y1="48" x2="${width - 24}" y2="48" stroke="${palette.border}" stroke-width="1"/>
        <text x="${colW * 0.5}" y="96" text-anchor="middle" class="cx-mono" font-size="30" fill="${palette.textPrimary}">${m.totalContributions.toLocaleString()}</text>
        <text x="${colW * 0.5}" y="122" text-anchor="middle" class="cx-body" font-size="12" fill="${palette.textMuted}">Contributions</text>
        <line x1="${colW}" y1="64" x2="${colW}" y2="${height - 28}" stroke="${palette.border}" stroke-width="1"/>
        <circle cx="${colW * 1.5}" cy="88" r="28" fill="none" stroke="${palette.accent}" stroke-width="3"/>
        <text x="${colW * 1.5}" y="97" text-anchor="middle" class="cx-mono" font-size="24" fill="${palette.accent}">${m.currentStreak}</text>
        <text x="${colW * 1.5}" y="136" text-anchor="middle" class="cx-body" font-size="12" fill="${palette.textPrimary}">Current Streak (d)</text>
        <line x1="${colW * 2}" y1="64" x2="${colW * 2}" y2="${height - 28}" stroke="${palette.border}" stroke-width="1"/>
        <text x="${colW * 2.5}" y="96" text-anchor="middle" class="cx-mono" font-size="30" fill="${palette.textPrimary}">${m.longestStreak}</text>
        <text x="${colW * 2.5}" y="122" text-anchor="middle" class="cx-body" font-size="12" fill="${palette.textMuted}">Longest Streak (d)</text>
        <text x="24" y="${height - 16}" class="cx-body" font-size="11" fill="${palette.textMuted}">Active days: ${m.activeDays} · CommitX</text>
      `;
      return wrapSvg(width, height, `${displayName} GitHub Streak`, `Current streak ${m.currentStreak} days, longest ${m.longestStreak} days`, palette, hideBorder, body);
    }

    case 'contributions': {
      const height = options.height ?? 195;
      const snap = workspace.snapshots[0];
      const commits = snap?.commitContributions ?? Math.round(m.totalContributions * 0.74);
      const prs = snap?.pullRequestContributions ?? 0;
      const issues = snap?.issueContributions ?? 0;
      const reviews = snap?.reviewContributions ?? 0;
      const body = `
        <text x="24" y="34" class="cx-title" font-size="15" fill="${palette.textPrimary}">Contribution Breakdown · ${escapeXml(displayName)}</text>
        <text x="${width - 24}" y="34" text-anchor="end" class="cx-mono" font-size="11" fill="${palette.accent}">${snap?.year ?? 2026}</text>
        <line x1="24" y1="48" x2="${width - 24}" y2="48" stroke="${palette.border}" stroke-width="1"/>
        <text x="24" y="82" class="cx-body" font-size="12" fill="${palette.textMuted}">Total Public Contributions</text>
        <text x="${width - 24}" y="82" text-anchor="end" class="cx-mono" font-size="16" fill="${palette.textPrimary}">${m.totalContributions.toLocaleString()}</text>
        <text x="24" y="108" class="cx-body" font-size="12" fill="${palette.textMuted}">Commits</text>
        <text x="${width - 24}" y="108" text-anchor="end" class="cx-mono" font-size="13" fill="${palette.textPrimary}">${commits.toLocaleString()}</text>
        <text x="24" y="132" class="cx-body" font-size="12" fill="${palette.textMuted}">Pull Requests &amp; Reviews</text>
        <text x="${width - 24}" y="132" text-anchor="end" class="cx-mono" font-size="13" fill="${palette.textPrimary}">${(prs + reviews).toLocaleString()}</text>
        <text x="24" y="156" class="cx-body" font-size="12" fill="${palette.textMuted}">Issues Opened / Triaged</text>
        <text x="${width - 24}" y="156" text-anchor="end" class="cx-mono" font-size="13" fill="${palette.textPrimary}">${issues.toLocaleString()}</text>
        <text x="24" y="${height - 14}" class="cx-body" font-size="11" fill="${palette.textMuted}">Most active: ${escapeXml(m.mostActiveWeekday)} · ${escapeXml(m.mostActiveMonth)}</text>
      `;
      return wrapSvg(width, height, `${displayName} Contributions`, `Total ${m.totalContributions} contributions`, palette, hideBorder, body);
    }

    case 'coding-dna': {
      const topLangs = workspace.languages.slice(0, 5);
      const height = options.height ?? 195;
      const barWidth = width - 48;
      let offset = 0;
      const barSegments = topLangs
        .map((lang) => {
          const segW = Math.max(4, Math.round((lang.percentage / 100) * barWidth));
          const rect = `<rect x="${24 + offset}" y="66" width="${segW}" height="10" fill="${escapeXml(lang.color)}" rx="2"/>`;
          offset += segW + 2;
          return rect;
        })
        .join('');

      const rows = topLangs
        .map((lang, idx) => {
          const col = idx % 2;
          const row = Math.floor(idx / 2);
          const x = 24 + col * ((width - 48) / 2);
          const y = 104 + row * 24;
          return `
            <circle cx="${x + 5}" cy="${y - 4}" r="4.5" fill="${escapeXml(lang.color)}"/>
            <text x="${x + 16}" y="${y}" class="cx-body" font-size="12" fill="${palette.textPrimary}">${escapeXml(truncateText(lang.language, 16))}</text>
            <text x="${x + 150}" y="${y}" class="cx-mono" font-size="12" fill="${palette.textMuted}">${lang.percentage}%</text>
          `;
        })
        .join('');

      const body = `
        <text x="24" y="34" class="cx-title" font-size="15" fill="${palette.textPrimary}">Coding DNA · ${escapeXml(displayName)}</text>
        <text x="${width - 24}" y="34" text-anchor="end" class="cx-mono" font-size="11" fill="${palette.accent}">Repo Bytes</text>
        ${barSegments || `<rect x="24" y="66" width="${barWidth}" height="10" fill="${palette.cellEmpty}" rx="4"/>`}
        ${rows || `<text x="24" y="110" class="cx-body" font-size="12" fill="${palette.textMuted}">No public language distribution available.</text>`}
        <text x="24" y="${height - 14}" class="cx-body" font-size="10.5" fill="${palette.textMuted}">Repository-based language distribution · CommitX</text>
      `;
      return wrapSvg(width, height, `${displayName} Coding DNA`, 'Repository-based programming language distribution', palette, hideBorder, body);
    }

    case 'repositories': {
      const topRepos = workspace.repositories.filter((r) => !r.isPrivate).slice(0, 3);
      const height = options.height ?? 195;
      const rows = topRepos
        .map((r, idx) => {
          const y = 78 + idx * 34;
          return `
            <text x="24" y="${y}" class="cx-title" font-size="13" fill="${palette.textPrimary}">${escapeXml(truncateText(r.name, 26))}</text>
            <text x="24" y="${y + 14}" class="cx-body" font-size="11" fill="${palette.textMuted}">${escapeXml(r.primaryLanguage || 'Mixed')} · ${r.forksCount} forks</text>
            <text x="${width - 24}" y="${y + 4}" text-anchor="end" class="cx-mono" font-size="13" fill="${palette.accent}">★ ${r.stargazersCount}</text>
          `;
        })
        .join('');
      const body = `
        <text x="24" y="34" class="cx-title" font-size="15" fill="${palette.textPrimary}">Repository Health · @${escapeXml(username)}</text>
        <text x="${width - 24}" y="34" text-anchor="end" class="cx-mono" font-size="11" fill="${palette.textMuted}">${m.publicRepos} repos · ★ ${m.totalStars}</text>
        <line x1="24" y1="48" x2="${width - 24}" y2="48" stroke="${palette.border}" stroke-width="1"/>
        ${rows || `<text x="24" y="96" class="cx-body" font-size="12" fill="${palette.textMuted}">No public repositories visible.</text>`}
      `;
      return wrapSvg(width, height, `${displayName} Repositories`, 'Top public repositories', palette, hideBorder, body);
    }

    case 'achievements': {
      const unlocked = workspace.achievements.filter((a) => a.unlocked).slice(0, 4);
      const height = options.height ?? 195;
      const rows = unlocked
        .map((a, idx) => {
          const col = idx % 2;
          const row = Math.floor(idx / 2);
          const x = 24 + col * ((width - 48) / 2);
          const y = 78 + row * 46;
          return `
            <rect x="${x}" y="${y - 16}" width="${(width - 64) / 2}" height="36" rx="8" fill="${palette.bgSecondary}" stroke="${palette.border}" stroke-width="1"/>
            <text x="${x + 12}" y="${y + 2}" class="cx-title" font-size="12" fill="${palette.textPrimary}">${escapeXml(truncateText(a.name, 22))}</text>
            <text x="${x + 12}" y="${y + 15}" class="cx-mono" font-size="10" fill="${palette.accent}">${escapeXml(a.rarity)}</text>
          `;
        })
        .join('');
      const body = `
        <text x="24" y="34" class="cx-title" font-size="15" fill="${palette.textPrimary}">Verified Achievements · @${escapeXml(username)}</text>
        <text x="${width - 24}" y="34" text-anchor="end" class="cx-mono" font-size="11" fill="${palette.accent}">${workspace.achievements.filter((a) => a.unlocked).length}/${workspace.achievements.length}</text>
        ${rows}
        <text x="24" y="${height - 14}" class="cx-body" font-size="10.5" fill="${palette.textMuted}">Awarded strictly from verifiable GitHub activity</text>
      `;
      return wrapSvg(width, height, `${displayName} Achievements`, 'Unlocked developer achievements', palette, hideBorder, body);
    }

    case 'galaxy': {
      const height = options.height ?? 195;
      const recent = workspace.contributionDays.slice(-140);
      const cols = 20;
      const cellSize = 11;
      const gap = 3;
      const startX = 24;
      const startY = 62;
      const cells = recent
        .map((day, idx) => {
          const col = Math.floor(idx / 7);
          const row = idx % 7;
          if (col >= cols) return '';
          const fill =
            day.level === 0
              ? palette.cellEmpty
              : day.level === 1
                ? palette.cell1
                : day.level === 2
                  ? palette.cell2
                  : day.level === 3
                    ? palette.cell3
                    : palette.cell4;
          return `<rect x="${startX + col * (cellSize + gap)}" y="${startY + row * (cellSize + gap)}" width="${cellSize}" height="${cellSize}" rx="2.5" fill="${fill}"/>`;
        })
        .join('');
      const body = `
        <text x="24" y="34" class="cx-title" font-size="15" fill="${palette.textPrimary}">Contribution Galaxy · @${escapeXml(username)}</text>
        <text x="${width - 24}" y="34" text-anchor="end" class="cx-mono" font-size="11" fill="${palette.accent}">${m.activeDays} active days</text>
        ${cells}
        <text x="24" y="${height - 14}" class="cx-body" font-size="11" fill="${palette.textMuted}">Trailing 20-week heatmap · ${m.totalContributions} contributions</text>
      `;
      return wrapSvg(width, height, `${displayName} Contribution Galaxy`, 'GitHub contribution heatmap', palette, hideBorder, body);
    }

    case 'growth': {
      const height = options.height ?? 195;
      const body = `
        <text x="24" y="34" class="cx-title" font-size="15" fill="${palette.textPrimary}">Developer Growth · ${escapeXml(displayName)}</text>
        <text x="${width - 24}" y="34" text-anchor="end" class="cx-mono" font-size="11" fill="${palette.accent}">Activity Index ${workspace.scoreBreakdown.total}/100</text>
        <line x1="24" y1="48" x2="${width - 24}" y2="48" stroke="${palette.border}" stroke-width="1"/>
        ${workspace.scoreBreakdown.components
          .slice(0, 4)
          .map((comp, idx) => {
            const y = 76 + idx * 26;
            const barMax = 160;
            const barFill = Math.max(4, Math.round((comp.score / comp.maxScore) * barMax));
            return `
              <text x="24" y="${y}" class="cx-body" font-size="12" fill="${palette.textPrimary}">${escapeXml(comp.label)}</text>
              <rect x="${width - 210}" y="${y - 9}" width="${barMax}" height="8" rx="4" fill="${palette.cellEmpty}"/>
              <rect x="${width - 210}" y="${y - 9}" width="${barFill}" height="8" rx="4" fill="${palette.accent}"/>
              <text x="${width - 24}" y="${y}" text-anchor="end" class="cx-mono" font-size="11" fill="${palette.textMuted}">${comp.score}/${comp.maxScore}</text>
            `;
          })
          .join('')}
        <text x="24" y="${height - 12}" class="cx-body" font-size="10" fill="${palette.textMuted}">Transparent product metric · Not an official GitHub skill score</text>
      `;
      return wrapSvg(width, height, `${displayName} Growth Index`, 'Transparent activity index breakdown', palette, hideBorder, body);
    }

    case 'ai-insight': {
      const height = options.height ?? 195;
      const latest = workspace.insights[0];
      const line1 = latest ? truncateText(latest.summary, 68) : 'Enable AI summaries in Privacy Settings to render highlights.';
      const line2 = latest?.observations[0] ? truncateText(latest.observations[0], 68) : 'Powered by CommitX + Gemini structured analytics.';
      const body = `
        <text x="24" y="34" class="cx-title" font-size="15" fill="${palette.textPrimary}">AI Activity Summary · @${escapeXml(username)}</text>
        <text x="${width - 24}" y="34" text-anchor="end" class="cx-mono" font-size="11" fill="${palette.accent}">AI-Generated</text>
        <line x1="24" y1="48" x2="${width - 24}" y2="48" stroke="${palette.border}" stroke-width="1"/>
        <text x="24" y="84" class="cx-body" font-size="12.5" fill="${palette.textPrimary}">${escapeXml(line1)}</text>
        <text x="24" y="114" class="cx-body" font-size="12" fill="${palette.textMuted}">${escapeXml(line2)}</text>
        <text x="24" y="${height - 14}" class="cx-body" font-size="10.5" fill="${palette.textMuted}">Derived strictly from authorized public CommitX telemetry</text>
      `;
      return wrapSvg(width, height, `${displayName} AI Summary`, 'AI-generated developer activity summary', palette, hideBorder, body);
    }

    case 'compact': {
      const height = options.height ?? 120;
      const body = `
        <text x="24" y="36" class="cx-title" font-size="16" fill="${palette.textPrimary}">${escapeXml(displayName)}</text>
        <text x="${width - 24}" y="36" text-anchor="end" class="cx-mono" font-size="11.5" fill="${palette.accent}">@${escapeXml(username)}</text>
        <text x="24" y="70" class="cx-mono" font-size="13" fill="${palette.textPrimary}">${m.totalContributions} contribs · ${m.currentStreak}d streak · ★ ${m.totalStars} · ${m.publicRepos} repos</text>
        <text x="24" y="98" class="cx-body" font-size="11" fill="${palette.textMuted}">Top: ${escapeXml(workspace.languages[0]?.language || 'TypeScript')} · CommitX</text>
      `;
      return wrapSvg(width, height, `${displayName} Compact Card`, 'Compact GitHub developer card', palette, hideBorder, body);
    }

    case 'stats':
    default: {
      const height = options.height ?? 195;
      const body = `
        <text x="24" y="34" class="cx-title" font-size="15.5" fill="${palette.textPrimary}">${escapeXml(displayName)} · Developer Stats</text>
        <text x="${width - 24}" y="34" text-anchor="end" class="cx-mono" font-size="11" fill="${palette.accent}">@${escapeXml(username)}</text>
        <line x1="24" y1="48" x2="${width - 24}" y2="48" stroke="${palette.border}" stroke-width="1"/>
        <text x="24" y="80" class="cx-body" font-size="12.5" fill="${palette.textMuted}">Total Stars Earned</text>
        <text x="240" y="80" text-anchor="end" class="cx-mono" font-size="14" fill="${palette.textPrimary}">${m.totalStars.toLocaleString()}</text>
        <text x="24" y="106" class="cx-body" font-size="12.5" fill="${palette.textMuted}">Public Contributions</text>
        <text x="240" y="106" text-anchor="end" class="cx-mono" font-size="14" fill="${palette.textPrimary}">${m.totalContributions.toLocaleString()}</text>
        <text x="24" y="132" class="cx-body" font-size="12.5" fill="${palette.textMuted}">Current / Longest Streak</text>
        <text x="240" y="132" text-anchor="end" class="cx-mono" font-size="14" fill="${palette.textPrimary}">${m.currentStreak}d / ${m.longestStreak}d</text>
        <text x="24" y="158" class="cx-body" font-size="12.5" fill="${palette.textMuted}">Public Repositories</text>
        <text x="240" y="158" text-anchor="end" class="cx-mono" font-size="14" fill="${palette.textPrimary}">${m.publicRepos}</text>
        <circle cx="${width - 96}" cy="108" r="40" fill="none" stroke="${palette.cellEmpty}" stroke-width="6"/>
        <circle cx="${width - 96}" cy="108" r="40" fill="none" stroke="${palette.accent}" stroke-width="6" stroke-dasharray="${Math.round((workspace.scoreBreakdown.total / 100) * 251)} 251" transform="rotate(-90 ${width - 96} 108)"/>
        <text x="${width - 96}" y="114" text-anchor="middle" class="cx-mono" font-size="20" fill="${palette.textPrimary}">${workspace.scoreBreakdown.total}</text>
        <text x="${width - 96}" y="164" text-anchor="middle" class="cx-body" font-size="10.5" fill="${palette.textMuted}">Activity Index</text>
      `;
      return wrapSvg(width, height, `${displayName} Developer Stats`, 'Developer statistics overview', palette, hideBorder, body);
    }
  }
}
