---
name: static-frontend
description: Guidance for adapting and validating the Warp Coding App's framework-free browser dashboard.
---

# Static Frontend

Inspect `warp-coding-app/frontend/package.json` and the existing HTML, CSS, and JavaScript first. The dashboard is currently a static site; do not add a framework or build system for a small change.

- Use the existing browser-native patterns and preserve accessibility, responsive behavior, and graceful failure states.
- Keep API URLs and request/response shapes aligned with the backend implementation and documentation.
- Never put API tokens or server secrets in browser code.
- Use the existing `npm run dev` command from the frontend directory to serve the site when manual browser verification is appropriate. The `build` script currently only reports that no build process is needed; do not describe it as a production build.
- Since no automated frontend test is currently configured, report that limitation honestly and use focused static checks or browser verification only when available.
