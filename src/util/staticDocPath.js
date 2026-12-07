/*
    Resolves link/image targets found in pbot-static markdown the way GitHub does:
    relative to the folder of the document being rendered, with a leading "/" meaning
    the pbot-static root. See openspec/specs/static-doc-rendering.

    Returns null when the target should be left untouched (external, mailto:, in-page
    "#..." fragments, protocol-relative, empty, or already an absolute /pbot-static/ URL).
    Otherwise returns { path, search, hash, isMarkdown }, where path is relative to the
    pbot-static root (no leading slash).
*/

export const STATIC_ROOT = "/pbot-static/";
export const DOCS_ROUTE = "/docs/";

const SCHEME = /^[a-z][a-z0-9+.-]*:/i;

export const resolveStaticPath = (target, docPath = "") => {
    if (typeof target !== "string") return null;
    const t = target.trim();
    if (t === "" || t.startsWith("#") || t.startsWith("//") || SCHEME.test(t) || t.startsWith(STATIC_ROOT)) {
        return null;
    }

    // Directory of the current document, e.g. "HowTo/LandingPage.md" -> "HowTo/"
    const dir = docPath.includes("/") ? docPath.slice(0, docPath.lastIndexOf("/") + 1) : "";

    // A dummy origin lets URL do the "." / ".." normalization (it clamps at the root),
    // and a leading "/" naturally resolves from the root.
    const url = new URL(t, "http://x/" + dir);

    let path = url.pathname.replace(/^\//, "");
    try {
        path = decodeURIComponent(path);
    } catch (e) {
        // leave malformed escapes as-is
    }
    return {
        path,
        search: url.search,
        hash: url.hash,
        isMarkdown: /\.md$/i.test(path),
    };
};
