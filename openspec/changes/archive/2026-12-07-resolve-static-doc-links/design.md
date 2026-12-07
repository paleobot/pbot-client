## Context

`public/pbot-static/` is a checkout of a separate content repo (gitignored here). Its markdown is authored and previewed on GitHub. The client renders it with `MDElement`, which fetches `/pbot-static/<path>` and renders it through `markdown-to-jsx`. `MDElement` is used in 25 places, either inside menu pages like `HowToUsePbot` (`/howto`) or directly as a route element.

Current behavior:
- Relative links in rendered markdown resolve against the **app URL**. For example, `PBotUserGuide_4-23.pdf` on `/howto` becomes `/PBotUserGuide_4-23.pdf`.
- `.md` links work only through hand-written redirect routes in `src/index.js` (`Register.md` → `/howto/register`, `/HowTo/ProTips.md` → `/howto/protips`, …). Each target route renders `<MDElement path="HowTo/X.md"/>`.
- Non-`.md` links (the user-guide PDF) have no route and 404.
- The doc routes are top-level, outside `App`, so they render without the header and footer. Clicking any link is a full page load.
- Images use absolute `/pbot-static/...` sources. These work in the app but not on GitHub.
- `MDElement`'s fetch `useEffect` has `[]` dependencies, so it never refetches when `path` changes.

## Goals / Non-Goals

**Goals:**
- Links and images in pbot-static markdown resolve the same way in the app as on GitHub. Authors need no special syntax.
- Any file in pbot-static (`.md`, PDF, image, …) is reachable by a relative link with no client code change.
- Navigation between docs is client-side and stays inside the `App` frame.
- Existing URLs (`/howto/<topic>`, legacy `*.md` redirects, menu routes) keep working.

**Non-Goals:**
- Editing pbot-static content. Existing `/pbot-static/...` image paths stay supported.
- Mapping in-app `.md` links back to the pretty `/howto/<topic>` URLs.
- Removing the legacy redirect routes. That can be a later cleanup.

## Decisions

### 1. Generic `/docs/*` route inside `App`
A route `{ path: "docs/*", element: <DocPage/> }` in `App`'s children. `DocPage` reads the splat (`useParams()["*"]`) and renders `<MDElement path={splat}/>`.

*Alternative:* map each `.md` to a pretty route through a lookup table. Rejected because it brings back per-file maintenance, which is the thing we're removing.

### 2. Resolve links in `MDElement` via `markdown-to-jsx` overrides
Add `overrides.a` and `overrides.img`. `markdown-to-jsx` applies overrides to raw HTML tags in the markdown too, so `<img src=...>` and `<a href=...>` are covered. A pure helper, `resolveStaticPath(target, docPath)`, returns either `null` (leave unchanged) or a pbot-static-relative path:

| Input | Result |
|---|---|
| has a scheme (`http:`, `https:`, `mailto:`, …), starts with `//` or `#`, or is empty | unchanged |
| starts with `/pbot-static/` | unchanged (already an absolute static URL) |
| starts with `/` | relative to the pbot-static root (GitHub repo-root semantics) |
| otherwise | relative to the directory of `docPath` |

Normalization (`.`, `..`, query and hash) uses `new URL(target, "http://x/" + dir)` and takes the pathname, search and hash. `..` cannot climb above the root because `URL` clamps it.

Rendering of a resolved link:
- Pathname ends in `.md` (case-insensitive) → `<Link to={"/docs/" + path + hash}>` from `react-router-dom`. Navigation stays client-side.
- Anything else → `<a href={"/pbot-static/" + path} target="_blank" rel="noopener noreferrer">`. PDFs and similar open in a new tab and don't replace the app.

`img`: the same resolution, and a resolved `src` becomes `/pbot-static/<path>`. The existing style override (max-width etc.) is kept and merged with any incoming `style`.

*Alternative:* a `<base href>` or rewriting the markdown text before parsing. Rejected because `<base>` affects the whole SPA, and regex-rewriting markdown is fragile.

### 3. `useEffect([props.path])` in `MDElement`
Required once two docs can share the `/docs/*` element. Also reset `content` while loading, and ignore stale responses (cancel flag) so a fast A→B→A navigation can't show the wrong file.

### 4. Treat SPA-fallback HTML as "not found"
Both the dev server and nginx fall back to `index.html` for unknown paths, so a missing `/pbot-static/foo.md` returns **200 with HTML**. `MDElement` will treat a `text/html` response as not found and show the existing "Not yet implemented" text, instead of rendering the app shell as markdown. This matters more now that `/docs/*` accepts any path.

### 5. Move doc routes into `App`'s children
Move the `/howto/<topic>` routes and the legacy `*.md` / `/HowTo/*.md` redirects from the top level into `App`'s `children`, unchanged. React Router v6 accepts absolute child paths under `/`.

## Risks / Trade-offs

- [The `/docs/...` URLs are less pretty than `/howto/register`] → Acceptable. The menu and legacy URLs still use pretty routes, and this was explicitly declared a non-goal.
- [`App`'s `window.onpopstate` workbench reset now fires on doc pages] → Harmless; doc pages hold no workbench state.
- [Some content may rely on the current app-relative behavior] → The survey of current content found only relative `.md`, one relative PDF, root-relative `/HowTo/*.md`, `/pbot-static/...` images, and `mailto:`/`http` links. All are handled by the resolution table.
- [Opening non-`.md` files in a new tab may not suit every file type] → Simple to change later; PDFs are the only current case.

## Migration Plan

Client-only. Deploy normally; no content or server changes. Rollback is a revert.

## Open Questions

None.
