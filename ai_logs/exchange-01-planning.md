# AI exchange 01 — Planning and architecture review
- Tool: DeepSeek Harness coding agent
- Model: deepseek-flash
- Date: 2026-12-06 (Asia/Qyzylorda)
- Prompt: see "Prompt sent" section below
- Status: response used in the build; recommendations checked against the implemented site

## Prompt sent

You are a senior product engineer acting as the planning reviewer for a student portfolio project. This is AI exchange 1 of 6 for the project's AI evidence log.

Read the brief in this prompt and inspect only the file `tsis01-abu-nurbol/site/index.html` if it exists; do not modify any code.

BRIEF:
- Student: Abu Nurbol, 3rd-year Information Systems, Kazakh-British Technical University (KBTU), School of Information Technologies and Engineering.
- Build a personal portfolio website in Kazakh, Russian, and English, deployable as pure static HTML/CSS/JS (no Node server runtime).
- Content: education; completed subjects without grades; UNT Center curator/career counselor experience; Marvel Pulse news aggregator; Unity 6 coursework; 1st place playing young Abai in school theatre/choir; FC Barcelona and FC Ordabasy Shymkent fan; Marvel comics and pencil sketching; career goal Marvel Games; personal goal return to vocals/theatre.
- Hard constraints: no GPA/grades/student ID/phone/address/passwords; no third-party student faces or classroom screenshots; theatre photo with a teacher must be cropped or permission documented; no paid hosting/domain.
- Required engineering evidence: 8 FRs, 6 NFRs, 6 user stories with Given/When/Then, two-iteration backlog, privacy inventory, sitemap, wireframes, two UML diagrams, two architecture decisions, 12+ traceability tests, peer test, deployment evidence, 400-600 word reflection.

Write a concise planning review (800-1100 words) with these sections:
1. Product framing: audience, primary jobs-to-be-done, and the one thing the site must communicate.
2. Recommended information architecture and component structure for a single-page static site.
3. Requirements risks and ambiguities in the brief, especially content that cannot be verified.
4. Privacy/ethics decisions that should be made before coding.
5. A minimal two-iteration delivery plan with concrete acceptance gates.
6. Five testability recommendations for the later QA pass.

Do not invent facts about Abu. Clearly mark assumptions. Do not claim to have run the site or any test. End with "Reviewer verdict" and a short list of go/no-go conditions.

Write the complete response to `tsis01-abu-nurbol/ai_logs/exchange-01-planning.md` with this exact header at the top:
# AI exchange 01 — Planning and architecture review
- Tool: DeepSeek Harness coding agent
- Model: deepseek-flash
- Date: 2026-12-06 (Asia/Qyzylorda)
- Prompt: see "Prompt sent" section below
- Status: response used in the build; recommendations checked against the implemented site

Then include `## Prompt sent` with this prompt reproduced verbatim, and `## Complete AI response` with your full review. Reply to me with only a one-line confirmation.

## Complete AI response

### 1. Product framing

Three readers, three patience levels: an internship screener with 60–90 seconds between tabs; a technical interviewer who clicks when a claim looks specific enough to test; the course assessor checking the evidence list. The fandom audience matters only because it makes the page feel authored.

Jobs-to-be-done: decide within one screen whether this candidate deserves a conversation; verify claims through artifacts rather than adjectives; find one legitimate contact route that exposes nothing private; understand the systems-plus-stage range without concluding he is unserious about engineering.

The one thing to communicate: **this is a third-year student who finishes small things and can explain every decision inside them.** Every section either supplies evidence for that sentence or should be cut.

### 2. Information architecture and components

Single page, seven anchors, linear: home → about → education → experience → work → beyond → goals → contact. The inspected markup already uses this order and it is correct — identity, credential, practice, personality, direction, action. A recruiter who reads only the hero and the work grid still gets the argument.

Components: sticky header (brand, nav, language switch, contact CTA, menu button); hero with one claim and two actions; a section shell (index label, `h2`, optional intro) reused seven times; card primitives for course, experience, work, gallery, goal; a process strip; a contact split (routing, privacy note, form); footer; one dialog shared by the lightbox.

Two fixes. The desktop and mobile navs are separate hand-maintained lists and will drift — derive both from one array. And treat the translation dictionaries as content source of truth, with English inline as the no-JS fallback and a key-parity check that fails loudly.

### 3. Requirements risks and ambiguities

**Unverifiable claims.** "1st place as young Abai" has no year, level (school, district, city), award name, or organizer; as written it invites inflation or dismissal. The UNT Center role has no dates or employment type, yet is marked "Current." **Assumption:** role ongoing, award school-level — confirm with Abu.

**"Completed subjects without grades."** The course list reads like a programme catalogue. Which of the eight areas were completed, in progress, or self-taught is unknown; grouping by subject is a good privacy move only if each card is honest about status.

**Theatre photo.** Original vector illustrations resolve the consent problem and remove the third-party-face risk — but they also remove the most human artifact on the page. Record that trade-off in an ADR.

**Contact route.** The page publishes `site_3course@kbtu.kz` as the official channel. **Assumption:** the student may publish it and it is monitored. If it is a shared department inbox, "3rd-year student coordinator" misdescribes its owner.

**No verifiable artifacts.** Marvel Pulse and the Unity build have no public demo; a short recording or static case study closes the gap.

**Scope and hosting.** FRs, UML, ADRs and the reflection belong in an evidence pack, not the page. Free static hosting satisfies the constraint; deployment evidence must show the live URL and settings, not a `file://` screenshot.

### 4. Privacy and ethics decisions before coding

1. One owner-confirmed contact route; no phone, address, or ID anywhere, including metadata and alt text.
2. No third-party faces: original illustrations or Abu's own photo only. Any group photo needs cropping plus a dated, scoped permission note (granter, use, storage).
3. Asset-by-asset IP audit: naming Marvel, Barcelona, or Ordabasy as fandom is fine; crests, logos, and cover art are not. The "all visuals are original" note must be true of every file.
4. No backend, no storage — keep the `mailto:` draft and the statement that nothing is transmitted to the site.
5. No analytics, cookies, third-party fonts, or embeds. Any future measurement must be cookieless and disclosed.
6. UNT Center confidentiality: zero student names, cases, or screenshots.
7. Privacy text must exist in Kazakh and Russian too, or the claim is true for only one audience.
8. Goals stay labelled as aspirations; the Marvel Games "no affiliation" caveat stays.

### 5. Two-iteration delivery plan

**Iteration 1 — credible skeleton.** Content inventory in three languages; section order; contact route confirmed; asset decisions; sitemap and wireframes; 8 FRs, 6 NFRs, 6 Given/When/Then stories; privacy inventory v1; two ADRs (static trilingual architecture; illustration over photo).
Gates: G1 key parity across kk/ru/en proven by a check. G2 every claim mapped to a source note or restated as aspiration. G3 mailbox ownership confirmed. G4 privacy inventory signed off, no forbidden data class present. G5 sitemap and wireframes match the anchor list.

**Iteration 2 — hardening and evidence.** Responsive polish; keyboard behaviour for menu, lightbox, form; validation copy in all three languages; 12+ traceability tests; peer test with 3–5 people; accessibility scan; free-host deployment; screenshots.
Gates: G6 all tests pass or have a recorded, justified known-failure. G7 peer notes list tasks, outcomes, and the change made. G8 keyboard-only pass — tab order, visible focus, focus containment in the dialog, Escape, skip link. G9 no horizontal scroll or clipped text at 320/768/1440 px, Kazakh checked first. G10 the deployed URL serves readable English with JS disabled. G11 reflection at 400–600 words plus deployment evidence filed.

### 6. Five testability recommendations

1. **Number requirements and cite numbers in tests.** "Language switch works" is untestable; "FR-3: switching to Kazakh updates every visible string and sets `<html lang>` to `kk`" is a case.
2. **Test the translation layer as data** — key parity, empty values, leftover English, placeholder consistency. An authoring-time script is enough.
3. **Publish a content contract** (section IDs, key naming, form field IDs) and test against it, so refactoring cannot silently invalidate the suite.
4. **Set measurable NFR thresholds now**: page-weight budget, LCP/CLS targets, named browsers, WCAG 2.2 AA, 320 px minimum, defined no-JS behaviour. "Fast" and "accessible" cannot pass or fail.
5. **Pre-register the peer test**: three tasks, success criteria, severity scale, hesitation recorded verbatim. Otherwise it becomes a compliment session with no traceability value.

### Reviewer verdict

**Conditional go.** The single-page trilingual architecture is right, needs no build step, and the inspected markup already honours the hardest constraints: no grades, no personal contact data, no third-party faces, no trackers. Remaining risks are evidentiary, not technical.

**Go/no-go conditions**
- Mailbox confirmed by its owner; no phone, address, or ID anywhere.
- Every factual claim carries a source note or is rewritten as aspiration.
- Course cards separate completed from in-progress; no grade data anywhere.
- Asset audit passes; theatre permission documented or illustration retained.
- kk/ru/en key parity proven by a check, not by eye.
- 12+ tests with recorded results, peer notes, and a live free-host URL.
- Reflection present and within 400–600 words.
