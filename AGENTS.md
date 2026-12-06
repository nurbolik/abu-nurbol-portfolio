# AGENTS.md — working agreement for this portfolio

This file tells a future coding agent (or the student) how to change the project without breaking its privacy, language or deployment guarantees.

## Scope

A static, single-page portfolio for **Abu Nurbol**, Information Systems, 3rd year, KBTU. Three complete languages: Kazakh (`kk`), Russian (`ru`), English (`en`). No backend, no authentication, no analytics, no build step.

## Commands

```powershell
# local preview
python -m http.server 8080 --directory site

# browser, parity, contrast and axe checks (Playwright + vendored axe-core)
python tests/run_checks.py http://127.0.0.1:8080
```

## Non-negotiable rules

1. **Privacy:** never add GPA, grades, marks, transcript data, student ID, phone number, home address, passwords, private account details, third-party faces, student screenshots or classroom/Meet images.
2. **No fabricated claims:** do not invent dates, employers, metrics, affiliations or awards. Goals must be labelled as aspirations. Marvel Games is not an affiliation.
3. **Trilingual parity:** every new user-facing string must be added to `en`, `ru` and `kk` in `site/translations.js`, and referenced through a `data-i18n*` attribute. Never leave English-only copy in the visible UI, placeholders, alt text, titles, validation messages or the lightbox.
4. **Static only:** no server runtime, no framework runtime, no build step, no remotely loaded fonts (Inter is self-hosted), no analytics, no third-party scripts in `site/`. No inline scripts or styles (the CSP forbids them).
5. **No secrets:** never commit hosting/email credentials, `.env` files, cookies or private repository URLs.
6. **Accessibility:** preserve landmarks, heading order, visible focus, keyboard operation, reduced-motion support and the dialog focus trap. Run axe after changes.
7. **No unsafe DOM:** do not introduce `innerHTML` with user data, `eval`, `document.write` or unencoded URL construction. The contact form must stay a local draft, not a transmission.
8. **Content/presentation separation:** copy belongs in `translations.js`; layout and both colour themes belong in `styles.css` (tokens in `:root` and `[data-theme="dark"]`); state/interaction belongs in `app.js`.
9. **Monochrome palette:** white/grey surfaces with near-black text. New colours must pass 4.5:1 in both themes (T-16 checks this).

## Conventions

- CSS: custom properties in `:root`; mobile breakpoints at 960, 700 and 420 px; class names are lowercase and semantic; no utility framework.
- JS: one IIFE in `app.js`; use `textContent`/`setAttribute`; keep functions small and named; no global test hooks.
- Assets: original SVG or owner-supplied, consented photos only. Do not add stock images of real people.
- Commit messages: imperative, scoped, e.g. `fix(a11y): restore visible focus on form fields`.
- IDs: requirements use `FR-01`, `NFR-01`, `US-01`, `AC-01`; tests use `T-01`; defects use `D-01`.

## Acceptance criteria for any change

- [ ] Site loads from `site/` with no build step.
- [ ] All three languages render; equal key sets, 0 missing/empty.
- [ ] 31/31 (or more) checks pass in `tests/run_checks.py`; 0 console/page errors.
- [ ] axe-core: 0 violations on desktop and mobile, all three languages, light and dark.
- [ ] No horizontal overflow at 390 px and 1440 px.
- [ ] No private or third-party data introduced.
- [ ] README, report and `04_Demo.txt` updated if the release facts change.
- [ ] Final commit hash updated in `04_Demo.txt` and the report.

## Deployment

Target host: InfinityFree, `htdocs`, HTTPS free subdomain. Upload only the contents of `site/`. Never upload `docs/`, `evidence/`, `tests/`, `ai_logs/` or `.git` to the public host. If a deployment is performed, record the exact HTTPS URL and re-run the same checks against it.

## Known open items

- Live InfinityFree URL not yet published.
- Only one owner portrait supplied; the other photo slots remain intentional vector illustrations.
- Human peer test not completed; AI proxy review is documented, not misrepresented as human.
