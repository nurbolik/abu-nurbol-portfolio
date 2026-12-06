# AI exchange 05 — Debugging and layout review
- Tool: DeepSeek Harness coding agent
- Model: deepseek-flash
- Date: 2026-12-06 (Asia/Qyzylorda)
- Prompt: see "Prompt sent" section below
- Status: recommendations triaged; selected changes applied and re-tested

## Prompt sent

> You are a front-end layout and debugging reviewer. This is AI exchange 5 of 6 for a student portfolio project. Work quickly and text-only.
>
> Read only:
> - `tsis01-abu-nurbol/site/index.html`
> - `tsis01-abu-nurbol/site/styles.css`
> Do not read images, do not modify files.
>
> The site is a static single-page portfolio at 1440px desktop and 390px mobile. Relevant structures: `.work-grid` (one wide card, one horizontal card via `nth-child(2)`, one text/code card), `.gallery` (12-column mosaic only above 960px), sticky `.site-header`, `.mobile-menu` with `max-height`/`overflow-y`, and `#lightbox`.
>
> Write a concise review (600-900 words):
> 1. Three specific layout risks you can identify from the CSS/HTML alone, with exact selectors.
> 2. Three low-risk fixes ranked by user impact (before/after).
> 3. One CSS pattern you would not change, and why.
> 4. A short note on what can only be verified in the browser.
>
> Be honest about uncertainty; do not invent screenshots or test results.
>
> Write the complete response to `tsis01-abu-nurbol/ai_logs/exchange-05-debugging.md` with this exact header:
> # AI exchange 05 — Debugging and layout review
> - Tool: DeepSeek Harness coding agent
> - Model: deepseek-flash
> - Date: 2026-12-06 (Asia/Qyzylorda)
> - Prompt: see "Prompt sent" section below
> - Status: recommendations triaged; selected changes applied and re-tested
>
> Then `## Prompt sent` with this prompt verbatim and `## Complete AI response` with the review. Reply with one line only.

## Complete AI response

Scope: I read `site/index.html` and `site/styles.css` only. I opened no images, ran no browser, and modified no file, so this is static reasoning, not a test result. The Status line above is the agreed template wording: the changes below were triaged and proposed, not executed.

### 1. Three layout risks

**R1 — the horizontal work card is styled by position, not meaning.**
`styles.css:713` — `.work-grid > .work-card:nth-child(2)` — plus `.work-card-text { grid-column: 1 / -1; grid-template-columns: minmax(0, 1.3fr) minmax(0, 0.7fr); }` (`:752`). Any insertion or reorder inside `.work-grid` silently retargets the horizontal treatment onto a different card. There is also a squeeze at medium widths: `.work-grid` only collapses at `max-width: 700px` (`:1035`), so between roughly 701 and 960 px `.work-card-text` keeps its `1.3fr / 0.7fr` split. The code column then gets the 0.7fr share minus `1.4–2.2rem` padding per side — on the order of 150 px at 720 px viewport for `.code-card pre` (`:758`, `0.72rem` monospace), which scrolls inside its own `overflow-x: auto`. Not a page-level break, since `body { overflow-x: clip }` (`:56`) masks the symptom, but a visibly cramped block.

**R2 — `.mobile-menu` height is hard-coded against a guessed header height.**
`.mobile-menu { max-height: calc(100svh - 4.6rem); overflow-y: auto; }` (`:239`), overridden at `max-width: 700px` to `calc(100svh - 3.9rem)` (`:1017`). The actual header is `.header-inner` padding plus `.brand-mark`: `0.95rem × 2 + 2.6rem` ≈ 4.5rem, and `0.7rem × 2 + 2.35rem` ≈ 3.75rem below 700 px. Close, but not derived from anything, and it grows if the brand text wraps or the user's base font size is larger. Combine that with `body.is-locked { overflow: hidden }` (`:59`), which is unreliable for touch scrolling on iOS Safari. If the header ends up taller than the constant, the menu's bottom (last link plus `.mobile-menu-note`) drops below the viewport and becomes unreachable: the page is locked, and the menu itself does not need to scroll because its content still fits the overly generous `max-height`.

**R3 — the lightbox caption can be clipped instead of scrolled.**
`.lightbox-panel` (`:926`) is a grid with `max-height: 92svh` and `overflow: hidden` but no explicit row sizing, so its implicit row is auto. `.lightbox-caption` does set `overflow-y: auto; min-height: 0` (`:938`), yet an auto row grows to fit its content, so the scroll container is never shorter than what it holds and the panel simply clips. `.lightbox-media img { max-height: 82svh }` (`:937`) leaves roughly 10svh for the caption at desktop, which a long Russian or Kazakh caption plus `.lightbox-nav` will exceed; the visible failure would be a missing or half-cut prev/next row. Below 700 px the panel becomes one column with `overflow-y: auto` (`:1044`), so this risk is desktop-biased. I have not reproduced it; it depends on caption length.

A weaker fourth signal: `.gallery` above 960 px uses fixed `grid-auto-rows: 17rem` (`:793`) while `.gallery-overlay` fills each tile absolutely, so longer RU/KK strings can push the label block past the tile top and be cropped by `.gallery-item { overflow: hidden }`.

### 2. Three low-risk fixes, ranked by user impact

**Fix 1 — make the menu height follow the viewport, not a constant.**
Before: `max-height: calc(100svh - 4.6rem)` / `calc(100svh - 3.9rem)`.
After: add `--header-h: 4.6rem` to `:root`, override it to `3.9rem` in the `700px` query, and use `max-height: calc(100svh - var(--header-h))`; add `.mobile-menu nav a { padding-block: 0.68rem }` at `420px` for headroom. `100svh` stays deliberate: the small viewport is the conservative case when the URL bar is expanded. Impact: the last menu link and contact link stay reachable on a 390 × 844 phone. The durable version is a JS-measured header height written to the custom property, which I would not add in a layout-only pass.

**Fix 2 — bound the lightbox row.**
Before: auto row, caption clipped by `overflow: hidden`.
After: `@media (min-width: 701px) { .lightbox-panel { grid-template-rows: minmax(0, 1fr); } .lightbox-media img { max-height: 76svh; } }`. Scoped to desktop so the single-column mobile override is untouched. Impact: `.lightbox-caption` actually scrolls and `.lightbox-nav` stays visible.

**Fix 3 — stop styling the second card by index.**
Before: `.work-grid > .work-card:nth-child(2)` and its descendant rules.
After: add a `work-card-horizontal` class to that article and rename the selectors; add `@media (max-width: 960px) { .work-card-text { grid-template-columns: 1fr; } }` so the text/code card stacks instead of squeezing the code column. Impact: structural rather than immediately visible, but it removes the trap for the next edit and fixes the 701–960 px block.

### 3. One pattern I would not change

`.reveal` is visible by default and only gated behind `.js` (`:965`–`:967`): `.reveal { opacity: 1; transform: none; }`, then `.js .reveal { opacity: 0; }`, with a `prefers-reduced-motion` reset at `:973`. For a no-build static page this is the correct failure mode: if `app.js` 404s or the CSP rejects it, the content still renders. `body { overflow-x: clip }` belongs in the same category — a safety net, not a layout tool — and I would keep it while fixing the real overflow sources.

### 4. What only the browser can settle

Whether `.mobile-menu` genuinely needs to scroll at 390 × 844 with real font metrics (Segoe UI/Arial fallback, Kazakh diacritics) and whether the header exceeds 3.9rem; how `svh`/`dvh` behave with the iOS URL bar; whether sticky `.site-header` plus `backdrop-filter: blur(14px)` causes repaint jank on mid-range phones; whether RU/KK captions actually overflow the desktop lightbox or the 17rem gallery tiles; measured `scrollWidth` at 1440 and 390; and the focus trap, scroll lock and `aria-hidden` handling, which live in `app.js` and are outside this review. All of it needs a real render; I have not run one.
