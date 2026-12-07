## 1. Path resolution helper

- [x] 1.1 Add a pure `resolveStaticPath(target, docPath)` helper (in `MDElement.js` or `src/util`). It returns `null` for scheme, `//`, `#`, empty, or `/pbot-static/...` targets. Otherwise it returns `{ path, search, hash }`, relative to the pbot-static root: `/`-prefixed targets resolve from the root, and others resolve from `docPath`'s directory, normalized with `URL`.
- [x] 1.2 Add Jest unit tests covering each row of the design's resolution table and the spec scenarios: sibling `.md`, sibling PDF, root-relative `/HowTo/ProTips.md`, `../` traversal, `#fragment` preserved, `https:`/`mailto:` unchanged, and `/pbot-static/...` unchanged.

## 2. MDElement rendering

- [x] 2.1 Add an `a` override. Resolved `.md` → `react-router-dom` `<Link to="/docs/<path><hash>">`. Other resolved files → `<a href="/pbot-static/<path>" target="_blank" rel="noopener noreferrer">`. Unresolved → plain `<a>` with the original props.
- [x] 2.2 Replace the `img` props-only override with a component that resolves `src` the same way (no `.md` branch) and keeps the existing responsive style, merged with any incoming `style`.
- [x] 2.3 Change the fetch `useEffect` to depend on `props.path`. Reset content on path change, and ignore stale responses with a cancel flag.
- [x] 2.4 Treat a `text/html` response (SPA fallback) as not found, and show "Not yet implemented".

## 3. Routing

- [x] 3.1 Create `src/components/DocPage.js`, which renders `<MDElement path={useParams()["*"]}/>`.
- [x] 3.2 Add `{ path: "docs/*", element: <DocPage/> }` to `App`'s children in `src/index.js`.
- [x] 3.3 Move the `/howto/<topic>` routes and the legacy `*.md` / `/HowTo/*.md` redirect routes from the top level into `App`'s children, unchanged.

## 4. Verification

- [x] 4.1 `npm test -- --watchAll=false` passes, including the new resolver tests.
- [x] 4.2 Manual check in `npm start`:
  - On `/howto`, the PDF link opens `/pbot-static/HowTo/PBotUserGuide_4-23.pdf`.
  - `.md` links navigate client-side to `/docs/HowTo/...` with the header and footer shown, and the content updates on each click.
  - `/resources` links to ProTips and PublishedData work.
  - `/howto/register` and `/Register.md` render framed.
  - `/docs/HowTo/Nope.md` shows the placeholder.
  - Images on `/about` still load.
