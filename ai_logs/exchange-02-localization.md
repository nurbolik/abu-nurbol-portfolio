# AI exchange 02 — Kazakh/Russian localization audit
- Tool: DeepSeek Harness coding agent
- Model: deepseek-flash
- Date: 2026-12-06 (Asia/Qyzylorda)
- Prompt: see "Prompt sent" section below
- Status: findings reviewed; accepted corrections applied by the student/agent

## Prompt sent

You are a trilingual editor and localization QA reviewer (Kazakh, Russian, English). This is AI exchange 2 of 6 for a student portfolio project's AI evidence log.

Read `tsis01-abu-nurbol/site/translations.js` and `tsis01-abu-nurbol/site/index.html`. Do not modify any files. Audit the Kazakh and Russian versions against the English source.

Focus on:
- natural, idiomatic Kazakh and Russian rather than literal machine translation;
- consistent terminology for "Information Systems", "School of Information Technologies and Engineering", "coursework", "internship", "career counselor", "lightbox", "privacy";
- any untranslated English left in a user-facing string, or strings whose meaning drifted;
- grammar, case government, typos, and awkward word order;
- register: professional but warm, first-person portfolio voice;
- whether Kazakh and Russian punctuation/quotation marks are used consistently;
- any UI string that would overflow or read badly on a 390px mobile screen.

Write a precise review (900-1300 words) with:
1. Verdict and overall quality score for each language (1-5).
2. A table of at least 12 concrete issues: key, current text, problem, recommended replacement. Include exact keys from translations.js.
3. A shorter list of things that are already good and should not be changed.
4. Any remaining English fallback or placeholder text.
5. A final recommendation: ship, ship with fixes, or block.

Do not rewrite the entire file. Do not invent new personal facts. Clearly separate objective errors from stylistic preferences.

Write the complete response to `tsis01-abu-nurbol/ai_logs/exchange-02-localization.md` with this exact header:
# AI exchange 02 — Kazakh/Russian localization audit
- Tool: DeepSeek Harness coding agent
- Model: deepseek-flash
- Date: 2026-12-06 (Asia/Qyzylorda)
- Prompt: see "Prompt sent" section below
- Status: findings reviewed; accepted corrections applied by the student/agent

Then include `## Prompt sent` with this prompt verbatim and `## Complete AI response` with your full review. Reply to me with only a one-line confirmation.

## Complete AI response

### 1. Verdict and scores

**Russian 4/5. Kazakh 3/5. Verdict: ship with fixes; nothing is a blocker.**

Both languages are complete, readable, and clearly written by someone who read the English rather than pasting it into a translator. The long paragraphs — `about.p2`, `work.intro`, `exp.unt.body` — are idiomatic, and the register (first person, warm, never bureaucratic) is right.

The defects cluster. Russian loses points for heading calques (`work.title`, `about.title`) and Latin words left mid-sentence. Kazakh loses more: grammar errors survive, a claim is dropped, and the false friend `жоба` recurs three times. A native reader catches these in ten seconds.

I inspected the files only — no render, no test run. A programmatic comparison found **247 keys in each of `en`, `ru`, `kk`, with zero missing or duplicated**. That belongs in the evidence log.

### 2. Issues

`Error` = objective (grammar, meaning, untranslated text). `Style` = defensible preference.

| # | Key | Current text | Class | Problem | Recommended replacement |
|---|---|---|---|---|---|
| 1 | `hero.lead` (kk) | "…адамдардың **онымен** қалай жұмыс істейтінін зерттеймін…" | Error | `бағдарламалар` is plural, `онымен` singular. Russian gets it right ("с ними"). | "…адамдардың **олармен** қалай жұмыс істейтінін…" |
| 2 | `work.title` (ru / kk) | "Небольшие **сборки** с реальными ограничениями." / "…шағын **құрылымдар**." | Error | Both mistranslate "builds": ru `сборка` = assembly/artifact, kk `құрылым` = structure. | ru: "Небольшие **проекты** в реальных ограничениях." kk: "…шағын **жобалар**." |
| 3 | `work.process3.body` (kk) | "**Тек** ұнамсыз пиксельді **емес**, кідірген сәтті түзету." | Error | Kazakh needs `тек … ғана емес`; without `ғана` the negation reads "not the pixel". | "Тек көзге түскен пиксельді **ғана емес**, адам кідірген сәтті түзету." |
| 4 | `contact.privacyBody`, `form.note` (kk) | "…пошта қолданбасында **жоба** ашады." | Error | `жоба` alone = "project"; a mail draft is `хаттың жобасы`. The privacy note says the form opens a project. | "…пошта қолданбасында **хаттың жобасын** ашады." |
| 5 | `form.success` (kk) | "ҚБТУ-дың 3-курс координаторына арналған **жобамен** пошта қолданбасы ашылуы керек." | Error | Inverted order; instrumental `жобамен`; label disagrees with `contact.emailLabel`. | "Пошта қолданбасында ҚБТУ-дың 3-курс студенттерінің координаторына арналған хаттың жобасы ашылуы керек." |
| 6 | `edu.kbtu.degree` (ru / kk) | "Бакалавриат по информационным системам" / "…бакалавриаты" | Error | Names the programme, not the degree ("BSc"). | ru: "Бакалавр информационных систем"; kk: "Ақпараттық жүйелер бакалавры" |
| 7 | `exp.unity.b3` (kk) | "**Құрылымды** және көлемге қатысты ымыраларды құжаттадым." | Error | "the build" → `құрылым` ("structure"), same slip as #2. | "**Жинақтауды** және көлемге қатысты ымыраларды құжаттадым." |
| 8 | `edu.high.body` (ru / kk) | "…и **раскрывает** личный идентификатор…" / "…**жария етеді**." | Error | English is conditional ("**would** publish"); both state it as fact, changing the ethics claim. ru also needs "мало что добавляет". | ru: "…мало что добавляет… и **раскрыло бы** персональные данные…" kk: "…**жария ететін еді**." |
| 9 | `edu.courses.label` (ru / kk) | "**Избранные** пройденные дисциплины" / "**Таңдаулы** өтілген пәндер" | Error | In academic usage `избранные`/`таңдаулы` mean **elective**. English "selected" = a selection of. | ru: "Пройденные дисциплины (выборка)"; kk: "Өтілген пәндердің іріктемесі" |
| 10 | `work.p2.note`, `goals.career.b1` (ru) | "Публичной **playable**-версии…" / "…в **gameplay**- или UI-инженерии." | Error | Untranslated English glued to Russian endings. | "…**сборки для запуска**…" / "…в **геймплей**- или UI-инженерии." |
| 11 | `contact.links` (ru / kk) | "Контакты школы **IT** и инженерии" / "**IT** және инженерия мектебінің…" | Error | Named three ways across `edu.kbtu.meta`, `hero.cardMeta1Value`, here; "IT" untranslated. | ru: "Контакты Школы информационных технологий и инженерии"; kk: "Ақпараттық технологиялар және инженерия мектебінің байланыстары" |
| 12 | `hero.status` (+ `about.side3Value`, `contact.body`) (kk) | "**Тәжірибеге** ашық" | Error | `тәжірибе` = experience **and** internship, while `nav.experience` is already "Тәжірибе". Reads "open to experience". | "**Тағылымдамаға** ашық"; "алғашқы **тағылымдама**" |
| 13 | `nav.beyond` (kk) | "**Хобби**" | Error | Narrows the section and contradicts its own label "Экраннан тыс". | "Экраннан тыс" |
| 14 | `work.p2.body` (kk) | "Unity 6-дағы шағын сахна: ортаны құру…" | Error | Drops "built **to understand the full loop**" — the sentence's purpose. | "Unity 6-дағы **толық циклді түсіну үшін жасалған** шағын сахна: …" |
| 15 | `work.process2.body` (ru) | "Слабая структура **не спасётся** цветом." | Error | Reflexive calque; needs an active clause. | "Если структура слабая, **цвет её не спасёт**." |
| 16 | `exp.unt.b3` (kk) | "Қарым-қатынасты айқын, **құпия** және құрметпен ұстау." | Error | `құпия` = secret; confidentiality as practice is `құпиялылық`. | "…айқын әрі құрметпен ұстап, **құпиялылықты сақтау**." |
| 17 | `about.side1` (kk) | "**Оқып жүрмін**" | Error | Same verb as `about.side2` "Оқимын"; the pair stops contrasting. | "**Үйреніп жүрмін**" |
| 18 | `contact.emailLabel` (kk) | "ҚБТУ · 3-курс студенттерінің координаторы" | Error | 43 tracked uppercase characters in `.mini-label`; wraps mid-phrase at 390px and disagrees with `form.success`. | "ҚБТУ · 3-курс координаторы" |

Two style items I would not block on: `about.title` (ru "с **инстинктами**…" → "с **чутьём**…"; kk "**Театр баласының** түйсігі бар **инженер**" — not a Kazakh collocation, and "builder" became "engineer"), and `work.p1.tag1` ru "Vanilla JS" beside "на чистом JavaScript" in the same card.

### 3. Already good — leave alone

- **Key parity**: 247/247/247, no gaps or duplicates. Keep the parity check in the test suite.
- **Russian prose**: `about.p2`, `work.intro` ("Лучше закончить скромный проект…"), `exp.unt.body`. Native-quality.
- **Kazakh `work.intro`**: "Қорғай алмайтын әдемі макетті көрсеткенше…" — the best sentence in the file.
- **Punctuation and numbers**: «» only in both languages, never straight quotes; em dashes correct ("…первое место, — этот опыт…"); ё consistent; kk hyphenated ordinals (`3-курс`, `1-орын`) and ru "3 курс" each internally consistent.
- **"Information Systems"** holds everywhere: ru "Информационные системы", kk "Ақпараттық жүйелер" (`meta.title`, `brand.role`, `hero.cardSub`).
- **Accessibility strings translated**: `lightbox.*`, `nav.open/close`, `external`, every `*.alt` and `*.open` — usually the first thing left in English.

### 4. English fallback and placeholders

1. **"View ↗" ×5** in `index.html` gallery overlays — hardcoded, never localized; kk/ru visitors see English on every card. Needs a key.
2. **`<noscript>` paragraph** — English-only. Honest, since language switching needs JS, but document it as intentional.
3. **Latin terms**: keep `Vanilla JS`, `Unity 6`, `C#`, `UI`, `GPA`, `ID`; fix `playable`, `gameplay` (#10), `IT` (#11), `cookie` in `footer.note` (→ "cookie-файлы" / "cookie файлдары").
4. **Dead keys**: `contact.direct`, `contact.location`, `form.required`, `lang.short.*`. `form.required` implies a "required" marker that was never wired — use it or drop it. No placeholder or TODO text exists.

### 5. Mobile at 390px

Only `contact.emailLabel` (kk) is a real risk: uppercase Cyrillic in tracked mono at ~300px against ~326px of card width breaks mid-phrase. `exp.unt.meta`, `gallery.*.meta`, `hero.eyebrow` and the `about.stat*.label` strings survive because they wrap in flexible grids at 0.53–0.6rem. `hero.line3` is longer in both target languages and takes an extra line inside the 11ch-capped `.hero-line-small`; shorten it if the hero reads tall.

### 6. Recommendation

**Ship with fixes.** Fix first #1, #4, #5, #16, #17 — grammar and ambiguity a native reader will catch. Then #12 and #2/#7 — the internship term and the "builds" mistranslation that recurs three times. Then #8, #9, #14 (meaning), #11, #13 (consistency), #3, #15 (idiom), and last #18 plus the five hardcoded "View ↗" labels. The Russian set (#6, #9, #10, #15) is polish, not repair.

Do not re-translate the file: most fixes are single-token substitutions, and the paragraphs carrying the portfolio's voice are already its best localization work.
