import { resolveStaticPath } from "./staticDocPath";

describe("resolveStaticPath", () => {
    const landing = "HowTo/LandingPage.md";

    test("sibling markdown resolves against the document folder", () => {
        expect(resolveStaticPath("Register.md", landing)).toEqual({
            path: "HowTo/Register.md", search: "", hash: "", isMarkdown: true,
        });
    });

    test("sibling non-markdown file resolves against the document folder", () => {
        expect(resolveStaticPath("PBotUserGuide_4-23.pdf", landing)).toEqual({
            path: "HowTo/PBotUserGuide_4-23.pdf", search: "", hash: "", isMarkdown: false,
        });
    });

    test("root-relative target resolves from the pbot-static root", () => {
        expect(resolveStaticPath("/HowTo/ProTips.md", "Resources/Resources.md").path).toBe("HowTo/ProTips.md");
    });

    test("parent-directory traversal is normalized", () => {
        expect(resolveStaticPath("../OurTeam/OurTeam.md", "About/Overview/Overview.md").path)
            .toBe("About/OurTeam/OurTeam.md");
    });

    test("traversal cannot climb above the root", () => {
        expect(resolveStaticPath("../../../x.md", "HowTo/LandingPage.md").path).toBe("x.md");
    });

    test("fragment is preserved", () => {
        const r = resolveStaticPath("Explore.md#filters", landing);
        expect(r.path).toBe("HowTo/Explore.md");
        expect(r.hash).toBe("#filters");
    });

    test("markdown detection is case-insensitive", () => {
        expect(resolveStaticPath("README.MD", landing).isMarkdown).toBe(true);
    });

    test("document at the root resolves siblings at the root", () => {
        expect(resolveStaticPath("README.md", "Index.md").path).toBe("README.md");
    });

    test("encoded characters are decoded", () => {
        expect(resolveStaticPath("My%20Guide.pdf", landing).path).toBe("HowTo/My Guide.pdf");
    });

    test.each([
        "https://example.org",
        "http://example.org/a.md",
        "mailto:someone@example.org",
        "//cdn.example.org/x.png",
        "#section",
        "",
        "/pbot-static/HowTo/NodeDiagram.png",
    ])("leaves %p unchanged", (target) => {
        expect(resolveStaticPath(target, landing)).toBeNull();
    });

    test("non-string target is left unchanged", () => {
        expect(resolveStaticPath(undefined, landing)).toBeNull();
    });
});
