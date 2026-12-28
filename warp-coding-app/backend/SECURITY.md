# Backend security and usage

## What this server does

The service accepts journal content at `POST /webhook/journal`, selects a configured archetype, formats the content for its target platform, and forwards it to the matching Pipedream webhook. The configured routes cover TikTok, Threads, LinkedIn, and X/Twitter. The `/health` endpoint reports whether the process is responding.

This is a content-formatting and publishing relay, not a journal database, scheduler, moderation system, or social-media API integration by itself. The current webhook publishes immediately; add a review/approval step before enabling it for unattended production use.

## Required configuration

Set these as environment variables or in a local `.env` file that is excluded from version control:

- `WEBHOOK_SECRET`: at least 32 random bytes, used as the bearer credential for `POST /webhook/journal`. Generate one with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`.
- `CORS_ORIGINS`: comma-separated exact origins allowed to make browser requests, such as `https://app.example.com`. Leave unset if browser access is not needed.
- `PIPEDREAM_API_KEY` and the relevant `PIPEDREAM_TIKTOK_WEBHOOK`, `PIPEDREAM_THREADS_WEBHOOK`, `PIPEDREAM_LINKEDIN_WEBHOOK`, or `PIPEDREAM_TWITTER_WEBHOOK` values for the platforms you use. Webhook URLs must use HTTPS.

Send the bearer credential as `Authorization: Bearer <WEBHOOK_SECRET>`. Do not put credentials in URLs, source control, client-side code, or logs. Store production credentials in the hosting platform's secret manager and use the minimum permissions supported by each integration.

## Deployment notes

- Put the service behind HTTPS and a maintained reverse proxy or hosting platform. CORS is not authentication; callers still need the bearer credential.
- The built-in rate limiter uses process-local memory. In a multi-instance deployment, apply a shared rate limit at the gateway or configure a shared limiter store.
- Restrict inbound network access to expected callers where practical, monitor publishing failures, and use platform-side permissions and revocation controls.
- The webhook rejects oversized bodies, limits content length, and does not return upstream exception details. Keep dependencies updated and run the test suite before deploying changes.
