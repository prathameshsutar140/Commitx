# Cloud Firestore Database Guide

CommitX uses **Google Firebase Cloud Firestore** across 18 normalized collections defined in `firebase-blueprint.json` and indexed in `firestore.indexes.json`.

## Collections

- `users`: Authenticated CommitX user records (`gh_<githubId>`).
- `developerProfiles`: Publicly addressable developer summaries keyed by lowercase GitHub username.
- `githubConnections`: Server-only AES-256-GCM encrypted GitHub OAuth access tokens (`encryptedAccessToken`, `iv`, `authTag`).
- `repositories`: Normalized GitHub repository metadata keyed deterministically by `<userId>_<githubRepoId>`.
- `repositoryLanguages`: Byte-level language breakdown per repository.
- `contributionSnapshots`: Annual contribution totals and streak snapshots (`<userId>_<year>`).
- `contributionDays`: Daily calendar counts (`<userId>_<YYYY-MM-DD>`).
- `activityEvents`: Deduplicated chronological events (`<userId>_evt_<eventId>`).
- `developerMetrics`: Cached aggregate stats and CommitX Activity Index.
- `achievements`: Global 12-badge catalog.
- `userAchievements`: Deduplicated unlocked badges (`<userId>_<achievementId>`).
- `aiInsights`: Persisted Gemini analysis reports.
- `generatedCards`: SVG render metadata.
- `cardConfigurations`: Saved README Studio presets.
- `syncJobs`: Sync execution logs and error records.
- `apiKeys`: SHA-256 hashed developer API keys.
- `auditLogs`: Security audit log trail.
- `userPrivacySettings`: Owner visibility and AI opt-in flags.

## Deploying Rules & Indexes

```bash
firebase deploy --only firestore:rules,firestore:indexes
```
