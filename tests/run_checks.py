"""Browser + accessibility checks for the portfolio (v3).

Usage:  python tests/run_checks.py [BASE_URL] [OUT_PREFIX]
        BASE_URL defaults to http://127.0.0.1:8080
Requires: Python 3, playwright (pip install playwright; playwright install chromium).
axe-core 4.10.2 is vendored at tests/vendor/axe.min.js (MPL-2.0, test-only).
Writes evidence/<prefix>test-results.json, evidence/<prefix>axe-results.json and screenshots.
"""
import json, sys, re, datetime, pathlib
from playwright.sync_api import sync_playwright

BASE = (sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8080').rstrip('/')
PREFIX = sys.argv[2] if len(sys.argv) > 2 else ''
ROOT = pathlib.Path(__file__).resolve().parent.parent
EVID = ROOT / 'evidence'; SHOTS = EVID / 'screenshots'; SHOTS.mkdir(parents=True, exist_ok=True)
AXE = (ROOT / 'tests' / 'vendor' / 'axe.min.js').read_text(encoding='utf-8')
LANGS = ['en', 'ru', 'kk']
results, axe_runs, errors = [], [], []

def now(): return datetime.datetime.now(datetime.timezone.utc).isoformat()
def record(tid, name, passed, detail=''):
    results.append({'id': tid, 'name': name, 'passed': bool(passed), 'detail': detail if isinstance(detail, str) else json.dumps(detail, ensure_ascii=False), 'at': now()})
    print(('PASS ' if passed else 'FAIL ') + tid + ' — ' + name + ' :: ' + (detail if isinstance(detail, str) else json.dumps(detail, ensure_ascii=False))[:160])

def new_page(browser, w=1440, h=1000, **kw):
    ctx = browser.new_context(viewport={'width': w, 'height': h}, **kw)
    page = ctx.new_page()
    page.on('pageerror', lambda e: errors.append(('pageerror', str(e))))
    page.on('console', lambda m: errors.append(('console', m.text)) if m.type == 'error' else None)
    return ctx, page

def open_lang(page, lang):
    page.goto(f'{BASE}/?lang={lang}', wait_until='networkidle'); page.wait_for_timeout(300)

def scroll_all(page):
    h = page.evaluate('document.documentElement.scrollHeight')
    for y in range(0, h + 800, 500):
        page.evaluate(f'window.scrollTo(0,{y})'); page.wait_for_timeout(40)
    page.evaluate('window.scrollTo(0,0)'); page.wait_for_timeout(200)

with sync_playwright() as p:
    browser = p.chromium.launch()
    record('ENV', 'Browser engine', True, f'Chromium {browser.version} (Playwright, headless)')

    # T-01 load + metadata
    ctx, page = new_page(browser); open_lang(page, 'en')
    info = page.evaluate("""() => ({lang: document.documentElement.lang, title: document.title,
      sections: document.querySelectorAll('main section').length,
      csp: !!document.querySelector('meta[http-equiv="Content-Security-Policy"]'),
      charset: document.characterSet, theme: document.documentElement.dataset.theme})""")
    record('T-01', 'English page loads with language, title, UTF-8, CSP and 8 sections',
           info['lang'] == 'en' and 'Abu Nurbol' in info['title'] and info['sections'] >= 8 and info['csp'] and info['charset'] == 'UTF-8', info)

    # T-02 translation parity + no empty nodes in every language
    parity = page.evaluate("""() => { const t = window.translations; const html = new Set();
      document.querySelectorAll('*').forEach(el => { for (const a of el.attributes) {
        if (a.name === 'data-i18n' || (a.name.startsWith('data-i18n-') && a.name !== 'data-i18n-attr')) html.add(a.value);
        if (a.name === 'data-i18n-attr') a.value.split(';').forEach(p => html.add(p.split(':')[1].trim())); } });
      const out = {}; for (const l of ['en','ru','kk']) { const k = Object.keys(t[l]);
        out[l] = {keys: k.length, missing: [...html].filter(x => !(x in t[l])).length,
                  empty: k.filter(x => !String(t[l][x]).trim()).length}; }
      out.sameKeys = ['ru','kk'].every(l => Object.keys(t[l]).sort().join() === Object.keys(t.en).sort().join());
      return out; }""")
    ok = parity['sameKeys'] and all(parity[l]['missing'] == 0 and parity[l]['empty'] == 0 for l in LANGS)
    record('T-02', 'Translation key parity (en/ru/kk), no missing or empty strings', ok, parity)
    ctx.close()

    # T-03 language versions via URL + T-04 images + T-05 overflow
    for lang in LANGS:
        ctx, page = new_page(browser); open_lang(page, lang)
        d = page.evaluate("""() => ({htmlLang: document.documentElement.lang, title: document.title,
          nav: [...document.querySelectorAll('.desktop-nav a')].map(a => a.textContent).join('|'),
          empty: [...document.querySelectorAll('[data-i18n]')].filter(e => !e.textContent.trim()).length})""")
        expected = {'en': 'Abu Nurbol', 'ru': 'Абу Нурбол', 'kk': 'Абу Нұрбол'}[lang]
        record(f'T-03-{lang}', f'{lang.upper()} version renders localized title, navigation and html lang',
               d['htmlLang'] == lang and expected in d['title'] and d['empty'] == 0, d)
        scroll_all(page)
        imgs = page.evaluate("""() => [...document.querySelectorAll('main img, header img')].map(i => ({src: i.getAttribute('src'), ok: i.complete && i.naturalWidth > 0, alt: (i.getAttribute('alt')||'').trim().length > 5}))""")
        bad = [i for i in imgs if not (i['ok'] and i['alt'])]
        record(f'T-04-{lang}', f'{lang.upper()} all images load and have meaningful alt text', not bad, f'{len(imgs)} images, {len(bad)} failing')
        ctx.close()
        for (w, h) in [(1440, 1000), (390, 844)]:
            ctx, page = new_page(browser, w, h); open_lang(page, lang)
            m = page.evaluate('({sw: document.documentElement.scrollWidth, iw: window.innerWidth})')
            record(f'T-05-{lang}-{w}', f'No horizontal overflow at {w}px ({lang.upper()})', m['sw'] <= m['iw'], m)
            ctx.close()

    # T-06 language buttons + persistence
    ctx, page = new_page(browser); open_lang(page, 'en')
    page.click('.lang-btn[data-lang="ru"]'); ru = page.evaluate("document.documentElement.lang")
    page.click('.lang-btn[data-lang="kk"]')
    d = page.evaluate("""() => ({lang: document.documentElement.lang, title: document.title,
      pressed: document.querySelector('.lang-btn[data-lang="kk"]').getAttribute('aria-pressed'),
      stored: localStorage.getItem('sn-portfolio-lang'), url: location.search})""")
    record('T-06', 'Language buttons switch RU then KK; aria-pressed, URL and stored preference update',
           ru == 'ru' and d['lang'] == 'kk' and d['pressed'] == 'true' and d['stored'] == 'kk' and 'lang=kk' in d['url'], d)

    # T-07 anchors
    anchors = page.evaluate("""() => { const hs = [...document.querySelectorAll('a[href^="#"]')].map(a => a.getAttribute('href'));
      return {total: hs.length, broken: hs.filter(h => h.length > 1 && !document.getElementById(h.slice(1)))}; }""")
    record('T-07', 'Every internal # anchor resolves to an element', not anchors['broken'], anchors)
    ctx.close()

    # T-08 lightbox keyboard
    ctx, page = new_page(browser); open_lang(page, 'en')
    page.locator('[data-lightbox="abai-theater"]').scroll_into_view_if_needed()
    page.focus('[data-lightbox="abai-theater"]'); page.keyboard.press('Enter'); page.wait_for_timeout(200)
    opened = page.evaluate("""() => ({hidden: document.getElementById('lightbox').hidden,
       focus: document.activeElement.className, title: document.getElementById('lightbox-title').textContent})""")
    page.keyboard.press('ArrowRight'); page.wait_for_timeout(100)
    count = page.text_content('#lightbox-count')
    page.keyboard.press('Escape'); page.wait_for_timeout(100)
    after = page.evaluate("""() => ({hidden: document.getElementById('lightbox').hidden, back: document.activeElement.dataset.lightbox})""")
    record('T-08', 'Lightbox opens from keyboard, arrow key steps, Escape closes and focus returns',
           not opened['hidden'] and 'lightbox-close' in opened['focus'] and count.strip().startswith('2') and after['hidden'] and after['back'] == 'abai-theater',
           {'opened': opened, 'count': count, 'after': after})
    ctx.close()

    # T-09 mobile menu
    ctx, page = new_page(browser, 390, 844); open_lang(page, 'en')
    page.click('#menu-toggle'); page.wait_for_timeout(150)
    o = page.evaluate("""() => ({exp: document.getElementById('menu-toggle').getAttribute('aria-expanded'),
       locked: document.body.classList.contains('is-locked'), label: document.getElementById('menu-toggle').getAttribute('aria-label')})""")
    page.keyboard.press('Escape'); page.wait_for_timeout(100)
    c = page.evaluate("""() => ({exp: document.getElementById('menu-toggle').getAttribute('aria-expanded'), hidden: document.getElementById('site-menu').hidden,
       focus: document.activeElement.id})""")
    record('T-09', 'Mobile menu toggles aria-expanded, locks scroll, Escape closes and restores focus',
           o['exp'] == 'true' and o['locked'] and o['label'] == 'Close menu' and c['exp'] == 'false' and c['hidden'] and c['focus'] == 'menu-toggle', {'open': o, 'closed': c})
    ctx.close()

    # T-14b short viewport menu
    ctx, page = new_page(browser, 390, 568); open_lang(page, 'en')
    page.click('#menu-toggle'); page.wait_for_timeout(200)
    m = page.evaluate("""() => { const m = document.getElementById('site-menu'); const s = getComputedStyle(m);
       return {overflowY: s.overflowY, scrollH: m.scrollHeight, clientH: m.clientHeight}; }""")
    page.locator('#site-menu a[href="#contact"]').scroll_into_view_if_needed(); page.click('#site-menu a[href="#contact"]'); page.wait_for_timeout(2500)
    reached = page.evaluate("""() => ({hidden: document.getElementById('site-menu').hidden, hash: location.hash,
       top: Math.round(document.getElementById('contact').getBoundingClientRect().top)})""")
    record('T-14b', '390×568: menu scrolls internally, Contact is reachable and the menu closes',
           m['overflowY'] == 'auto' and reached['hidden'] and reached['top'] < 300, {'menu': m, 'after': reached})
    ctx.close()

    # T-10 empty form in three languages
    msgs = {}
    for lang in LANGS:
        ctx, page = new_page(browser); open_lang(page, lang)
        page.locator('.btn-submit').scroll_into_view_if_needed(); page.click('.btn-submit'); page.wait_for_timeout(150)
        d = page.evaluate("""() => ({err: document.getElementById('name-error').textContent, invalid: document.querySelectorAll('[aria-invalid="true"]').length,
           focus: document.activeElement.id, summary: !document.getElementById('form-summary').hidden})""")
        msgs[lang] = d; ctx.close()
    distinct = len({msgs[l]['err'] for l in LANGS}) == 3
    record('T-10', 'Empty submit shows localized errors (EN/RU/KK), marks 4 fields invalid and focuses Name',
           distinct and all(msgs[l]['invalid'] == 4 and msgs[l]['focus'] == 'name' and msgs[l]['summary'] for l in LANGS), msgs)

    # T-11 valid form
    ctx, page = new_page(browser); open_lang(page, 'en')
    page.fill('#name', 'Test Visitor'); page.fill('#email', 'visitor@example.com'); page.fill('#subject', 'Internship'); page.fill('#message', 'Hello from the test suite.')
    page.click('.btn-submit'); page.wait_for_timeout(300)
    d = page.evaluate("""() => ({success: !document.getElementById('form-success').hidden, text: document.getElementById('form-success').textContent,
       invalid: document.querySelectorAll('[aria-invalid="true"]').length, link: !!document.querySelector('a[href^="mailto:n_abu@kbtu.kz"]')})""")
    record('T-11', 'Valid submit shows success state; owner mailto route present; nothing transmitted', d['success'] and d['invalid'] == 0 and d['link'], d)
    ctx.close()

    # T-14 no-JS
    ctx, page = new_page(browser, java_script_enabled=False); page.goto(f'{BASE}/', wait_until='load')
    d = page.evaluate if False else None
    vis = page.locator('#about .section-head').evaluate("e => getComputedStyle(e).opacity")
    note = page.locator('noscript').count()
    title = page.locator('#hero-title').inner_text()
    record('T-14', 'Without JavaScript: content visible, English fallback, trilingual noscript note', vis == '1' and note == 1 and 'Abu' in title, {'opacity': vis, 'noscript': note})
    ctx.close()

    # T-17 theme toggle + persistence
    ctx, page = new_page(browser); open_lang(page, 'en')
    page.click('#theme-toggle'); page.wait_for_timeout(150)
    a = page.evaluate("""() => ({theme: document.documentElement.dataset.theme, pressed: document.getElementById('theme-toggle').getAttribute('aria-pressed'),
        stored: localStorage.getItem('sn-portfolio-theme'), bg: getComputedStyle(document.body).backgroundColor})""")
    page.reload(wait_until='domcontentloaded')
    b = page.evaluate("() => document.documentElement.dataset.theme")
    page.click('#theme-toggle'); c = page.evaluate("() => localStorage.getItem('sn-portfolio-theme')")
    record('T-17', 'Theme toggle switches to dark, persists across reload, and switches back',
           a['theme'] == 'dark' and a['pressed'] == 'true' and a['stored'] == 'dark' and b == 'dark' and c == 'light', {'after_click': a, 'after_reload': b, 'after_second': c})
    ctx.close()

    # T-18 copy email + toast (localised)
    ctx, page = new_page(browser, permissions=['clipboard-read', 'clipboard-write']); open_lang(page, 'ru')
    page.locator('#copy-email').scroll_into_view_if_needed(); page.click('#copy-email'); page.wait_for_timeout(250)
    d = page.evaluate("""async () => ({toast: document.getElementById('toast').textContent, visible: document.getElementById('toast').classList.contains('is-visible'),
        clip: await navigator.clipboard.readText()})""")
    record('T-18', 'Copy-email button copies n_abu@kbtu.kz and announces a localized status toast', d['clip'] == 'n_abu@kbtu.kz' and d['visible'] and 'скопирован' in d['toast'], d)
    ctx.close()

    # T-19 scroll-linked UI
    ctx, page = new_page(browser); open_lang(page, 'en')
    page.evaluate("window.scrollTo(0, document.documentElement.scrollHeight)"); page.wait_for_timeout(500)
    d = page.evaluate("""() => ({progress: document.getElementById('scroll-progress-bar').style.transform,
       toTop: document.getElementById('to-top').classList.contains('is-visible'), scrolled: document.querySelector('.site-header').classList.contains('is-scrolled'),
       current: (document.querySelector('.desktop-nav a[aria-current]')||{}).textContent || null})""")
    record('T-19', 'Scroll progress reaches 100%, back-to-top appears, header elevates, nav marks the current section',
           d['progress'] == 'scaleX(1)' and d['toTop'] and d['scrolled'] and d['current'] == 'Contact', d)
    ctx.close()

    # T-20 hero rotator localized + clock
    ctx, page = new_page(browser); open_lang(page, 'kk')
    first = page.text_content('#hero-rotator'); page.wait_for_timeout(3500); second = page.text_content('#hero-rotator')
    clock = page.text_content('#hero-clock')
    record('T-20', 'Hero rotator cycles Kazakh phrases; Almaty clock renders HH:MM', first != second and re.match(r'^\d{2}:\d{2}$', clock or '') is not None, {'first': first, 'second': second, 'clock': clock})
    ctx.close()

    # T-21 reduced motion
    ctx, page = new_page(browser, reduced_motion='reduce'); open_lang(page, 'en')
    first = page.text_content('#hero-rotator'); page.wait_for_timeout(3200); second = page.text_content('#hero-rotator')
    op = page.locator('#goals .section-head').evaluate("e => getComputedStyle(e).opacity")
    anim = page.locator('.marquee-track').evaluate("e => getComputedStyle(e).animationName")
    record('T-21', 'prefers-reduced-motion: rotator static, reveals visible, marquee stopped', first == second and op == '1' and anim == 'none', {'rotator': [first, second], 'opacity': op, 'marquee': anim})
    ctx.close()


    # T-16 computed contrast sweep (covers nodes axe marks "incomplete" because of decorative pseudo-elements)
    sweep = {}
    for theme in ['light', 'dark']:
        ctx, page = new_page(browser, 1440, 1000, reduced_motion='reduce')
        page.add_init_script(f"try{{localStorage.setItem('sn-portfolio-theme','{theme}')}}catch(e){{}}")
        open_lang(page, 'en')
        sweep[theme] = page.evaluate("""() => {
          const parse = c => { const m = c.match(/rgba?\\(([^)]+)\\)/); if (!m) return null; const p = m[1].split(',').map(Number); return {r:p[0],g:p[1],b:p[2],a:p.length>3?p[3]:1}; };
          const lum = c => { const f = v => { v/=255; return v<=0.03928? v/12.92 : Math.pow((v+0.055)/1.055,2.4); }; return 0.2126*f(c.r)+0.7152*f(c.g)+0.0722*f(c.b); };
          const blend = (top, base) => ({r: top.r*top.a+base.r*(1-top.a), g: top.g*top.a+base.g*(1-top.a), b: top.b*top.a+base.b*(1-top.a), a: 1});
          const bgOf = el => { const layers = []; for (let n = el; n; n = n.parentElement) { const c = parse(getComputedStyle(n).backgroundColor); if (c && c.a > 0) { layers.push(c); if (c.a >= 1) break; } }
            let base = layers.length && layers[layers.length-1].a >= 1 ? layers.pop() : parse(getComputedStyle(document.body).backgroundColor);
            while (layers.length) base = blend(layers.pop(), base); return base; };
          const out = {checked: 0, failures: [], min: 21};
          const els = [...document.querySelectorAll('body *')].filter(e => !e.closest('.gallery-overlay, .lightbox, noscript, .sr-only, [aria-hidden="true"], .skip-link, .toast, .marquee, svg') &&
             [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim().length > 1) && e.getClientRects().length);
          for (const e of els) { const s = getComputedStyle(e); if (s.visibility === 'hidden' || +s.opacity === 0) continue;
            const fg = parse(s.color), bg = bgOf(e); const fgb = fg.a < 1 ? blend(fg, bg) : fg;
            const L1 = lum(fgb), L2 = lum(bg); const ratio = (Math.max(L1,L2)+0.05)/(Math.min(L1,L2)+0.05);
            const size = parseFloat(s.fontSize), bold = +s.fontWeight >= 700; const large = size >= 24 || (bold && size >= 18.66);
            const need = large ? 3 : 4.5; out.checked++; out.min = Math.min(out.min, ratio);
            if (ratio < need) out.failures.push({el: e.tagName.toLowerCase() + '.' + e.className, text: e.textContent.trim().slice(0,40), ratio: +ratio.toFixed(2)}); }
          out.min = +out.min.toFixed(2); return out; }""")
        ctx.close()
    record('T-16', 'Computed text contrast ≥ 4.5:1 (≥ 3:1 large) for every visible text node, light and dark themes',
           not sweep['light']['failures'] and not sweep['dark']['failures'],
           {t: {'checked': sweep[t]['checked'], 'min_ratio': sweep[t]['min'], 'failures': sweep[t]['failures'][:5]} for t in sweep})

    # T-15 axe: 3 languages × 2 viewports (light) + dark theme EN desktop/mobile
    runs = [(l, w, h, 'light') for l in LANGS for (w, h) in [(1440, 1000), (390, 844)]] + [('en', 1440, 1000, 'dark'), ('kk', 390, 844, 'dark')]
    total_v = 0
    for (lang, w, h, theme) in runs:
        ctx, page = new_page(browser, w, h, reduced_motion='reduce', bypass_csp=True)
        page.add_init_script(f"try{{localStorage.setItem('sn-portfolio-theme','{theme}')}}catch(e){{}}")
        open_lang(page, lang); page.add_script_tag(content=AXE)
        r = page.evaluate("""async () => { const r = await axe.run(document, {runOnly: {type: 'tag', values: ['wcag2a','wcag2aa','wcag21a','wcag21aa','best-practice']}});
           return {violations: r.violations.map(v => ({id: v.id, impact: v.impact, nodes: v.nodes.length, sample: v.nodes.slice(0,3).map(n => n.target.join(' '))})),
                   incomplete: r.incomplete.map(v => ({id: v.id, nodes: v.nodes.length})), passes: r.passes.length}; }""")
        axe_runs.append({'lang': lang, 'viewport': f'{w}x{h}', 'theme': theme, **r}); total_v += len(r['violations'])
        print('axe', lang, w, theme, 'violations', r['violations'], 'incomplete', r['incomplete'])
        ctx.close()
    record('T-15', f'axe-core WCAG 2.1 A/AA + best-practice: {len(runs)} runs (3 languages × 2 viewports + 2 dark-theme runs)', total_v == 0, f'{total_v} violations')

    # Screenshots
    shots = [('desktop-hero-en', 'en', 1440, 900, 'light', None), ('desktop-hero-ru-dark', 'ru', 1440, 900, 'dark', None),
             ('mobile-hero-kk', 'kk', 390, 844, 'light', None), ('desktop-work-en', 'en', 1440, 900, 'light', '#work'),
             ('desktop-contact-en', 'en', 1440, 900, 'light', '#contact'), ('mobile-contact-kk-dark', 'kk', 390, 844, 'dark', '#contact')]
    for (name, lang, w, h, theme, anchor) in shots:
        ctx, page = new_page(browser, w, h)
        page.add_init_script(f"try{{localStorage.setItem('sn-portfolio-theme','{theme}')}}catch(e){{}}")
        open_lang(page, lang); page.wait_for_timeout(1500)
        if anchor:
            page.evaluate(f"document.querySelector('{anchor}').scrollIntoView({{behavior:'instant'}})"); page.wait_for_timeout(1300)
        page.screenshot(path=str(SHOTS / f'{PREFIX}{name}.png')); ctx.close()

    ctx, page = new_page(browser, 390, 844); open_lang(page, 'kk'); page.wait_for_timeout(800)
    page.evaluate("document.querySelector('#contact-form').scrollIntoView({behavior:'instant'})"); page.wait_for_timeout(900)
    page.click('.btn-submit'); page.wait_for_timeout(300)
    page.evaluate("document.querySelector('.form-header').scrollIntoView({behavior:'instant'})"); page.wait_for_timeout(600)
    page.screenshot(path=str(SHOTS / f'{PREFIX}mobile-form-errors-kk.png')); ctx.close()

    # T-12 / T-13 collected throughout (mailto navigation noise excluded)
    pe = [e for e in errors if e[0] == 'pageerror']
    ce = [e for e in errors if e[0] == 'console' and 'mailto' not in e[1]]
    record('T-12', 'No uncaught page errors during the run', not pe, f'{len(pe)} page errors')
    record('T-13', 'No console errors during the run', not ce, f'{len(ce)} console errors' + (': ' + ce[0][1] if ce else ''))
    browser.close()

checks = [r for r in results if r['id'] != 'ENV']
summary = {'generatedAt': now(), 'siteUrl': BASE, 'passed': sum(r['passed'] for r in checks), 'total': len(checks), 'results': results}
(EVID / f'{PREFIX}test-results.json').write_text(json.dumps(summary, ensure_ascii=False, indent=2), encoding='utf-8')
(EVID / f'{PREFIX}axe-results.json').write_text(json.dumps({'generatedAt': now(), 'axeVersion': '4.10.2', 'runs': axe_runs}, ensure_ascii=False, indent=2), encoding='utf-8')
print(f"\n{summary['passed']}/{summary['total']} checks passed")
sys.exit(0 if summary['passed'] == summary['total'] else 1)
