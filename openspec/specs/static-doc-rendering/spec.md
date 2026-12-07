# static-doc-rendering Specification

## Purpose
Define how pbot-static markdown documents are routed and framed in the client, and how their links and image sources resolve (GitHub-style, relative to the document's folder) so any static file is reachable without per-file routes.
## Requirements
### Requirement: Generic static document route
The client SHALL serve any markdown file under `pbot-static` at `/docs/<path>`, where `<path>` is the file's path relative to the pbot-static root. The page SHALL render inside the `App` frame, with the site header and footer.

#### Scenario: Render a doc by path
- **WHEN** the user navigates to `/docs/HowTo/Register.md`
- **THEN** the client fetches `/pbot-static/HowTo/Register.md` and renders it as markdown between the site header and footer

#### Scenario: Missing doc
- **WHEN** the user navigates to `/docs/HowTo/DoesNotExist.md` and the server responds with a non-OK status or with an HTML page (SPA fallback)
- **THEN** the client shows the "Not yet implemented" placeholder instead of the fetched body

### Requirement: Relative links resolve against the document's folder
When rendering a pbot-static markdown document, the client SHALL resolve each relative link target against the directory that contains that document, matching GitHub's behavior. Paths with `.` and `..` segments SHALL be normalized. A target beginning with `/` (but not `/pbot-static/`) SHALL resolve against the pbot-static root.

#### Scenario: Sibling markdown link
- **WHEN** `HowTo/LandingPage.md` contains `[Register](Register.md)` and the user clicks it
- **THEN** the client navigates to `/docs/HowTo/Register.md` without a full page reload

#### Scenario: Sibling non-markdown file
- **WHEN** `HowTo/LandingPage.md` contains `[here](PBotUserGuide_4-23.pdf)` and the user clicks it
- **THEN** the browser opens `/pbot-static/HowTo/PBotUserGuide_4-23.pdf` in a new tab

#### Scenario: Root-relative markdown link
- **WHEN** `Resources/Resources.md` contains a link to `/HowTo/ProTips.md` and the user clicks it
- **THEN** the client navigates to `/docs/HowTo/ProTips.md`

#### Scenario: Parent-directory link
- **WHEN** `About/Overview/Overview.md` contains a link to `../OurTeam/OurTeam.md`
- **THEN** the link targets `/docs/About/OurTeam/OurTeam.md`

#### Scenario: Fragment on a markdown link is preserved
- **WHEN** a document links to `Explore.md#filters`
- **THEN** the link targets `/docs/HowTo/Explore.md#filters`

### Requirement: Non-resolvable links are left unchanged
The client SHALL NOT rewrite link or image targets that have a URL scheme (for example `http:`, `https:`, `mailto:`), that are protocol-relative (`//`), that are in-page fragments (`#...`), or that already begin with `/pbot-static/`.

#### Scenario: External and mailto links
- **WHEN** a document contains `[site](https://example.org)` or `[email](mailto:someone@example.org)`
- **THEN** the rendered link `href` equals the original target

#### Scenario: Existing absolute static image
- **WHEN** a document contains `<img src="/pbot-static/HowTo/NodeDiagram.png">`
- **THEN** the image loads from `/pbot-static/HowTo/NodeDiagram.png`

### Requirement: Relative image sources resolve against the document's folder
The client SHALL resolve relative image sources, in both markdown image syntax and raw HTML `<img>` tags, with the same rules as links. It SHALL load them from `/pbot-static/<resolved path>`. Images SHALL keep the existing responsive styling.

#### Scenario: Relative image
- **WHEN** `HowTo/LandingPage.md` contains `![diagram](NodeDiagram.png)`
- **THEN** the image loads from `/pbot-static/HowTo/NodeDiagram.png` and is constrained to the container width

### Requirement: Document view refreshes on path change
A rendered document SHALL refetch and re-render when its document path changes, even if the same route element is reused. A response for a previously requested path SHALL NOT replace the content for the current path.

#### Scenario: Navigate between docs
- **WHEN** the user is on `/docs/HowTo/LandingPage.md` and clicks a link to `Register.md`
- **THEN** the page shows the contents of `HowTo/Register.md`, not the landing page

### Requirement: Existing doc URLs remain framed and working
The existing `/howto/<topic>` routes and the legacy `*.md` redirect routes SHALL continue to work and SHALL render inside the `App` frame, with the site header and footer.

#### Scenario: Pretty how-to URL
- **WHEN** the user navigates to `/howto/register`
- **THEN** `HowTo/Register.md` renders between the site header and footer

#### Scenario: Legacy redirect
- **WHEN** the user navigates to `/Register.md`
- **THEN** the client redirects to `/howto/register` and renders it between the site header and footer
