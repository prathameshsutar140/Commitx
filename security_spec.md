# CommitX Firestore Security Specification

## 1. Data Invariants

1. **Server-Side Authority**: CommitX uses Auth.js (GitHub OAuth) as its primary authentication system and accesses Firestore through the Firebase Admin SDK in server-side routes and server components.
2. **Encrypted Token Isolation**: `githubConnections` stores AES-256-GCM encrypted GitHub OAuth tokens (`encryptedAccessToken`, `iv`, `authTag`). Client SDK reads and writes are unconditionally denied.
3. **Public Profile Boundary**: `developerProfiles` may only be read via single-document `get` when `resource.data.isPublic == true`. Collection-wide `list` queries are denied to prevent enumeration scraping.
4. **Private Repository Protection**: `repositories`, `repositoryLanguages`, `activityEvents`, `aiInsights`, `apiKeys`, `auditLogs`, `syncJobs`, and `userPrivacySettings` are strictly private to server-side Admin SDK enforcement and denied to direct browser clients.
5. **Valid Path IDs**: All document IDs accessed via `get` must match `^[a-zA-Z0-9_\-]+$` with length `<= 128`.

## 2. Adversarial "Dirty Dozen" Payloads

1. Direct client read of `/githubConnections/{userId}` attempting to exfiltrate encrypted OAuth token metadata -> **PERMISSION_DENIED**
2. Direct client write to `/users/{userId}` attempting to escalate `role: "admin"` -> **PERMISSION_DENIED**
3. Direct client `list` query on `/developerProfiles` attempting to enumerate all registered developers -> **PERMISSION_DENIED**
4. Direct client `get` on `/developerProfiles/{username}` where `isPublic == false` -> **PERMISSION_DENIED**
5. Direct client read of `/apiKeys/{keyId}` attempting to inspect `keyHash` -> **PERMISSION_DENIED**
6. Direct client write to `/apiKeys/{keyId}` attempting to forge an active API key -> **PERMISSION_DENIED**
7. Direct client read of `/repositories/{repoId}` attempting to read `isPrivate == true` repos -> **PERMISSION_DENIED**
8. Direct client write to `/userAchievements/{uaId}` attempting to self-award badges -> **PERMISSION_DENIED**
9. Direct client write to `/aiInsights/{insightId}` attempting to inject forged AI analysis -> **PERMISSION_DENIED**
10. Direct client read of `/auditLogs/{logId}` attempting to inspect security logs -> **PERMISSION_DENIED**
11. Direct client write to `/developerProfiles/{username}` with a 2KB oversized ID -> **PERMISSION_DENIED**
12. Direct client delete on `/users/{userId}` bypassing server-side cleanup and token revocation -> **PERMISSION_DENIED**
