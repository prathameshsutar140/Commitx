# CommitX Architecture

## System Layers

1. **Presentation & App Router (`app/`)**: Server Components load normalized analytics via `lib/services/workspace-service.ts`, passing serialized data to interactive Client Components (`components/`).
2. **Authentication (`lib/auth/auth.ts`)**: Auth.js v5 with GitHub OAuth handles primary authentication, paired with an iframe-safe popup bridge (`/api/auth/github/popup-url` + `/api/auth/github/callback`) for embedded preview contexts.
3. **Database (`lib/firebase/admin.ts`)**: Server-side Cloud Firestore access via `firebase-admin` across 18 collections. Client SDK (`lib/firebase/client.ts`) is limited to connectivity checks (`testConnection`) and strictly locked down by `firestore.rules`.
4. **GitHub Synchronization (`features/github/`)**: Paginated REST + GraphQL client fetches profile, repositories, language bytes, contribution calendar, and public events. Deterministic document IDs and batched writes prevent duplicate records.
5. **Analytics & SVG Engines (`features/analytics/`, `features/svg-generator/`)**: Pure deterministic streak, Coding DNA, Activity Index, and XML-escaped SVG generators shared by dashboard views, `/api/*` SVG routes, and `/api/v1/*` JSON endpoints.
6. **Gemini AI (`features/ai-insights/`)**: Server-side `@google/genai` integration summarizing strictly sanitized metrics.
