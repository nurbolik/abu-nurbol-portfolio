# Abu Nurbol — trilingual portfolio

A static, dependency-free personal portfolio for **Abu Nurbol** (Information Systems, 3rd year, Kazakh-British Technical University). The site is written in Kazakh, Russian and English and is designed to run from any static host — including InfinityFree `htdocs` — without a build step.

> **Submission status:** source, documentation and local verification are complete. A live InfinityFree URL is **not** claimed because the host account session could not be re-authenticated reliably for upload. A temporary public HTTPS preview (Cloudflare Quick Tunnel) is listed in `04_Demo.txt`; it is not the required host and may expire. See “Deployment” below.

**Design direction (v3, “Monochrome”):** a white-and-grey minimal system with a neutral dark mode. Self-hosted Inter type, a floating pill header with scroll progress, a large-type hero with the owner's portrait, bento-style project cards, a scroll-filled experience timeline and restrained motion that switches off under `prefers-reduced-motion`. It replaced the v2 paper-and-ink theme (yellow highlight, serif display) in iteration 3 at the owner's request. All copy, illustrations and code are original; the portrait is the owner's own photograph.

---

## Quick start

```powershell
# from the project root
python -m http.server 8080 --directory site
# open http://127.0.0.1:8080/?lang=en
```

No npm install, bundler or server runtime is required to view the site. `python` here can be any Python 3 installation; on this machine the bundled runtime was used.

### Language URLs

- `/?lang=kk` — Kazakh
- `/?lang=ru` — Russian
- `/?lang=en` — English

The selector also persists the choice in `localStorage` (`sn-portfolio-lang`). Only that preference is stored.

---

## Repository map

```
site/
  index.html          semantic one-page structure, sections, dialog, form
  styles.css          single design system: tokens, light/dark themes, layout, motion, print
  theme-init.js       applies the saved light/dark theme before first paint (CSP-safe, no inline script)
  translations.js     en / ru / kk dictionaries (244 keys each)
  app.js              language, theme, menu, scroll UI, lightbox, copy-email, form validation, mailto
  assets/             original SVG illustrations, favicon, OG card, owner portrait, GrantBot screenshot
  assets/fonts/       Inter (Regular/Medium/SemiBold, Latin + Cyrillic subset, WOFF) — SIL OFL 1.1
docs/
  01_Report.html      print-ready report source (PDF is generated from it)
  03_AI_Evidence.html print-ready AI evidence source
  diagrams/           Mermaid sources + rendered use-case/component images
  wireframes/         desktop and mobile SVG wireframes
evidence/             Playwright JSON, axe JSON, screenshots
tests/                run_checks.py (Playwright, Python) and vendored axe-core (test-only)
ai_logs/              six verbatim AI exchanges
```

Key files: [index.html](site/index.html), [styles.css](site/styles.css), [theme-init.js](site/theme-init.js), [translations.js](site/translations.js), [app.js](site/app.js), [01_Report.html](docs/01_Report.html).

---

## Deployment to InfinityFree (the remaining step)

1. Sign in at <https://dash.infinityfree.com/accounts>.
2. Create a free hosting account and choose an available free subdomain, for example `sukhrab-nurmatov.freedev.app`.
3. Open **File Manager** (or connect with FTP) and enter `htdocs`.
4. Delete the default placeholder files.
5. Upload the **contents of `site/`** (not the `site/` folder itself):
   - `index.html`
   - `styles.css`
   - `theme-init.js`
   - `translations.js`
   - `app.js`
   - `assets/`
6. Enable the free SSL certificate, open the **HTTPS** URL, and hard-refresh.
7. Verify: all images, all seven sections, KZ/RU/EN switching, the lightbox, the mobile drawer and the contact form in all three languages.
8. Record the live URL and final commit in `04_Demo.txt`.

Do **not** purchase a domain or a subscription. Do not upload `docs/`, `evidence/`, `tests/`, `ai_logs/` or the `.git` folder to `htdocs`; they are submission evidence, not website assets.

---

## Privacy and content rules

This site deliberately does **not** publish:

- GPA, grades, marks or an official transcript
- student ID, phone number, home address or personal passwords
- third-party students' faces or names
- Google Classroom or Google Meet screenshots
- hosting, email or account credentials

It also does not use analytics, cookies, third-party (remotely loaded) fonts, trackers or a backend. Only two preferences are kept in `localStorage`: language (`sn-portfolio-lang`) and colour theme (`sn-portfolio-theme`). The contact form validates in the browser and opens a `mailto:` draft addressed to Abu Nurbol (`n_abu@kbtu.kz`). Telegram and Instagram links point to `@kyonrb`. Nothing is sent to or stored by the site.

### Photo replacement checklist

The owner supplied one portrait for the circular avatar (`site/assets/abu-avatar.png`). The other six personal-photo slots remain original vector illustrations. If the owner supplies those photos, replace the corresponding `<img src>` and update the alt text in `translations.js`:

| Intended slot | Current asset | Requirement |
|---|---|---|
| `assets/marvel-pulse.jpg` | `assets/marvel-pulse.svg` | Screenshot of the owner's dark UI; no third-party data |
| `assets/unity-project.jpg` | `assets/unity-project.svg` | Unity 6 editor scene; no student names |
| `assets/abai-theater.jpg` | `assets/abai-theater.svg` | Crop to Abu only, **or** record written permission for the teacher |
| `assets/barca-childhood.jpg` | `assets/barca-childhood.svg` | Owner's childhood photo; no other identifiable children |
| `assets/ordabasy-stadium.jpg` | `assets/ordabasy-stadium.svg` | Stadium/emblem; do not reproduce a copyrighted crest without permission |
| `assets/marvel-comics.jpg` | `assets/marvel-comics.svg` | A photo of a purchased comic page is still copyrighted; use an original sketch or a licensed image |
| `assets/pencil-sketch.jpg` | `assets/pencil-sketch.svg` | Owner's own drawing |

When a photo is added, update the content inventory in the report and the `gallery.*.alt` strings in all three languages.

---

## Tests

The suite is a single Python script using Playwright (Chromium) plus the vendored axe-core.

```bash
pip install playwright && python -m playwright install chromium   # once
python -m http.server 8080 --directory site                        # terminal 1
python tests/run_checks.py http://127.0.0.1:8080                   # terminal 2
# against a public URL, writing separate evidence files:
python tests/run_checks.py https://YOUR-SUBDOMAIN.freedev.app live-
```

Latest local result (v3, 6 December 2026, Chromium 158 headless):

- **31/31** checks passed (T-01 … T-21, per-language and per-viewport variants counted separately)
- **0** uncaught page errors and **0** console errors
- **0** axe-core violations across 8 runs (3 languages × 2 viewports + 2 dark-theme runs)
- computed contrast sweep: 190 text nodes per theme, minimum 5.56:1 (light) and 6.54:1 (dark)
- all images load with alt text; every internal anchor resolves; 244 translation keys per language, 0 missing/empty

Artifacts: `evidence/test-results.json`, `evidence/axe-results.json`, `evidence/screenshots/`. The v2 results are kept as `evidence/v2-*.json` for comparison.

A human peer test was **not** completed. An independent AI first-time-visitor review is recorded in `ai_logs/exchange-06-final-qa.md` and is explicitly labelled as an AI proxy, not a human test.

---

## AI workflow

Seven exchanges are preserved in `ai_logs/` and compiled into `03_AI_Evidence.pdf`:

1. Planning and architecture review
2. Kazakh/Russian localization audit
3. Accessibility and form-validation audit
4. Agentic code and security review
5. Debugging and layout review
6. Independent first-time-visitor / release QA
7. Iteration 3 visual redesign and new features (Claude, Anthropic — model Claude Opus 5.5)

**Tool disclosure:** Bolt.new was not available with an authenticated session in this environment. The vibe-coding loop was executed in the **DeepSeek Harness coding agent** (model: `deepseek-flash`). The delivered site is plain HTML/CSS/JS, so it does not depend on either platform. Exchange 07 (the v3 redesign) was run in Claude (Anthropic, model Claude Opus 5.5) and is disclosed as such. Full prompts and responses are included; no logs were reconstructed after the fact.

---

## Known limitations

- No live InfinityFree URL is published yet.
- One owner-supplied portrait in the avatar; all other visuals are original illustrations and are labelled as such.
- No public playable demo for Marvel Pulse, GrantBot or the Unity 6 study.
- No human peer test; AI proxy review only.
- English remains the no-JS fallback; switching languages requires JavaScript.
- The deep KBTU contact page is the most likely link to change; the direct institutional email is shown beside it.

---

## Licence

Code: MIT. Original illustrations, photography slots and written portfolio content: all rights reserved by Abu Nurbol. See [LICENSE](LICENSE). `tests/vendor/axe.min.js` is MPL-2.0 and is not deployed to the website. `site/assets/fonts/inter-*.woff` are subsets of Inter by Rasmus Andersson / The Inter Project Authors, licensed under the SIL Open Font License 1.1 (see `site/assets/fonts/LICENSE-Inter.txt`).
