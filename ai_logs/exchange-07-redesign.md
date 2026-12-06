AI exchange 07 — Iteration 3: visual redesign and modern features
Tool: Claude (claude.ai, Anthropic) — agentic workspace with file, shell and headless-browser tools
Model: Claude Opus 5.5
Date: 2026-12-06, 19:41–20:40 (Asia/Qyzylorda)
Prompt: see "Prompt sent" section below
Status: changes applied to site/; verified with tests/run_checks.py (31/31) and reviewed by the student before submission

## Context supplied with the prompt

The student attached the full v2 submission so the model worked from real context rather than a vague request:
`02_Source.zip` (site, docs, AI logs, evidence), `01_Report.pdf`, `03_AI_Evidence.pdf`, `04_Demo.txt`,
the assignment brief `Lesson_14_-_Software_Engineering_-_TSIS_01.pdf`, and the public preview URL.

## Prompt sent

(verbatim, original language: Russian)

> https://thomson-nissan-reliable-convenience.trycloudflare.com/?lang=ru, нам задали лабку сделать персональный
> профессиональный сайт, имеется у меня скелет сайта, но до профессионализма многого не хватает, цвет, анимация,
> функции более современнее надо, я бы использовал белые и серые цвета чтобы сайт выглядел более современным и
> минималистическим, будешь обновлять эти файлы с процессом так как для сдачи важны

English translation (by the student): "We were assigned a lab to build a personal professional website. I have a
skeleton of the site, but it is far from professional: colour, animation and more modern features are needed. I would
use white and grey colours so the site looks more modern and minimalist. Please update these files along the way,
because they matter for the submission."

## Complete AI response

(The model wrote this change report into the repository itself during the session; it is reproduced unedited.)

### Plan stated by the model

Read the brief, report, AI evidence and source; redesign in a white/grey minimal system; keep every existing
guarantee (trilingual parity, CSP, no-JS fallback, privacy, no build step); add modern features; re-test; update
report, AI evidence, demo file, README and AGENTS.md.

### What the model changed (site/)

| Area | Change | Requirement link |
|---|---|---|
| Visual system | Replaced `styles.css` + `theme-helena.css` (paper/yellow/serif) with one tokenised stylesheet: white `#ffffff`, greys `#f6f6f6`/`#ededed`, near-black text `#0f0f0f`, secondary greys chosen for ≥ 4.5:1. | User request, NFR-06 |
| Dark mode | Neutral grey dark theme via `[data-theme="dark"]`; toggle button with `aria-pressed`; saved in `localStorage` (`sn-portfolio-theme`). `theme-init.js` applies it before first paint because the CSP forbids inline scripts. | NFR-02, NFR-04 |
| Typography | Self-hosted Inter (Regular/Medium/SemiBold), Latin + Cyrillic subset in WOFF (~220 KB total), `font-display: swap`. Kazakh letters (ә ғ қ ң ө ұ ү һ і) render in the same face. | T5 (UTF-8 / Kazakh) |
| Header | Floating "pill" header with glass blur, active-section highlight, 2 px scroll-progress bar, elevation on scroll. | NFR-07 |
| Hero | Large name with rise-in animation, "Open to internships" status pill with pulse, rotating focus phrase (3 phrases × 3 languages, `aria-hidden`, stops under reduced motion), local Almaty time, portrait in a rounded frame (clip-path reveal; kept in full colour after the follow-up below). | FR-01 |
| Content structure | Removed the duplicated "Selected work" teaser and "Snapshots" rows (the same items appear in Work and Beyond). Added a skills/interest marquee (decorative, `aria-hidden`). | NFR-07, maintainability |
| Sections | Bento-style work cards with pointer spotlight, experience timeline that fills while scrolling, hover lift on course cards, dark/light goal cards, staggered reveal animations. | FR-04/05/06 |
| Contact | Large email with a "Copy" button and a localized status toast; the plain `mailto:` link stays primary (this follows the correction recorded in exchange 04). | FR-08 |
| Floating UI | Back-to-top button after one viewport. | NFR-07 |
| Translations | +10 keys (theme, hero focus/rotator, local time, copy/copied/copy-failed) in en/ru/kk; −21 keys made unused by the removed sections. Result: 244 keys per language, identical key sets. | T5, NFR-06 |
| Tests | New `tests/run_checks.py` (Python + Playwright + vendored axe-core): 31 checks, including dark-mode axe runs and a computed contrast sweep. | T6 |

### Verification reported by the model

- 31/31 checks pass on the local release (Chromium 158 headless, Linux).
- axe-core 4.10.2: 0 violations in 8 runs (3 languages × 2 viewports, plus 2 dark-theme runs).
- axe still lists `color-contrast` as *incomplete* on ~50 nodes. Cause investigated: decorative pseudo-elements
  (`.work-card::before` spotlight, timeline `::before/::after`) stop axe from resolving the background. A computed
  contrast sweep (T-16) was added: 190 text nodes per theme, minimum ratio 5.56:1 (light) and 6.54:1 (dark).
- 0 page errors and 0 console errors.

### Defects found during the exchange and fixed

- D-07 — the portrait's KBTU badge was clipped after the entrance animation (`clip-path` applied to the whole figure).
  Fix: animate `clip-path` on `.portrait-frame` only.
- D-08 — the gallery's 12-column mosaic left empty cells (wide tile spanning 8 columns on row 3).
  Fix: 3 + 2 arrangement with the tall tile spanning two rows; 6-column spans below 960 px.
- D-09 — the axe audit could not inject its script because of the site's own CSP (`script-src 'self'`).
  Fix in the test harness only (`bypass_csp=True` for the audit context); the production CSP is unchanged.
- D-10 — the short-viewport menu test measured the Contact position before smooth scrolling finished.
  Fix in the test harness: wait for the scroll to settle.

### Limits stated by the model

- It could not reach the student's InfinityFree account or the Cloudflare tunnel machine; the public preview keeps
  serving v2 until the student replaces the local `site/` folder, and live re-testing must be run by the student.
- The original git history was not in the archive, so a new repository was initialised with the v3 release commit;
  the v2 commit `63f21a75…` is cited as the baseline.
- No human peer test was performed in this exchange either.

## Student evaluation

| Decision | Suggestion | Reason / evidence |
|---|---|---|
| Accepted | White/grey monochrome system with a neutral dark mode | Matches my stated goal; contrast verified by T-16 and axe in both themes. |
| Accepted | Remove the duplicated teaser rows | They repeated Work and Beyond; the page is shorter and every item now has one home. |
| Accepted | Copy-email button with toast, keeping `mailto:` primary | Useful on desktop where no mail client is configured; does not break the no-JS route. |
| Accepted | Self-hosted Inter instead of system fonts | Consistent Kazakh/Russian rendering across devices; OFL licence recorded; no third-party request. |
| Accepted | Light theme as the default, dark mode opt-in | The model kept light as the default instead of following the OS setting, because the brief I gave was "white and grey"; the choice is remembered per visitor. |

The required accepted / corrected / rejected review evidence remains in exchange 04; this exchange is recorded as an
implementation exchange. Any further edits I make to the AI-written copy before submission are my own responsibility.

## Follow-up prompt (same session, 20:09)

(verbatim, Russian; sent with two screenshots: the hero portrait and the "About" section)

> мое фото оставь фиксированным цветным, и на втором фото не надо упоминать про театр и сделай более привлекательным

English translation (by the student): "Keep my photo fixed in colour, and in the second screenshot do not mention the
theatre — and make it more attractive."

### Model response (changes applied)

- Portrait: removed the grayscale filter; the photo is always in colour (gentle zoom on hover only).
- "About" section, all three languages: new heading "Systems thinking, interfaces built for people." /
  «Системное мышление и интерфейсы для людей.» / «Жүйелік ойлау және адамға арналған интерфейстер.»;
  the third paragraph now describes the UNT Center work and the student's own products instead of the theatre role.
- Stats: "1st — school theatre" and "∞ — continuous learning" replaced with verifiable figures from the page itself:
  "4 projects in the portfolio" and "8 completed course areas". The first stat card is dark for emphasis and the
  numbers count up when they scroll into view (skipped under reduced motion).
- New "Toolbox" card with the technologies named in the coursework and projects: Python, Java, C++, SQL, JavaScript,
  HTML & CSS, Unity 6 · C#, Git. No new skill is claimed beyond what the page already states.
- Theatre remains only where the student placed it as a hobby and goal (Beyond, Goals).
- Re-verified: 31/31 checks, axe 0 violations, contrast sweep 198 nodes per theme (min 5.56:1 / 6.54:1).

| Decision | Change | Reason |
|---|---|---|
| Accepted | Colour portrait, theatre removed from About, stack card, new stats | My request; every new figure is countable on the page. |

## Follow-up prompt 2 (same session, 20:17)

(verbatim, Russian; sent with a screenshot of the Beyond gallery)

> думаю можно было поменять эти фотографии на более интересные

English translation (by the student): "I think these pictures could be replaced with more interesting ones."

### Model response (changes applied)

- The model did not use photos found online: the report and the gallery note state that no third-party images are
  published. Instead it drew a new set of five original SVG illustrations in one consistent, polished style, with no
  lettering inside the art (the old comic page had text that collided with the overlay captions):
  a dombra in a stage spotlight between red curtains (theatre / Abai); a football on a mowed pitch in front of red-blue
  stripes (Barcelona, no crest); a stadium at dusk under floodlights with blue and yellow stand lights (Ordabasy, no
  crest); a four-panel comic page with a skyline, action burst, empty speech bubble and a red star over the moon
  (no characters or logos); an open sketchbook with a graphite sphere, a perspective cube and a pencil.
- Gallery shows the illustrations in colour by default (gentle zoom on hover); tiles slightly taller.
- Alt text rewritten for all five images in en / ru / kk.
- The model noted that the student's own photos would be the strongest option and that the README replacement
  checklist still applies (theatre photo: crop or written consent).
- Re-verified: 31/31 checks, axe 0 violations.

| Decision | Change | Reason |
|---|---|---|
| Accepted | Five new original illustrations, colour gallery | More engaging; still original, no third-party faces or trademarks. |
