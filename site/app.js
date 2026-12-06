/* ==========================================================================
   Abu Nurbol — portfolio behaviour (v3)
   Vanilla JavaScript. No dependencies, no network calls, no storage of
   personal data. Only two preferences are stored locally: language and
   colour theme.
   ========================================================================== */

(() => {
  'use strict';

  const translations = window.translations || {};
  const supported = ['kk', 'ru', 'en'];
  const defaultLang = 'en';
  const storageKey = 'sn-portfolio-lang';
  const themeKey = 'sn-portfolio-theme';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  const desktopBreakpoint = 960;

  // Only opt into the reveal animation once the behaviour file has actually run.
  root.classList.remove('no-js');
  root.classList.add('js');

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

  const state = {
    lang: defaultLang,
    lastFocused: null,
    lightboxIndex: 0,
    menuOpen: false
  };

  const galleryItems = [
    {
      id: 'abai-theater',
      src: 'assets/abai-theater.svg',
      titleKey: 'gallery.theater.title',
      metaKey: 'gallery.theater.meta',
      captionKey: 'gallery.theater.caption',
      altKey: 'gallery.theater.alt'
    },
    {
      id: 'barca-childhood',
      src: 'assets/barca-childhood.svg',
      titleKey: 'gallery.barca.title',
      metaKey: 'gallery.barca.meta',
      captionKey: 'gallery.barca.caption',
      altKey: 'gallery.barca.alt'
    },
    {
      id: 'ordabasy-stadium',
      src: 'assets/ordabasy-stadium.svg',
      titleKey: 'gallery.ordabasy.title',
      metaKey: 'gallery.ordabasy.meta',
      captionKey: 'gallery.ordabasy.caption',
      altKey: 'gallery.ordabasy.alt'
    },
    {
      id: 'marvel-comics',
      src: 'assets/marvel-comics.svg',
      titleKey: 'gallery.comics.title',
      metaKey: 'gallery.comics.meta',
      captionKey: 'gallery.comics.caption',
      altKey: 'gallery.comics.alt'
    },
    {
      id: 'pencil-sketch',
      src: 'assets/pencil-sketch.svg',
      titleKey: 'gallery.sketch.title',
      metaKey: 'gallery.sketch.meta',
      captionKey: 'gallery.sketch.caption',
      altKey: 'gallery.sketch.alt'
    },
    {
      id: 'marvel-pulse',
      src: 'assets/marvel-pulse.svg',
      titleKey: 'work.p1.title',
      metaKey: 'work.p1.kicker',
      captionKey: 'work.p1.body',
      altKey: 'work.p1.alt'
    },
    {
      id: 'grantbot',
      src: 'assets/grantbot.png',
      titleKey: 'work.grantbot.title',
      metaKey: 'work.grantbot.kicker',
      captionKey: 'work.grantbot.body',
      altKey: 'work.grantbot.alt'
    },
    {
      id: 'unity-project',
      src: 'assets/unity-project.svg',
      titleKey: 'work.p2.title',
      metaKey: 'work.p2.kicker',
      captionKey: 'work.p2.body',
      altKey: 'work.p2.alt'
    }
  ];

  function t(key) {
    const bundle = translations[state.lang] || translations[defaultLang] || {};
    if (Object.prototype.hasOwnProperty.call(bundle, key)) return bundle[key];
    const fallback = translations[defaultLang] || {};
    if (Object.prototype.hasOwnProperty.call(fallback, key)) {
      console.warn(`Missing ${state.lang} translation for "${key}"`);
      return fallback[key];
    }
    console.warn(`Missing translation for "${key}"`);
    return key;
  }

  function detectLang() {
    const fromQuery = new URLSearchParams(window.location.search).get('lang');
    if (fromQuery && supported.includes(fromQuery.toLowerCase())) return fromQuery.toLowerCase();

    let stored = null;
    try { stored = window.localStorage.getItem(storageKey); } catch (_) { /* storage may be blocked */ }
    if (stored && supported.includes(stored)) return stored;

    const browser = (navigator.language || '').toLowerCase();
    if (browser.startsWith('kk') || browser.startsWith('kaz')) return 'kk';
    if (browser.startsWith('ru')) return 'ru';
    return defaultLang;
  }

  function setMeta() {
    const title = t('meta.title');
    document.title = title;
    $$('meta[data-i18n-attr]').forEach((el) => {
      el.getAttribute('data-i18n-attr').split(';').forEach((pair) => {
        const [attr, key] = pair.split(':').map((part) => part.trim());
        if (attr && key) el.setAttribute(attr, t(key));
      });
    });
    const ogTitle = $('meta[property="og:title"]');
    const ogDescription = $('meta[property="og:description"]');
    if (ogTitle) ogTitle.setAttribute('content', t('meta.ogTitle'));
    if (ogDescription) ogDescription.setAttribute('content', t('meta.ogDescription'));
  }

  function applyLanguage(lang, options = {}) {
    if (!supported.includes(lang)) lang = defaultLang;
    state.lang = lang;
    root.lang = lang;

    $$('[data-i18n]').forEach((el) => {
      el.textContent = t(el.getAttribute('data-i18n'));
    });

    $$('[data-i18n-placeholder]').forEach((el) => {
      el.setAttribute('placeholder', t(el.getAttribute('data-i18n-placeholder')));
    });

    $$('[data-i18n-aria-label]').forEach((el) => {
      el.setAttribute('aria-label', t(el.getAttribute('data-i18n-aria-label')));
    });

    $$('[data-i18n-alt]').forEach((el) => {
      el.setAttribute('alt', t(el.getAttribute('data-i18n-alt')));
    });

    $$('[data-i18n-title]').forEach((el) => {
      el.setAttribute('title', t(el.getAttribute('data-i18n-title')));
    });

    $$('.lang-btn').forEach((btn) => {
      const active = btn.dataset.lang === lang;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    if (state.menuOpen && menuToggle) menuToggle.setAttribute('aria-label', t('nav.close'));

    setMeta();
    refreshThemeButton();
    restartRotator();
    updateClock();
    refreshLightboxText();
    clearFormMessages();

    try { window.localStorage.setItem(storageKey, lang); } catch (_) { /* ignore */ }

    if (options.updateUrl !== false) {
      const url = new URL(window.location.href);
      url.searchParams.set('lang', lang);
      window.history.replaceState({}, '', url);
    }

    document.dispatchEvent(new CustomEvent('portfolio:language', { detail: { lang } }));
  }

  /* ---------------------------------------------------------------------
     Mobile navigation
     --------------------------------------------------------------------- */

  const menuToggle = $('#menu-toggle');
  const mobileMenu = $('#site-menu');

  function setMenu(open) {
    if (!menuToggle || !mobileMenu) return;
    state.menuOpen = open;
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', t(open ? 'nav.close' : 'nav.open'));
    mobileMenu.hidden = !open;
    document.body.classList.toggle('is-locked', open);
    if (open) {
      const first = $('a', mobileMenu);
      if (first) first.focus({ preventScroll: true });
    }
  }

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', () => setMenu(!state.menuOpen));
    $$('a', mobileMenu).forEach((link) => {
      link.addEventListener('click', () => setMenu(false));
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && state.menuOpen) {
        setMenu(false);
        menuToggle.focus();
      }
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > desktopBreakpoint && state.menuOpen) setMenu(false);
    });
  }

  /* ---------------------------------------------------------------------
     Language controls
     --------------------------------------------------------------------- */

  $$('.lang-btn').forEach((btn) => {
    btn.addEventListener('click', () => applyLanguage(btn.dataset.lang));
  });

  /* ---------------------------------------------------------------------
     Active section in the primary navigation
     --------------------------------------------------------------------- */

  const navLinks = $$('.desktop-nav a');
  const sections = ['about', 'education', 'experience', 'work', 'beyond', 'goals', 'contact']
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  if ('IntersectionObserver' in window && navLinks.length) {
    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = entry.target.id;
        navLinks.forEach((link) => {
          const current = link.getAttribute('href') === `#${id}`;
          link.classList.toggle('is-current', current);
          if (current) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-35% 0px -55% 0px', threshold: 0 });
    sections.forEach((section) => navObserver.observe(section));
  }

  /* ---------------------------------------------------------------------
     Scroll reveal
     --------------------------------------------------------------------- */

  const revealItems = $$('.reveal');
  // Stagger siblings that enter together (cards in a grid) via a CSS custom property.
  revealItems.forEach((item) => {
    const siblings = item.parentElement ? Array.from(item.parentElement.children).filter((el) => el.classList.contains('reveal')) : [];
    const index = siblings.indexOf(item);
    if (index > 0) item.style.setProperty('--stagger', String(Math.min(index, 6)));
  });
  if ('IntersectionObserver' in window && revealItems.length) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -6% 0px' });
    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  }

  /* ---------------------------------------------------------------------
     Count-up for purely numeric stats (decorative; final value is the text)
     --------------------------------------------------------------------- */

  const countBlock = $('[data-countup]');
  if (countBlock && 'IntersectionObserver' in window && !reduceMotion.matches) {
    const countObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        $$('strong', entry.target).forEach((el) => {
          const target = el.textContent.trim();
          if (!/^\d+$/.test(target)) return;
          const end = Number(target);
          const start = performance.now();
          const tick = (now) => {
            const p = Math.min((now - start) / 1100, 1);
            el.textContent = String(Math.round(end * (1 - Math.pow(1 - p, 3))));
            if (p < 1) window.requestAnimationFrame(tick); else el.textContent = target;
          };
          window.requestAnimationFrame(tick);
        });
      });
    }, { threshold: 0.4 });
    countObserver.observe(countBlock);
  }

  /* ---------------------------------------------------------------------
     Lightbox
     --------------------------------------------------------------------- */

  const lightbox = $('#lightbox');
  const lightboxImage = $('#lightbox-image');
  const lightboxTitle = $('#lightbox-title');
  const lightboxMeta = $('#lightbox-meta');
  const lightboxText = $('#lightbox-text');
  const lightboxCount = $('#lightbox-count');
  const lightboxClose = $('.lightbox-close');
  let lightboxTriggers = [];

  function itemById(id) {
    return galleryItems.find((item) => item.id === id);
  }

  function refreshLightboxText() {
    if (!lightbox || lightbox.hidden) return;
    const item = galleryItems[state.lightboxIndex];
    if (!item) return;
    lightboxTitle.textContent = t(item.titleKey);
    lightboxMeta.textContent = t(item.metaKey);
    lightboxText.textContent = t(item.captionKey);
    lightboxImage.alt = t(item.altKey);
    lightboxCount.textContent = `${state.lightboxIndex + 1} / ${galleryItems.length}`;
    const prev = $('#lightbox-prev');
    const next = $('#lightbox-next');
    if (prev) prev.setAttribute('aria-label', t('lightbox.prev'));
    if (next) next.setAttribute('aria-label', t('lightbox.next'));
    if (lightboxClose) lightboxClose.setAttribute('aria-label', t('lightbox.close'));
  }

  function showLightbox(index, trigger) {
    if (!lightbox) return;
    state.lastFocused = trigger || document.activeElement;
    state.lightboxIndex = (index + galleryItems.length) % galleryItems.length;
    const item = galleryItems[state.lightboxIndex];
    lightboxImage.src = item.src;
    lightboxImage.alt = t(item.altKey);
    lightbox.hidden = false;
    document.body.classList.add('is-locked');
    refreshLightboxText();
    window.requestAnimationFrame(() => {
      if (lightboxClose) lightboxClose.focus();
    });
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.classList.remove('is-locked');
    lightboxImage.src = '';
    if (state.lastFocused && typeof state.lastFocused.focus === 'function') {
      state.lastFocused.focus({ preventScroll: true });
    }
  }

  function stepLightbox(delta) {
    if (!lightbox || lightbox.hidden) return;
    showLightbox(state.lightboxIndex + delta, state.lastFocused);
    if (lightboxClose) lightboxClose.focus();
  }

  if (lightbox) {
    lightboxTriggers = $$('[data-lightbox]');
    lightboxTriggers.forEach((trigger) => {
      trigger.addEventListener('click', () => {
        const id = trigger.dataset.lightbox;
        const index = galleryItems.findIndex((item) => item.id === id);
        if (index >= 0) showLightbox(index, trigger);
      });
    });

    $$('[data-lightbox-close]').forEach((el) => {
      el.addEventListener('click', closeLightbox);
    });

    const prev = $('#lightbox-prev');
    const next = $('#lightbox-next');
    if (prev) prev.addEventListener('click', () => stepLightbox(-1));
    if (next) next.addEventListener('click', () => stepLightbox(1));

    document.addEventListener('keydown', (event) => {
      if (lightbox.hidden) return;
      if (event.key === 'Escape') { event.preventDefault(); closeLightbox(); }
      if (event.key === 'ArrowLeft') { event.preventDefault(); stepLightbox(-1); }
      if (event.key === 'ArrowRight') { event.preventDefault(); stepLightbox(1); }
      if (event.key === 'Tab') {
        const focusables = $$('button, [href], [tabindex]:not([tabindex="-1"])', lightbox)
          .filter((el) => !el.disabled && el.offsetParent !== null);
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault(); last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault(); first.focus();
        }
      }
    });
  }


  /* ---------------------------------------------------------------------
     Colour theme (light / dark). theme-init.js applies the saved value
     before first paint; this module only handles the toggle.
     --------------------------------------------------------------------- */

  const themeToggle = $('#theme-toggle');
  const themeColor = $('meta[name="theme-color"]');

  function currentTheme() {
    return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  }

  function refreshThemeButton() {
    if (!themeToggle) return;
    themeToggle.setAttribute('aria-pressed', String(currentTheme() === 'dark'));
    themeToggle.setAttribute('aria-label', t('theme.label'));
  }

  function setTheme(theme) {
    root.setAttribute('data-theme', theme);
    if (themeColor) themeColor.setAttribute('content', theme === 'dark' ? '#0b0b0c' : '#ffffff');
    try { window.localStorage.setItem(themeKey, theme); } catch (_) { /* ignore */ }
    refreshThemeButton();
  }

  if (themeToggle) {
    themeToggle.addEventListener('click', () => setTheme(currentTheme() === 'dark' ? 'light' : 'dark'));
  }

  /* ---------------------------------------------------------------------
     Scroll-linked UI: progress bar, header elevation, back-to-top,
     experience timeline. One rAF-throttled listener.
     --------------------------------------------------------------------- */

  const progressBar = $('#scroll-progress-bar');
  const header = $('.site-header');
  const toTop = $('#to-top');
  const timeline = $('.experience-list');
  let scrollTicking = false;

  function onScroll() {
    scrollTicking = false;
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (progressBar) progressBar.style.transform = `scaleX(${max > 0 ? Math.min(y / max, 1) : 0})`;
    if (header) header.classList.toggle('is-scrolled', y > 8);
    if (toTop) toTop.classList.toggle('is-visible', y > window.innerHeight * 0.9);
    if (timeline) {
      const rect = timeline.getBoundingClientRect();
      const progress = (window.innerHeight * 0.7 - rect.top) / rect.height;
      timeline.style.setProperty('--timeline', String(Math.max(0, Math.min(progress, 1))));
    }
  }

  window.addEventListener('scroll', () => {
    if (!scrollTicking) { scrollTicking = true; window.requestAnimationFrame(onScroll); }
  }, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });

  /* ---------------------------------------------------------------------
     Hero: rotating focus phrase and Almaty local time
     --------------------------------------------------------------------- */

  const rotator = $('#hero-rotator');
  const rotateKeys = ['hero.rotate1', 'hero.rotate2', 'hero.rotate3'];
  let rotateIndex = 0;
  let rotateTimer = null;

  function restartRotator() {
    if (!rotator) return;
    window.clearInterval(rotateTimer);
    rotateIndex = 0;
    rotator.classList.remove('is-swapping');
    rotator.textContent = t(rotateKeys[0]);
    if (reduceMotion.matches) return;
    rotateTimer = window.setInterval(() => {
      rotator.classList.add('is-swapping');
      window.setTimeout(() => {
        rotateIndex = (rotateIndex + 1) % rotateKeys.length;
        rotator.textContent = t(rotateKeys[rotateIndex]);
        rotator.classList.remove('is-swapping');
      }, 400);
    }, 2800);
  }

  const clock = $('#hero-clock');
  function updateClock() {
    if (!clock) return;
    try {
      clock.textContent = new Intl.DateTimeFormat(state.lang === 'kk' ? 'kk-KZ' : state.lang === 'ru' ? 'ru-RU' : 'en-GB', {
        hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Almaty'
      }).format(new Date());
    } catch (_) {
      clock.textContent = '—';
    }
  }
  window.setInterval(updateClock, 30000);

  /* ---------------------------------------------------------------------
     Pointer spotlight on work cards (decorative; CSS custom properties)
     --------------------------------------------------------------------- */

  $$('[data-spotlight]').forEach((card) => {
    card.addEventListener('pointermove', (event) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${event.clientX - rect.left}px`);
      card.style.setProperty('--my', `${event.clientY - rect.top}px`);
    });
  });

  /* ---------------------------------------------------------------------
     Copy e-mail address + toast. The visible mailto: link stays the
     primary, no-JS route (see AI exchange 04, corrected suggestion).
     --------------------------------------------------------------------- */

  const toast = $('#toast');
  let toastTimer = null;

  function showToast(message) {
    if (!toast) return;
    window.clearTimeout(toastTimer);
    toast.textContent = message;
    toast.classList.add('is-visible');
    toastTimer = window.setTimeout(() => {
      toast.classList.remove('is-visible');
      window.setTimeout(() => { if (!toast.classList.contains('is-visible')) toast.textContent = ''; }, 400);
    }, 2600);
  }

  const copyButton = $('#copy-email');
  if (copyButton) {
    copyButton.addEventListener('click', async () => {
      const value = copyButton.getAttribute('data-copy') || '';
      try {
        if (!navigator.clipboard || !window.isSecureContext) throw new Error('clipboard unavailable');
        await navigator.clipboard.writeText(value);
        showToast(t('contact.copied'));
      } catch (_) {
        showToast(t('contact.copyFail'));
      }
    });
  }

  /* ---------------------------------------------------------------------
     Contact form — validate locally, then open a mailto: draft.
     Nothing is transmitted or stored by this page.
     --------------------------------------------------------------------- */

  const form = $('#contact-form');
  const contactEmail = 'n_abu@kbtu.kz';
  const fields = {
    name: {
      input: $('#name'),
      error: $('#name-error'),
      requiredKey: 'form.err.name'
    },
    email: {
      input: $('#email'),
      error: $('#email-error'),
      requiredKey: 'form.err.email'
    },
    subject: {
      input: $('#subject'),
      error: $('#subject-error'),
      requiredKey: 'form.err.subject'
    },
    message: {
      input: $('#message'),
      error: $('#message-error'),
      requiredKey: 'form.err.message'
    }
  };
  const formSummary = $('#form-summary');
  const formSuccess = $('#form-success');

  function emailIsValid(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
  }

  function setFieldError(field, message) {
    if (!field.input || !field.error) return;
    field.error.textContent = message || '';
    if (message) field.input.setAttribute('aria-invalid', 'true');
    else field.input.removeAttribute('aria-invalid');
  }

  function clearFormMessages() {
    if (!form) return;
    Object.values(fields).forEach((field) => setFieldError(field, ''));
    if (formSummary) { formSummary.hidden = true; formSummary.textContent = ''; }
    if (formSuccess) { formSuccess.hidden = true; formSuccess.textContent = ''; }
  }

  function validateField(key) {
    const field = fields[key];
    if (!field || !field.input) return true;
    const value = field.input.value.trim();
    let message = '';

    if (!value) {
      message = t(field.requiredKey);
    } else if (key === 'email' && !emailIsValid(value)) {
      message = t('form.err.emailInvalid');
    }

    setFieldError(field, message);
    return !message;
  }

  if (form) {
    Object.entries(fields).forEach(([key, field]) => {
      if (!field.input) return;
      field.input.addEventListener('input', () => {
        if (field.input.getAttribute('aria-invalid') === 'true') validateField(key);
        if (formSummary && !formSummary.hidden) formSummary.hidden = true;
      });
      field.input.addEventListener('blur', () => validateField(key));
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      if (formSuccess) { formSuccess.hidden = true; formSuccess.textContent = ''; }

      const valid = Object.keys(fields).map(validateField).every(Boolean);
      if (!valid) {
        if (formSummary) {
          formSummary.textContent = t('form.err.summary');
          formSummary.hidden = false;
        }
        const firstInvalid = Object.values(fields).find((field) => field.input && field.input.getAttribute('aria-invalid') === 'true');
        if (firstInvalid && firstInvalid.input) firstInvalid.input.focus();
        return;
      }

      const name = fields.name.input.value.trim();
      const email = fields.email.input.value.trim();
      const subject = fields.subject.input.value.trim();
      const message = fields.message.input.value.trim();

      const body = [
        `${t('form.name')}: ${name}`,
        `${t('form.email')}: ${email}`,
        '',
        message,
        '',
        '—',
        t('form.note')
      ].join('\n');

      const mailto = `mailto:${contactEmail}?subject=${encodeURIComponent(`Portfolio — ${subject}`)}&body=${encodeURIComponent(body)}`;

      if (formSuccess) {
        formSuccess.textContent = `${t('form.success')} ${t('form.fallback')}`;
        formSuccess.hidden = false;
      }

      window.location.href = mailto;
    });
  }

  /* ---------------------------------------------------------------------
     Initialise
     --------------------------------------------------------------------- */

  const initial = detectLang();
  applyLanguage(initial, { updateUrl: false });
  onScroll();

  // Keep the URL shareable without adding history entries while browsing.
  const url = new URL(window.location.href);
  if (url.searchParams.get('lang') !== initial) {
    url.searchParams.set('lang', initial);
    window.history.replaceState({}, '', url);
  }
})();
