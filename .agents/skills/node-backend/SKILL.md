---
name: node-backend
description: Guidance for maintaining and testing the Warp Coding App Node.js and Express backend.
---

# Node Backend

## Environment discovery

Read `warp-coding-app/backend/package.json` before changing or running the backend. It defines the CommonJS entry point, supported Node versions, and available scripts. Run commands from `warp-coding-app/backend`; install dependencies there because the repository has no root Node package manifest or backend lockfile.

## Development and tests

- Start locally with `npm start`; use `npm run dev` only when nodemon is installed.
- Run the regression suite with `npm test` (Jest). Add tests alongside the existing `webhook.test.js` conventions.
- Mock `postToPlatform` and other external integrations. Tests must not publish real content or require platform credentials.
- Run `npm run lint` only if its ESLint configuration is present and valid; report a missing or broken configuration rather than masking it.
- Keep request validation, authentication, rate limiting, and error responses consistent with existing webhook behavior.

Never read or print `.env` contents. Use placeholder values in examples and ensure secrets remain server-side.
