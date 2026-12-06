# AI exchange 06 — Independent first-time visitor and release QA
- Tool: DeepSeek Harness coding agent
- Model: deepseek-flash
- Date: 2026-12-06 (Asia/Qyzylorda)
- Prompt: see "Prompt sent" section below
- Status: independent AI review; human peer test remains outstanding

## Prompt sent

You are an independent first-time visitor and release QA reviewer. This is AI exchange 6 of 6 for a student portfolio project's AI evidence log. You are not the author. You are an AI reviewer, not a human peer tester — say so explicitly.

Read and inspect:
- `tsis01-abu-nurbol/site/index.html`
- `tsis01-abu-nurbol/site/translations.js`
- `tsis01-abu-nurbol/evidence/test-results.json`
- `tsis01-abu-nurbol/evidence/axe-results.json`
- `tsis01-abu-nurbol/evidence/screenshots/desktop-hero-en.png`
- `tsis01-abu-nurbol/evidence/screenshots/desktop-contact-en.png`
- `tsis01-abu-nurbol/evidence/screenshots/mobile-hero-kk.png`
- `tsis01-abu-nurbol/evidence/screenshots/mobile-menu-kk.png`
Do not modify any file.

Simulate a 90-second first visit as a recruiter or internship lead:
1. What is clear in the first screen? What is confusing or missing?
2. Does the page prove the claims (education, projects, experience) or merely assert them?
3. Are there trust, privacy, or tone problems?
4. Is the trilingual experience credible at a glance, or does anything look machine-translated?
5. Would you shortlist this student for a first internship? Why / why not?
6. Give a release verdict: ship, ship with fixes, or block. List any must-fix items with exact text/locations.

Then explicitly record the limits of this review: no live deployment, no human participant, no manual screen-reader session, no real device lab.

Write the complete response to `tsis01-abu-nurbol/ai_logs/exchange-06-final-qa.md` with this exact header:
# AI exchange 06 — Independent first-time visitor and release QA
- Tool: DeepSeek Harness coding agent
- Model: deepseek-flash
- Date: 2026-12-06 (Asia/Qyzylorda)
- Prompt: see "Prompt sent" section below
- Status: independent AI review; human peer test remains outstanding

Then include `## Prompt sent` with this prompt verbatim and `## Complete AI response` with your review (700-1000 words). Reply to me with only a one-line confirmation.

## Complete AI response

**Reviewer disclosure.** I am an AI reviewer (DeepSeek Harness, deepseek-flash), not a human recruiter, peer tester, or accessibility auditor. I read the source, the evidence artifacts, and four screenshots. This is a simulated first visit.

**1. The first 90 seconds.** In ten seconds I know this is a named third-year Information Systems student at KBTU, in Almaty, open to internships, with two clear actions and a distinctive identity. Name, institution, year, availability and location sit above the fold, and the hierarchy is strong — "Systems. / Stories." is memorable and the single red accent is disciplined. What is missing is what a recruiter scans for: proof I can click. No CV, GitHub, personal email, or project link appears on the first screen, and "See selected work" leads to three case studies that also have nothing clickable. The lead sentence conveys attitude, not capability; I cannot tell whether he writes front-end, back-end, or data. One line — "Front-end: HTML/CSS/JS, CV below" — would fix it.

**2. Claims versus proof.** Mostly assertion. Experience lists three roles, but only UNT Center is external and none is dated; "Current" is the page's only temporal anchor. Projects are original SVG illustrations, not screenshots of running software: "Source is private while the app is still in development," and "A playable upload is not public yet." No code, no demo, no build. Coursework is unverifiable by design, which is fine, but the page's promise to "explain every decision" is unbacked because the decision log is not linked. The only artifact that proves anything is the page itself, and it is the portfolio's strongest item: hand-coded, CSP-hardened, dependency-free, with a real focus trap and working validation. That should be the headline claim.

**3. Trust, privacy, tone.** Privacy is over-explained until it raises suspicion. The "no GPA, grades, transcript, student ID, phone number, or home address" disclaimer appears in Education, again in Contact, again in the footer; three repetitions of what is absent read defensive, and a recruiter may infer the transcript is the problem. Worse, two passages address the assessor rather than the visitor: index.html:194 explains that the school name "is intentionally omitted ... would publish a personal identifier"; index.html:326 ends "The full source and decision log are included in the submission"; footer:491 opens "This is an academic portfolio." Each breaks the professional frame. There is quiet inflation — a personal project titled "Founder & Developer," a school play turned into a stat ("1st / school theatre award"), a course exercise listed under Experience — and Goals over-corrects with "not a claim of affiliation" and "These are aspirations." Finally, the footer credits the site solely to the student while the submission ships six AI exchange logs; one honest line about AI assistance would cost nothing. A shared coordinator inbox (site_3course@kbtu.kz) is a defensible privacy choice but adds friction and no direct reply path.

**4. Trilingual credibility.** At a glance, credible and better than most student work: all three versions render, lang and titles switch correctly, Kazakh uses real Cyrillic with correct diacritics (Абу Нұрбол, Әңгімелер), navigation and validation strings are localised, and no English leaks into the KK or RU screenshots. Under reading, the fingerprints of translation-by-transfer appear. "A builder with a theatre kid's instincts" is calqued literally in both languages — RU "Инженер с инстинктами театрального ребёнка" (translations.js:326) and KK "Театр баласының түйсігі бар инженер" (:578); a native editor would write "с театральной жилкой." Kazakh renders "Coursework build" as "Оқу құрылымы" — "study structure" — at :669, where "Курстық жұмыс" is meant. The Kazakh stat block also breaks parallelism ("3-курс" over "ҚБТУ-да," :583–584), and "the space between" becomes "between them." Nothing is embarrassing; several things are not native.

**5. Shortlist?** Yes, conditionally — for a front-end or web internship, not yet for a general software role. The craft is what a junior web team wants, and the writing has a point of view. But I cannot verify a single project, and there is no CV, no dates, no repository. I would shortlist for a screening call and open with "send me two links."

**6. Verdict: ship with fixes.** Nothing blocks publication; several things block it from doing its job.

Must-fix:
1. index.html:194 — delete the school-omission justification; replace with one neutral line ("Secondary education, Kazakhstan"). Mirror in translations.js:355 (RU) and :607 (KK).
2. index.html:326 — remove "and decision log are included in the submission"; index.html:491 — remove "This is an academic portfolio."
3. translations.js:669 — "Оқу құрылымы" → "Курстық жұмыс"; re-edit the :326 and :578 section titles idiomatically.
4. Add date ranges to every experience entry (index.html:225–280) and a CV/repository link to the hero actions (index.html:85–91).
5. index.html:14 — og:image is a relative path; make it absolute and add og:url, or LinkedIn shares render without a card.
6. styles.css:239–269 with app.js:192 — the mobile menu is an in-flow panel while body is scroll-locked; on viewports around 568 px tall the final items become unreachable. Make the panel scrollable or fixed.
7. Re-measure contrast manually: axe recorded zero violations but marked color-contrast "incomplete" for every tested element in all six runs (axe-results.json), so WCAG contrast is unverified, not passed.

**Limits of this review.** No live deployment: I read static files and the saved screenshots; the only URL in the evidence is http://127.0.0.1:8080. No human participant: no recruiter, student, or peer tester took part, and the hiring judgement is simulated by an AI. No manual screen-reader session: I did not drive NVDA, JAWS, or VoiceOver, so focus order, announcements, and reading order are inferred from source and the author's test log rather than heard. No real device lab: mobile evidence is a 390×844 emulation, so touch targets, iOS Safari behaviour, low-end performance, and real network conditions are untested. I am also not a native Kazakh or Russian speaker; the translation findings need native confirmation. The 25/25 test results and axe output are the author's own artifacts and were not regenerated.
