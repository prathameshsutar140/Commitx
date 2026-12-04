# CommitX

**Your Code. Your Journey. Your Impact.**

CommitX is an open-source developer intelligence and GitHub analytics platform built with Next.js App Router, TypeScript, Firebase Cloud Firestore, Auth.js (GitHub OAuth), Google Gemini, and Vercel.

## Core Features

- **GitHub OAuth Integration**: Least-privilege Auth.js GitHub login (`read:user user:email` by default, explicit opt-in for private repos) with AES-256-GCM encrypted token storage.
- **Developer Analytics & Streak Engine**: Timezone-consistent current/longest streaks, weekly/monthly streaks, commit vs. PR/issue separation, and period comparisons.
- **Contribution Galaxy & Coding DNA**: Interactive heatmap, orbital galaxy starfield, monthly summaries, and repository-based byte-weighted language analytics.
- **Repository Health & Growth Timeline**: Filterable repository table, health inspector, and chronological event log.
- **Verifiable Achievement Engine**: 12 deterministic badges evaluated strictly from synced GitHub activity with duplicate prevention.
- **Gemini AI Developer Insights**: Server-side progress summaries and natural-language Q&A using sanitized aggregate telemetry.
- **Dynamic SVG Card Generator & README Studio**: 10 XML-escaped SVG card endpoints with 6 themes, custom accents, stale-while-revalidate caching, and one-click Markdown embeds.
- **Public Profiles & REST API v1**: Privacy-governed `/u/[username]` profiles and rate-limited `/api/v1/*` endpoints with SHA-256 hashed API keys.

## Tech Stack

- **Frontend**: Next.js 15 App Router, React 19, TypeScript, Tailwind CSS v4, Recharts, Lucide React
- **Authentication**: Auth.js v5 (`next-auth`) with GitHub OAuth
- **Database**: Google Firebase Cloud Firestore (18 collections, `firebase-admin` server-side access, `firestore.rules`, `firestore.indexes.json`)
- **AI**: Google `@google/genai` (`gemini-4-hydrogen`)
- **Testing**: Vitest, React Testing Library, Playwright

## Local Setup

1. Clone the repository and install packages:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local` and configure your Firebase Admin, GitHub OAuth, encryption, Gemini, and Cron variables.
3. Deploy Firestore rules and indexes:
   ```bash
   firebase deploy --only firestore:rules,firestore:indexes
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```
5. Run automated tests and production build check:
   ```bash
   npm test
   npm run lint
   npm run build
   ```

## Documentation

- [Architecture Overview](docs/architecture.md)
- [Cloud Firestore Database Guide](docs/database.md)
- [Public API & SVG Reference](docs/api.md)
- [Security Checklist](docs/security.md)
- [Vercel Deployment Guide](docs/deployment.md)
