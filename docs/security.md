# CommitX Security Checklist

- [x] Server-only secrets (`FIREBASE_PRIVATE_KEY`, `AUTH_SECRET`, `AUTH_GITHUB_SECRET`, `GITHUB_TOKEN_ENCRYPTION_KEY`, `GEMINI_API_KEY`, `CRON_SECRET`) kept out of `NEXT_PUBLIC_*`.
- [x] GitHub OAuth access tokens encrypted at rest via AES-256-GCM (`lib/security/encryption.ts`).
- [x] Least-privilege default GitHub scope (`read:user user:email`); private repos strictly opt-in.
- [x] Firestore rules deny all direct client reads/writes on private/sensitive collections (`allow read, write: if false;`) and disable collection listing on `developerProfiles`.
- [x] API keys stored strictly as SHA-256 hashes; secrets shown once on creation.
- [x] SVG rendering escapes all XML characters and disallows `<script>` tags or external `<image>` fetches.
- [x] Cron endpoint protected by timing-safe comparison against `CRON_SECRET`.
- [x] Full account deletion removes all user documents across every Firestore collection in atomic batches.
