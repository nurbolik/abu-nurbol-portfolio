# AI exchange 03 — Accessibility and form-validation audit
- Tool: DeepSeek Harness coding agent
- Model: deepseek-flash
- Date: 2026-12-06 (Asia/Qyzylorda)
- Prompt: see "Prompt sent" section below
- Status: findings triaged; runtime checks completed separately with axe-core and Playwright

## Prompt sent

You are a WCAG 2.1 AA accessibility reviewer and front-end QA engineer. This is AI exchange 3 of 6 for a student portfolio project's AI evidence log.

Read these files only; do not modify them:
- `tsis01-abu-nurbol/site/index.html`
- `tsis01-abu-nurbol/site/styles.css`
- `tsis01-abu-nurbol/site/app.js`

Audit the implementation for:
1. Semantic structure and landmarks; heading order; skip link; language attributes.
2. Keyboard access: navigation, mobile menu, lightbox focus trap/restore, language switch, form.
3. ARIA correctness: labels, pressed state, dialog, live regions, aria-invalid/describedby, hidden content.
4. Form validation: empty/invalid/valid states, localized messages, focus management, mailto fallback, no data transmission.
5. Contrast, motion/reduced-motion, touch target sizes, zoom/reflow, and mobile layout at 390px.
6. Any mismatch between visible text, alt text, and accessible names.

Write a review (900-1300 words) with:
- a prioritized findings table (Critical / High / Medium / Low) with exact selectors or line references, why it matters, and a concrete fix;
- at least 8 findings, but do not invent issues just to hit a count — mark anything you are unsure about as "needs runtime verification";
- a short list of strengths;
- a clear statement of what can only be verified in a browser;
- a final accessibility verdict.

Do not claim to have run axe, a browser, or any automated test. This is a static code review.

Write the complete response to `tsis01-abu-nurbol/ai_logs/exchange-03-accessibility.md` with this exact header:
# AI exchange 03 — Accessibility and form-validation audit
- Tool: DeepSeek Harness coding agent
- Model: deepseek-flash
- Date: 2026-12-06 (Asia/Qyzylorda)
- Prompt: see "Prompt sent" section below
- Status: findings triaged; runtime checks completed separately with axe-core and Playwright

Then include `## Prompt sent` with this prompt verbatim and `## Complete AI response` with your full review.

## Complete AI response

**Method.** I read the three files and traced the code by hand. I did not load the page, run axe, Playwright or Lighthouse, or inspect `translations.js` (not in scope). Everything below is static inference; rendering- or announcement-dependent claims are marked **needs runtime verification**. The header's axe/Playwright line refers to checks the author ran separately, not to this review.

**No Critical findings.** Nothing blocks a core task for every user; the five High items are real AA failures, all small fixes.

| Priority | Finding (selector / line) | Why it matters | Fix |
|---|---|---|---|
| High | Placeholder hint at 2.67:1 — `styles.css:882` (`#a59c8e` on `#fffdf8`); inputs `:872–880` | 1.4.3 needs 4.5:1; the name/subject/message hints are unreadable for low vision and vanish on typing | Darken to `#6b6357`; add a persistent hint via `aria-describedby` |
| High | Field boundary 1.60:1, fill 1.13:1 — `styles.css:874–875`; `--line` `:12`, `--white` `:19` | 1.4.11 needs 3:1; the inputs read as blank space rather than editable controls | Border ≥3:1 (`#8a8172`) or a contrasting inset rule |
| High | Thumbnail names replace visible overlay text — `index.html:354–373`; label `:354` vs visible `:356` | 2.5.3: "View" and the meta line are missing from the name, so speech input cannot match what is seen; the KK/RU name may omit the title (**needs runtime verification**) | `aria-labelledby` on the meta/title spans plus an "opens viewer" suffix |
| High | Dialog name overridden — `index.html:494` (`aria-labelledby`) vs `app.js:291` (`aria-label`) | `aria-label` wins, so the dialog is announced as "Image viewer", not the visible `<h3>` (4.1.2, 2.4.6) | Remove the `aria-label` line; localise only the `<h3>` |
| High | Menu label stale after a language switch — `index.html:51`; `app.js:139–141` re-applies `nav.open`, while only `:183` sets `nav.close` | `aria-expanded="true"` paired with "Open menu" contradicts the state (4.1.2) | Centralise the label choice in `setMenu()` and `applyLanguage()` |
| Medium | Input focus ring suppressed — `styles.css:883` (`outline: none`) overrides `:74–77` | Only a 1px border change remains, weaker than the rest of the site (2.4.7 consistency) | Restore the ring with `:focus-visible`; keep the shadow additive |
| Medium | Heading skip — `index.html:335–342`: "How I work" is a `<p class="mini-label">`, items are `<h4>` | h3→h4 with no owning h3; the group has no heading (1.3.1 / 2.4.6) | Make "How I work" an `<h3>` styled like the label |
| Medium | Counter hidden, focus jumps — `index.html:505` (`aria-hidden`); `app.js:326` | "3 / 7" is never announced and each step loses the pressed arrow (2.4.3) | Expose the counter as text or a live region; keep focus on the arrow |
| Medium | Background not contained — `app.js:302`; backdrop `<div>` at `:495` | `aria-modal` is unenforced; the loop at `app.js:353–364` fires only on first/last; backdrop is mouse-only | `inert` on header/main/footer; backdrop as a button or `aria-hidden` |
| Medium | Reveal fails closed — `styles.css:965`, `app.js:245–258` | A JS error leaves content at `opacity: 0`, invisible on screen but still read by AT (1.3.1) | Gate on a `.js` class, or start visible |
| Medium | Premature validation, unstated required — `app.js:441`; `index.html:443–462` | Untouched fields turn red while tabbing; 3.3.2 wants a visible required cue | Validate on submit, then on input; add a required note |
| Medium | Language buttons ~25×30 px — `styles.css:192–204`, `:1015`, `:1051` | No target-size SC in 2.1 AA (2.5.5 AAA, 2.5.8 is 2.2), so advisory — but three tiny targets mistap | 44×44 px minimum, or move the switch into the menu |
| Low | Decorative numbers — `index.html:202`, `:223`, `:338` | Stray "01/02/03" is read before each heading | `aria-hidden="true"` on the number spans |
| Low | Duplicate nav names — `index.html:30` and `:58` | Two "Primary navigation" landmarks are indistinguishable (1.3.1) | "Primary" / "Mobile" |
| Low | One `is-locked` class for two overlays — `app.js:185`, `:302`, `:312` | Closing the lightbox unlocks scrolling under a still-open menu | Overlay count, or separate lock classes |
| Low | Test hooks and dead code — `app.js:481–484`, `:319–327` | `__PORTFOLIO_TEST__` disables submit; `__lastMailto` exposes the typed name and email to page scripts; the step block is a no-op | Remove, or guard behind a build flag |

**Structure, keyboard and ARIA.** The skeleton is solid: one `<main id="main">`, one `<h1>`, real `<header>`/`<nav>`/`<footer>`, and every `<section>` named by `aria-labelledby` (`:72`, `:139`, `:171`, `:215`, `:281`, `:346`, `:381`, `:413`). `<html lang="en">` is correct at rest, the switch updates `root.lang` (`app.js:129`), and each language button carries its own `lang` (`:41–43`). Tab order follows visual order, the skip link is first (`:18`), the menu opens onto its first link and restores focus on Escape (`app.js:186–201`), and the lightbox handles Escape, arrows, Tab cycling and restore (`app.js:294–317`). Caveats: `#main` is not focusable, so the skip link relies on the browser's sequential-focus starting point (**needs runtime verification**; `tabindex="-1"` makes it deterministic), and the trap cannot recover if focus is already outside. `aria-pressed` is consistent, `aria-invalid` is toggled correctly (`app.js:404–409`), and every input has a `<label for>` plus `aria-describedby`. Four polite error regions fire alongside a `role="alert"` summary, which may double-announce (**needs runtime verification**).

**Form validation.** Empty, invalid and valid branches exist: `form.err.*`, `form.err.emailInvalid`, then a composed `mailto:` with encoded subject and body plus a `role="status"` confirmation (`app.js:418–485`). No `action`, no `fetch`, no storage, and `preventDefault()` runs first, so the "nothing is transmitted" claim holds statically. Focus moves to the first invalid field (`:454–455`). Risks: the summary is populated before it is unhidden (**needs runtime verification**); a missing translation key renders raw, since `t()` returns it (`app.js:93–94`); and the success message claims a draft opened even with no mail client.

**Contrast, motion, mobile.** Most pairs pass: `--muted` on paper 5.84:1, `--red` on paper 5.05:1, paper on ink 16.04:1, `#e9a58f` on ink 8.99:1, white on the red button 5.71:1, error text on its tint 7.49:1. Only the placeholder and field boundary fail. The reduced-motion block (`styles.css:968–972`) is the strongest part of the stylesheet: it neutralises all animation and transition, forces `.reveal` visible, and disables smooth scrolling. The looping ticker is `aria-hidden` (`:122`), so it adds no noise. At 390 px everything reflows to one column; `overflow-x: clip` (`:60`) hides rather than reveals overflow, so the long contact email and the `96vw` panel inside `1rem` padding are the spots to check for clipping (**needs runtime verification**).

**Strengths.** Real focus management and restoration to the exact thumbnail; per-field `aria-describedby` plus a summary alert; a comprehensive reduced-motion block; a single, well-labelled landmark structure; localised `alt`, `aria-label`, `title` and meta description through one `data-i18n-*` layer (`app.js:131–149`); no autoplay, trackers or data transmission; and a visible focus style on links and buttons outside the form.

**What only a browser can confirm.** (1) Whether the skip link moves keyboard focus or just the scroll position. (2) The computed name of a dialog carrying both `aria-labelledby` and `aria-label`. (3) Announcement order and duplication between the polite regions and the `role="alert"` summary. (4) Real contrast over the gallery gradient, where 0.72-opacity cream sits on 0.82-opacity black over variable artwork. (5) Whether the `offsetParent !== null` filter keeps every control reachable under `position: fixed`. (6) 390 px reflow, the `96vw` panel, and whether `overflow-x: clip` masks a genuine overflow. (7) Whether the mailto handoff launches a client or silently fails. (8) Translation-key coverage in `translations.js`.

**Verdict.** Unusually thoughtful student work — the focus handling, labelling discipline and reduced-motion support beat most commercial portfolios — but **not yet WCAG 2.1 AA conformant** on static evidence. The blockers are 1.4.3 (placeholder), 1.4.11 (field boundary), 2.5.3 (thumbnail labels), 4.1.2 (dialog name and menu state) and 2.4.7 consistency in the form. Each is a few lines; once fixed, plus `inert` on the background and a real heading for "How I work", an AA claim would be defensible subject to the browser checks above.
