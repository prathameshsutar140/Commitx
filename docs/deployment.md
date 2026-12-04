# Deployment Guide (Firebase Cloud Firestore + Vercel)

## 1. Firebase Setup

1. Create or select a Firebase project in the Firebase Console and enable **Cloud Firestore**.
2. Deploy `firestore.rules` and `firestore.indexes.json` from this repository:
   ```bash
   firebase deploy --only firestore:rules,firestore:indexes
   ```
3. Generate a Firebase Service Account key (IAM & Admin -> Service Accounts) and record `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, and `FIREBASE_PRIVATE_KEY`.

## 2. GitHub OAuth App

1. Open GitHub Developer Settings (`https://github.com/settings/developers`) -> **New OAuth App**.
2. Set Authorization callback URLs:
   - Standard Auth.js callback: `https://YOUR_DOMAIN/api/auth/callback/github`
   - Iframe-safe callback: `https://YOUR_DOMAIN/api/auth/github/callback`
3. Record `AUTH_GITHUB_ID` and `AUTH_GITHUB_SECRET`.

## 3. Vercel Configuration

Set all environment variables from `.env.example` in Vercel Project Settings:
- `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`
- `AUTH_SECRET`, `AUTH_GITHUB_ID`, `AUTH_GITHUB_SECRET`
- `GITHUB_TOKEN_ENCRYPTION_KEY` (`openssl rand -hex 32`)
- `GEMINI_API_KEY`, `CRON_SECRET`, `APP_URL`

`vercel.json` configures daily scheduled synchronization at `03:00 UTC` via `/api/cron/sync`.
