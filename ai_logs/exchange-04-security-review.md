# AI exchange 04 — Agentic code and security review
- Tool: DeepSeek Harness coding agent
- Model: deepseek-flash
- Date: 2026-12-06 (Asia/Qyzylorda)
- Prompt: see "Prompt sent" section below
- Status: findings verified manually; accepted/corrected/rejected decisions documented in the report

## Prompt sent

You are a senior software engineer and security auditor. This is AI exchange 4 of 6 for a student portfolio project's AI evidence log.

Read the entire static site:
- `tsis01-abu-nurbol/site/index.html`
- `tsis01-abu-nurbol/site/styles.css`
- `tsis01-abu-nurbol/site/translations.js`
- `tsis01-abu-nurbol/site/app.js`
Do not modify any files.

Review against these requirements:
- Pure static hosting (no server runtime), HTTPS-ready, no secrets or credentials in source.
- XSS safety: no untrusted HTML injection, no eval, no document.write, no unsafe URL construction.
- Privacy: no GPA/grades/student ID/phone/home address/passwords; no third-party trackers; contact form does not transmit or store data; language preference is the only local storage.
- Dependability: graceful degradation, broken-link risk, image failure behavior, mailto fallback, localStorage exceptions.
- Maintainability: separation of content/presentation/behaviour, translation key coverage, dead code, naming, duplication, CSS structure.
- Performance: static assets, render-blocking resources, font strategy, animation cost.
- Supply chain: external resources, licenses, third-party code.

Write a review (1000-1400 words) with:
1. Executive verdict and risk rating.
2. Findings table with severity, evidence (file/selector/line), impact, and recommendation. Include at least 6 findings across security, privacy, dependability, performance, and maintainability.
3. At least 3 accepted suggestions (ones that should definitely be implemented), 1 suggestion that is plausible but needs correction/nuance, and 1 suggestion that should be rejected with technical reasoning. This mirrors the assignment's agentic-review requirement.
4. A secrets/dependency inventory.
5. Residual risks and a go/no-go recommendation for a free static host.

Do not claim to have run scanners, a browser, or tests. Do not invent exposure of secrets. Clearly label assumptions.

Write the complete response to `tsis01-abu-nurbol/ai_logs/exchange-04-security-review.md` with this exact header:
# AI exchange 04 — Agentic code and security review
- Tool: DeepSeek Harness coding agent
- Model: deepseek-flash
- Date: 2026-12-06 (Asia/Qyzylorda)
- Prompt: see "Prompt sent" section below
- Status: findings verified manually; accepted/corrected/rejected decisions documented in the report

Then include `## Prompt sent` with this prompt verbatim and `## Complete AI response` with your full review. Reply to me with only a one-line confirmation.

Current runtime context. This snapshot supersedes earlier runtime-context snapshots.

Current working directory: "C:\\Users\\abunu\\Documents\\deepseek-harness\\default-workspace".

Current DSH file policy: danger-full-access. The DSH file sandbox does not restrict file modifications by available operations.

Approval prompts are disabled in this session: actions that require approval are rejected automatically — do not request sandbox escalation (do not set `sandbox_permissions`).

Delegation depth for `subagent_fork`: current 1, maximum 1, remaining levels 0. Do not call `subagent_fork` at this depth; carry out the work directly.

You are a delegated subagent: your permission scope was fixed when you were started and cannot be widened from inside this session — operations that require approval are rejected automatically. When the task needs access beyond that scope, do not retry the denied operation; state the limitation in your reply so the delegating agent can handle it.

Delegation depth for `subagent`: current 1, maximum 1, remaining levels 0. Do not call `subagent` at this depth; carry out the work directly.

Current DeepSeek Harness implementation checkout: "C:\\Users\\abunu\\AppData\\Local\\Programs\\DeepSeek Harness\\resources\\app.asar\\dsh\\".

Current DeepSeek Harness Web GUI URL: "http://127.0.0.1:50079".

## Complete AI response

### 1. Executive verdict

**Overall risk: Low.** Four deployed files, no build step, no runtime dependency, no post-load network request, no cookie, no analytics, no external font, and one `localStorage` key (`sn-portfolio-lang`, app.js:13). The XSS surface is small by construction: every dynamic write uses `textContent` or `setAttribute` on values from a first-party translation bundle plus a hard-coded image array; there is no `innerHTML`, `eval`, `new Function`, `document.write`, or string-built URL except the `mailto:` draft, which is `encodeURIComponent`-encoded (app.js:474). No secrets. The privacy claims hold: no GPA, grades, transcript, student ID, phone, or street address appears in any locale.

Three gaps keep it from clean: the page is mostly invisible without JavaScript; a test backdoor ships to production and retains the visitor's composed message in a global; social previews and security headers are unconfigured. None is remotely exploitable, and all are cheap. **Rating: Low, with three must-fixes.**

Scope: I read the four files and listed `site/assets`; I did not run a browser, scanner, or tests, and did not serve the site. Host, mailbox ownership, and live headers are **assumptions**, flagged where they matter.

### 2. Findings

| # | Severity | Area | Evidence (file:line) | Impact | Recommendation |
|---|---|---|---|---|---|
| F1 | **High** | Dependability | `styles.css:965` `.reveal { opacity: 0 }`, no `.js`/`.no-js` guard; `index.html:512-514` noscript claims English text stays readable | JS blocked, broken, slow, or 404 blanks every section below the hero, and print output too; the noscript promise is false | Visible by default; add `documentElement.classList.add('js')` inline in `<head>`; scope the rule to `.js .reveal`; add a print override |
| F2 | Medium | Privacy | `app.js:483-484` `window.__lastMailto` and the `__PORTFOLIO_TEST__` branch | Composed name/email/message sit in a page global readable by extensions and console; a stray global silently skips the mailto handoff | Delete both; stub `window.location` in the test harness |
| F3 | Medium | Performance / sharing | `index.html:13` relative `og:image`; no `og:url`, `twitter:card`, or dimensions | Scrapers need absolute URLs, so previews return blank — losing the main share path for a portfolio (the 50 KB asset exists) | Absolute HTTPS URLs at deploy; add dimensions and `summary_large_image` |
| F4 | Medium | Security | No CSP, `nosniff`, or `Referrer-Policy`; no `_headers` config; inline `style` at `index.html:513` | Host defaults leave clickjacking, MIME sniffing, and referrer leakage open on a page that could carry a strict CSP nearly for free | Ship `_headers`: `default-src 'self'; img-src 'self'; style-src 'self'; script-src 'self'; form-action 'none'; base-uri 'none'; object-src 'none'; frame-ancestors 'none'`, plus nosniff, referrer policy, HSTS. Move the inline style into CSS first |
| F5 | Medium | Dependability | `index.html:424` deep `/en/schools/...` KBTU contacts URL | Highest rot risk on the page: a 404 on the only official outbound link, and `/en/` is wrong for RU/KK readers | Re-verify at release; prefer a stable school root; keep `mailto:` primary |
| F6 | Low | Dependability | `index.html:498` `src=""`; `app.js:313` resets it | Empty `src` resolves to the document URL in some browsers (extra HTML fetch, broken-image affordance) | Omit `src` in markup; `removeAttribute` on close |
| F7 | Low | Maintainability | `app.js:322-325` no-op; `.code-card` twice (`styles.css:755`, `:757`); `:nth-child(2)` layout (`:713-716`, `:996-999`); `app.js:204` `> 960` vs `styles.css:986` | Reordering cards silently changes layout; the JS breakpoint duplicates a CSS magic number and drifts; dead code reads as unfinished | Delete the no-op; explicit modifier classes; one documented breakpoint constant |
| F8 | Low | Maintainability | Six unused keys (`translations.js:15-17`, `:247`, `:256`, `:257`); image list duplicated in `app.js:26-83` and the HTML triggers | Translators maintain strings nobody renders; chips hard-code ҚАЗ/РУС/ENG while `lang.short.*` implies an abandoned design; two sources of truth for paths | Delete or wire up the keys; derive the gallery from the DOM |
| F9 | Low | Privacy | `index.html:421-423` calls `site_3course@kbtu.kz` the "3rd-year student coordinator"; also `app.js:374` and `form.fallback` ×3 | **Assumption:** ownership and consent are unverifiable. A shared inbox routes personal messages to unintended staff; a stale one loses contact. Not a secret | Confirm with KBTU; soften the label; define the address once |
| F10 | Low | Accessibility | `index.html:494` `aria-labelledby` overwritten by `app.js:291` `aria-label`; `role="alert"` plus per-field `aria-live` | Dialog announced generically as "Image viewer"; each failed submit announced twice | Drop the dialog `aria-label` or merge the labels; keep one live region |
| F11 | Low | Performance | `backdrop-filter` (`styles.css:111`, `:926`); 34 s ticker (`:485`); no `loading="lazy"` on seven SVGs | Blur recomposes per frame while scrolling; ticker composites off-screen; images decode eagerly (only ~35 KB total) | Gate blur; pause the off-screen ticker; lazy-load below the fold; `fetchpriority="high"` on the hero |
| F12 | Low | Dependability / SEO | `app.js:111-124` client-side meta; `index.html:2` `lang="en"` only | Crawlers do not run app.js, so RU/KK previews stay English; no per-language metadata | Document the limit, or pre-render `/ru/` and `/kk/` with `hreflang` |

### 3. Accepted suggestions (implement)

1. **No-JS reveal fallback (F1).** One class toggle and a scoped selector restore the core static-hosting promise and fix print output simultaneously. Best value-to-effort ratio here.
2. **Remove the test backdoor and the `__lastMailto` global (F2).** A direct privacy and hygiene win; tests can stub navigation without a production branch.
3. **Add static-host security headers (F4).** With no inline scripts and one inline style to relocate, a strict CSP is realistic and costs nothing at runtime. Choose a host that serves headers: Cloudflare Pages or Netlify, not GitHub Pages.
4. **Absolute `og:image`/`og:url` (F3).** A deploy-time string, not an architectural change, and it protects the share path.
5. **Delete the dead keys and the no-op block (F7, F8).** Safe and mechanical; it keeps the "content lives in one place" claim honest.

### 4. Plausible, but needs correction

**"Obfuscate the contact address — assemble the `mailto:` in JavaScript — so scrapers cannot harvest it."** Wrong remedy: it breaks exactly the users the fallback copy promises (no-JS, script blockers, restrictive corporate clients), pushes a string-built URL into the one place the codebase currently avoids one, and offers no durable protection because scrapers execute JS and entity obfuscation is trivially decoded. The address is already public institutional data, so the threat is spam volume, not disclosure. **Correction:** keep the plain accessible `mailto:` as primary, optionally add a "copy address" button with visible confirmation, and treat spam as an institutional filtering problem.

### 5. Rejected

**"Add a bundler/minifier step to shrink and concatenate the CSS and JS."** Rejected. Compression on any static host already handles transfer size; the payload is roughly 42 KB CSS, 18 KB JS, and 74 KB translations, which parses in milliseconds, and the files cache independently. A build step would contradict the project's stated "no build step, runs from any static host" requirement, add a toolchain and lockfile (new supply-chain surface) for no measured user benefit, and make the evidence log harder to audit — a reviewer can currently read exactly what ships. If weight ever matters, inline critical hero CSS instead.

### 6. Secrets and dependency inventory

**Secrets: none found.** No API keys, tokens, bearer strings, private keys, `.env` files, CI credentials, or credentials in URLs. The only credential-shaped string is the public address `site_3course@kbtu.kz` (index.html:422, app.js:374, `form.fallback` in three locales) — public contact data, not a secret, though duplicated in five places.

**Personal data in source:** none beyond what the site publishes intentionally (name, university, programme, year, city). The `evidence/` screenshots and `docs/` diagrams were not opened for this review; **assumption:** they contain only rendered site content.

**Runtime dependencies: zero.** No manifest, lockfile, CDN script, web font, icon library, analytics, or embed. Stylesheet and scripts are same-origin, so SRI is not applicable and no third-party code executes. The `http://www.w3.org/2000/svg` strings in the SVGs are XML namespace identifiers, not requests — not mixed content.

**Test-only dependency:** axe-core **4.10.2**, vendored at `tests/vendor/axe.min.js` (~553 KB, MPL-2.0). The license header is intact and `index.html` never references it, so it is not deployed. It is unpinned in any manifest and has no third-party notice; add one line to the README.

### 7. Residual risks and go/no-go

After the must-fixes: mailbox ownership and spam handling sit outside the code; the outbound KBTU URL can rot; previews depend on the final host string; typography varies by OS because the stacks are system-only (`Aptos`, `Iowan Old Style`) — a visual risk, not a security one. Translation parity is currently perfect (247/247/247 keys, no duplicates or gaps) but nothing enforces it, so a future edit drifts silently with only a `console.warn`; a key-parity check belongs in the release checklist. Host-account compromise remains a larger real-world risk than anything found in the code.

**Recommendation: GO for a free static host**, conditional on F1, F2, and F3. F4 requires a host that serves custom headers, which is the one reason to prefer Cloudflare Pages or Netlify over GitHub Pages. With no server runtime, database, or secrets, the operational footprint is about as small as a portfolio can get; the remaining work is configuration and cleanup, not redesign.
