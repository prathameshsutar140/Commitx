# Security Policy

## Reporting a Vulnerability

Please do not open public GitHub issues for security vulnerabilities involving OAuth token handling, Cloud Firestore rules, API key verification, or SVG XSS vectors. Report findings privately to the repository maintainers with reproduction details.

## Core Security Controls

- **OAuth Token Encryption**: GitHub OAuth tokens are encrypted at rest with AES-256-GCM (`GITHUB_TOKEN_ENCRYPTION_KEY`) before persisting to `githubConnections`.
- **Cloud Firestore Isolation**: Server-only collections deny all direct browser SDK reads and writes in `firestore.rules`. All authenticated reads/writes flow through Next.js API routes using Firebase Admin SDK.
- **API Key Storage**: Public API v1 keys are hashed using SHA-256; plaintext secrets are returned once upon creation.
- **SVG Injection Protection**: Dynamic README SVG cards escape all XML entities and disallow `<script>` elements or untrusted external resources.
