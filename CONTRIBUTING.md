# Contributing to CommitX

We welcome contributions that improve data accuracy, security, accessibility, and developer analytics clarity.

## Getting Started

1. Fork the repository and create a feature branch.
2. Copy `.env.example` to `.env.local` and configure local Firebase, Auth.js, and GitHub OAuth credentials.
3. Install dependencies with `npm install`.
4. Run unit and integration tests via `npm test`.
5. Run linting and production build verification via `npm run lint && npm run build`.

## Code & Accuracy Standards

- Never fabricate GitHub analytics or equate commits with all contributions.
- Keep all OAuth secrets, Firebase Admin credentials, encryption keys, and Gemini API keys strictly server-side.
- Ensure all SVG card changes remain XML-escaped and script-free.
