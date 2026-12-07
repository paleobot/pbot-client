## Why

Static help content in `public/pbot-static` (from a separate repo) is written and previewed on GitHub, where relative links resolve against each markdown file's own folder. In the client, `MDElement` renders that markdown at app URLs like `/howto`, so relative links resolve against the app URL instead. Today `.md` links work only through ~16 hand-written redirect routes in `src/index.js`. Any other linked file 404s: the "PBot How to Guide" PDF linked from `HowTo/LandingPage.md` is broken in production. Those doc routes are also defined outside `App`, so the pages render without the site header and footer, and every link click reloads the whole app.

## What Changes

- Add a generic `/docs/*` route inside `App`'s children that renders any pbot-static markdown file by path (for example `/docs/HowTo/Register.md`).
- `MDElement` rewrites links and image sources the way GitHub resolves them:
  - Relative paths resolve against the rendered file's directory.
  - A leading `/` means the pbot-static root.
  - `/pbot-static/...`, external, `mailto:`, and in-page `#` links are left unchanged.
- Resolved `.md` links become client-side router links to `/docs/...`, so there is no full page reload. Other resolved files (PDF, images, and so on) point at the real static file under `/pbot-static/`.
- Fix `MDElement` so it refetches when its `path` changes. Without this, navigating between docs on the same route shows stale content.
- Move the existing `/howto/<topic>` routes and the legacy `*.md` redirect routes into `App`'s children, so every static doc page shows the header and footer. The legacy redirects stay for bookmark compatibility.
- No changes to pbot-static content are required.

## Capabilities

### New Capabilities
- `static-doc-rendering`: How pbot-static markdown documents are routed, framed, and how their links and image sources are resolved in the client.

### Modified Capabilities
<!-- none -->

## Impact

- `src/components/MDElement.js`: link/image overrides, path resolution helper, `useEffect` dependency fix.
- New `src/components/DocPage.js` (or similar): reads the route splat and renders `MDElement`.
- `src/index.js`: add the `/docs/*` route; move the doc routes from the top level into `App`'s children.
- All 25 existing `MDElement` usages benefit automatically. Their props are unchanged.
- No server, API, or dependency changes. `markdown-to-jsx` overrides and `react-router-dom`'s `Link` are already available.
