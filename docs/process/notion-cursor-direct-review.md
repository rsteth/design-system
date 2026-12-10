# Notion and Cursor direct-site review · 2026-11-08

## What was checked

The public homepages at https://www.notion.com/ and https://cursor.com/ were inspected in a desktop Chrome window using the accessibility tree and a window screenshot. The screenshot image size was 2940 × 1670 pixels including browser chrome. CSS viewport dimensions and device pixel ratio were not available. The pages were not signed into, and no brand assets or site implementation were copied.

## Findings and bounded corrections

- Notion's observed hero was white, with dark text, blue primary actions and a pale-blue secondary action. The pinned secondary source instead reports purple primary `#5645d4`. That is a dated mismatch in scope or version, not enough evidence to invent a replacement hex value.
- The Notion `button-on-dark` and `button-secondary-on-dark` recipes were displayed on white. The white fill lost its boundary and white text on transparent became invisible. A hash-locked, explicit preview-context configuration now uses the historical source's `colors.brand-navy` for those two stages and `colors.on-dark` for authored wrapper labels/focus. Every sample declaration remains unchanged. The ordinary `button-dark` is deliberately unaffected.
- Cursor opened with a warm near-black canvas and off-white pill download actions, unlike the pinned light canvas and orange accent. Theme controls were present, but the active preference and light-mode rendition were not measured. No token replacement is justified.

The two sheets now show a concise snapshot notice linking to separate dated evidence. These observations are not official design tokens. No new current-site specimens are manufactured from qualitative pixels. All imported raw documents, analyses and source hashes stay unchanged.

## Where it lives

Sources and limitations are recorded in `registry/reference-supplements.json`; the authored context lives in `tooling/reference-preview-contexts.json` and exact source lines appear in generated evidence. Historical recipe ordering is preserved.

## Verification

Run `npm run references:import`, `npm run check`, and the local-only browser regression:
`PLAYWRIGHT_MODULE=<path to playwright/index.mjs> PLAYWRIGHT_CHANNEL=chrome node tests/workbench/reference-preview-context.browser.mjs`.

The browser regression serves the repository from an isolated local HTTP server and blocks external network requests. It compares the Notion sheet before the correction (from the public commit preceding it) with the current sheet, on desktop and mobile, checking computed stage/foreground contrast, retained recipe declarations, a visible keyboard-focus outline, local action feedback and dated-evidence navigation. Its screenshots and results are written under ignored `review/notion-preview-context/`.

Homepage screenshots were inspected but not persisted as repository files. Exact current-site colors, responsive layouts, font metrics and interactive variants still need measured evidence. Existing unresolved source ambiguities remain unresolved.
