import { useEffect, useMemo, useState } from "react";
import Markdown from "markdown-to-jsx";
import { Link } from "react-router-dom";
import { resolveStaticPath, STATIC_ROOT, DOCS_ROUTE } from "../util/staticDocPath";

const NOT_FOUND = "Not yet implemented";

const imgStyle = { maxWidth: "100%", height: "auto", display: "block", margin: "0.5rem auto" };

/*
    Links and image sources in pbot-static markdown are resolved the way GitHub resolves
    them (relative to the document's own folder), so authors can use plain relative links.
    Markdown targets stay in the app (/docs/...); anything else points at the static file.
    markdown-to-jsx applies these overrides to raw HTML <a>/<img> tags as well.
*/
const makeOverrides = (docPath) => {
    const StaticLink = ({ href, children, ...rest }) => {
        const r = resolveStaticPath(href, docPath);
        if (!r) {
            return <a href={href} {...rest}>{children}</a>;
        }
        if (r.isMarkdown) {
            return <Link to={DOCS_ROUTE + r.path + r.hash} {...rest}>{children}</Link>;
        }
        return (
            <a href={STATIC_ROOT + r.path + r.search + r.hash} target="_blank" rel="noopener noreferrer" {...rest}>
                {children}
            </a>
        );
    };

    const StaticImg = ({ src, style, alt = "", ...rest }) => {
        const r = resolveStaticPath(src, docPath);
        const resolvedSrc = r ? STATIC_ROOT + r.path + r.search : src;
        return <img src={resolvedSrc} alt={alt} style={{ ...imgStyle, ...style }} {...rest} />;
    };

    return { a: { component: StaticLink }, img: { component: StaticImg } };
};

const MDElement = (props) => {
    const [content, setContent] = useState(props.children ? props.children : "");
    const overrides = useMemo(() => makeOverrides(props.path || ""), [props.path]);

    useEffect(() => {
        if (!props.path) return;
        let cancelled = false; // ignore responses for a path we've since navigated away from
        setContent("");
        fetch(STATIC_ROOT + props.path)
            .then((res) => {
                // Unknown paths fall back to the SPA's index.html with a 200, so treat HTML as not found.
                const type = res.headers.get("content-type") || "";
                if (res.ok && !type.includes("text/html")) {
                    return res.text();
                } else {
                    return NOT_FOUND;
                }
            })
            .catch(() => NOT_FOUND)
            .then((text) => {
                if (!cancelled) setContent(text);
            });
        return () => {
            cancelled = true;
        };
    }, [props.path]);

    return (
        <div align="left" className="md-wrapper">
        <Markdown options={{ overrides }}>
            {content}
        </Markdown>
        </div>
    );
};

export default MDElement;
