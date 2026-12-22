/* =========================================================
   OCP – Interactions
   Loader · Navigation · Carousel · Consultation form · Reveal
   ========================================================= */
(() => {
  'use strict';

  /* ---------------------------------------------------------
     CONFIGURATION – edit these before deploying
     --------------------------------------------------------- */
  const CONFIG = {
    // WhatsApp Business number: country code + number, digits only (placeholder!)
    whatsappNumber: '919999999999',
    whatsappMessage: 'Hello OCP! I would like to know more about your visa consultation services.',
    formEndpoint: '/api/leads',
    // Carousel autoplay interval (ms)
    carouselInterval: 6000,
    // Minimum loader display time (ms) so the animation is perceptible
    loaderMinTime: 1300,
    // Delay before the form popup opens after the loader hides (ms)
    popupDelay: 500
  };

  const $  = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const body = document.body;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isDesktopNav = () => window.matchMedia('(min-width: 1040px)').matches;

  const waLink = (text) => `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(text || CONFIG.whatsappMessage)}`;

  /* ---------------------------------------------------------
     WhatsApp links + misc
     --------------------------------------------------------- */
  $$('[data-whatsapp]').forEach(a => { a.href = waLink(); });
  $$('[data-phone]').forEach(a => { a.href = `tel:+${CONFIG.whatsappNumber}`; });
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------------------------------------------------------
     LOADER
     --------------------------------------------------------- */
  const loader = $('#loader');
  const loadStart = performance.now();
  let appReady = false;

  function finishLoading() {
    if (appReady) return;
    appReady = true;
    const wait = Math.max(0, CONFIG.loaderMinTime - (performance.now() - loadStart));
    setTimeout(() => {
      loader.classList.add('is-done');
      body.classList.remove('is-loading');
      setTimeout(() => loader.remove(), 800);
      document.dispatchEvent(new CustomEvent('app:ready'));
    }, wait);
  }

  const onPageLoaded = () => {
    // Make sure all hero slides get fetched once the page is idle
    $$('.slide img[loading="lazy"]').forEach(img => { img.loading = 'eager'; });
    const fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    fontsReady.then(finishLoading, finishLoading);
  };
  if (document.readyState === 'complete') onPageLoaded();
  else window.addEventListener('load', onPageLoaded);
  setTimeout(finishLoading, 6000); // safety net for very slow connections

  /* ---------------------------------------------------------
     HEADER + NAVIGATION
     --------------------------------------------------------- */
  const header = $('#site-header');
  const navToggle = $('#nav-toggle');
  const nav = $('#primary-nav');
  const dropdownItems = $$('.has-dropdown');

  let headerScrolled = null;
  const onScroll = () => {
    const scrolled = window.scrollY > 8;
    if (scrolled !== headerScrolled) {
      headerScrolled = scrolled;
      header.classList.toggle('is-scrolled', scrolled);
    }
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Smooth scroll for in-page navigation anchors without interfering with wheel/trackpad scrolling
  document.addEventListener('click', e => {
    const link = e.target.closest('a[href^="#"]');
    if (!link || link.hasAttribute('data-open-form')) return;
    const href = link.getAttribute('href');
    if (!href || href === '#' || href.startsWith('#country-')) return;
    const target = document.querySelector(href);
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth' });
      if (history.pushState) history.pushState(null, '', href);
    }
  });

  function setMobileNav(open) {
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    nav.classList.toggle('is-open', open);
    body.classList.toggle('nav-open', open);
    if (!open) closeDropdowns();
  }
  navToggle.addEventListener('click', () => setMobileNav(navToggle.getAttribute('aria-expanded') !== 'true'));

  function closeDropdowns(except) {
    dropdownItems.forEach(li => {
      if (li === except) return;
      li.classList.remove('open');
      $('.dropdown-toggle', li).setAttribute('aria-expanded', 'false');
    });
  }
  function setDropdown(li, open) {
    if (open) closeDropdowns(li);
    li.classList.toggle('open', open);
    $('.dropdown-toggle', li).setAttribute('aria-expanded', String(open));
  }

  dropdownItems.forEach(li => {
    const toggle = $('.dropdown-toggle', li);
    let hoverTimer;

    toggle.addEventListener('click', () => setDropdown(li, !li.classList.contains('open')));
    toggle.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setDropdown(li, true);
        const first = $('.dropdown a', li);
        if (first) first.focus();
      }
    });
    li.addEventListener('keydown', e => {
      if (e.key === 'Escape' && li.classList.contains('open')) {
        setDropdown(li, false);
        toggle.focus();
        e.stopPropagation();
      }
      // Arrow-key navigation inside the menu
      if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && e.target.closest('.dropdown')) {
        e.preventDefault();
        const links = $$('.dropdown a', li);
        const i = links.indexOf(document.activeElement);
        const next = e.key === 'ArrowDown' ? (i + 1) % links.length : (i - 1 + links.length) % links.length;
        links[next].focus();
      }
    });
    // Hover (desktop only)
    li.addEventListener('mouseenter', () => {
      if (!isDesktopNav() || !window.matchMedia('(hover: hover)').matches) return;
      clearTimeout(hoverTimer);
      setDropdown(li, true);
    });
    li.addEventListener('mouseleave', () => {
      if (!isDesktopNav() || !window.matchMedia('(hover: hover)').matches) return;
      hoverTimer = setTimeout(() => setDropdown(li, false), 140);
    });
    // Close when keyboard focus leaves the item (desktop)
    li.addEventListener('focusout', e => {
      if (isDesktopNav() && !li.contains(e.relatedTarget)) setDropdown(li, false);
    });
  });

  // Country Mega-Dropdown tab switcher (desktop hover & focus)
  const countryItems = $$('.dropdown__country-item');
  const servicePanes = $$('.dropdown__services-pane');
  if (countryItems.length && servicePanes.length) {
    const activateCountryTab = key => {
      countryItems.forEach(item => item.classList.toggle('is-active', item.dataset.countryKey === key));
      servicePanes.forEach(pane => pane.classList.toggle('is-active', pane.dataset.pane === key));
    };

    countryItems.forEach(item => {
      item.addEventListener('mouseenter', () => {
        if (isDesktopNav()) activateCountryTab(item.dataset.countryKey);
      });
      item.addEventListener('focusin', () => {
        if (isDesktopNav()) activateCountryTab(item.dataset.countryKey);
      });
    });
  }

  document.addEventListener('click', e => {
    if (!e.target.closest('.has-dropdown')) closeDropdowns();
    // Close mobile menu after tapping any in-page link
    if (e.target.closest('.primary-nav a, .primary-nav [data-open-form]')) {
      closeDropdowns();
      if (!isDesktopNav()) setMobileNav(false);
    }
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && navToggle.getAttribute('aria-expanded') === 'true') {
      setMobileNav(false);
      navToggle.focus();
    }
  });
  window.addEventListener('resize', () => { if (isDesktopNav()) setMobileNav(false); });

  // Scroll-spy for top-level nav
  const spyTargets = $$('[data-spy]');
  const spySections = ['home', 'services', 'countries'].map(id => document.getElementById(id)).filter(Boolean);
  if ('IntersectionObserver' in window) {
    const spy = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        spyTargets.forEach(el => el.classList.toggle('is-active', el.dataset.spy === entry.target.id));
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    spySections.forEach(s => spy.observe(s));
    // Clear highlight for sections without a nav item (FAQ / CTA)
    const clearSpy = new IntersectionObserver(entries => {
      entries.forEach(entry => { if (entry.isIntersecting) spyTargets.forEach(el => el.classList.remove('is-active')); });
    }, { rootMargin: '-40% 0px -55% 0px' });
    ['faq'].forEach(id => { const el = document.getElementById(id); if (el) clearSpy.observe(el); });
  }

  /* ---------------------------------------------------------
     SCROLL REVEAL
     --------------------------------------------------------- */
  const revealEls = $$('.reveal');
  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) { entry.target.classList.add('is-visible'); obs.unobserve(entry.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('is-visible'));
  }

  /* ---------------------------------------------------------
     HERO CAROUSEL
     --------------------------------------------------------- */
  const hero = $('#home');
  const viewport = $('#hero-viewport');
  const slides = viewport ? $$('.slide', viewport) : [];
  const dotsWrap = $('#hero-dots');
  const prevBtn = $('#hero-prev');
  const nextBtn = $('#hero-next');
  const toggleBtn = $('#hero-toggle');

  let current = 0;
  let animating = false;
  let manuallyStopped = prefersReducedMotion;
  const pauseReasons = { hover: false, focus: false, hidden: document.hidden, modal: false, loading: true };
  let timer = null;
  let remaining = CONFIG.carouselInterval;
  let startedAt = 0;

  if (hero && viewport && slides.length && dotsWrap) {
    hero.style.setProperty('--interval', `${CONFIG.carouselInterval}ms`);

    // Build dots
    const dots = slides.map((_, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'dot';
      b.setAttribute('aria-label', `Go to slide ${i + 1}`);
      b.addEventListener('click', () => { goTo(i); });
      dotsWrap.appendChild(b);
      return b;
    });
    slides.forEach((s, i) => { if (i !== 0) s.style.transform = 'translateX(100%)'; });

    function updateDots() {
      dots.forEach((d, i) => {
        if (i === current) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current');
      });
    }

    function goTo(index, dir) {
      index = (index + slides.length) % slides.length;
      if (animating || index === current) return;
      animating = true;
      dir = dir || (index > current ? 1 : -1);

      const outgoing = slides[current];
      const incoming = slides[index];

      // Place incoming slide off-screen without animating
      incoming.style.transition = 'none';
      incoming.style.transform = `translateX(${dir * 100}%)`;
      incoming.classList.add('is-moving');
      void incoming.offsetWidth; // force reflow
      incoming.style.transition = '';

      outgoing.classList.add('is-moving');
      requestAnimationFrame(() => {
        incoming.style.transform = 'translateX(0)';
        outgoing.style.transform = `translateX(${-dir * 100}%)`;
        incoming.classList.add('is-active');
        outgoing.classList.remove('is-active');
      });

      incoming.removeAttribute('aria-hidden');
      outgoing.setAttribute('aria-hidden', 'true');
      current = index;
      updateDots();

      setTimeout(() => {
        // Park the outgoing slide on the right, ready for next time
        outgoing.style.transition = 'none';
        outgoing.style.transform = 'translateX(100%)';
        outgoing.classList.remove('is-moving');
        incoming.classList.remove('is-moving');
        void outgoing.offsetWidth;
        outgoing.style.transition = '';
        animating = false;
      }, prefersReducedMotion ? 50 : 950);

      // Restart autoplay countdown for the new slide
      remaining = CONFIG.carouselInterval;
      if (timer !== null) { clearTimeout(timer); timer = null; }
      syncAutoplay();
    }
    const next = () => goTo(current + 1, 1);
    const prev = () => goTo(current - 1, -1);

    function shouldRun() {
      return !manuallyStopped && !Object.values(pauseReasons).some(Boolean);
    }
    function syncAutoplay() {
      const run = shouldRun();
      hero.classList.toggle('is-playing', !manuallyStopped);
      hero.classList.toggle('is-stopped', manuallyStopped);
      hero.classList.toggle('is-paused-hover', !run && !manuallyStopped);
      if (run && timer === null) {
        startedAt = Date.now();
        timer = setTimeout(() => { timer = null; remaining = CONFIG.carouselInterval; next(); }, remaining);
      } else if (!run && timer !== null) {
        clearTimeout(timer);
        timer = null;
        remaining = Math.max(400, remaining - (Date.now() - startedAt));
      }
    }

    if (nextBtn) nextBtn.addEventListener('click', next);
    if (prevBtn) prevBtn.addEventListener('click', prev);
    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        manuallyStopped = !manuallyStopped;
        toggleBtn.setAttribute('aria-label', manuallyStopped ? 'Play slideshow' : 'Pause slideshow');
        if (!manuallyStopped) remaining = CONFIG.carouselInterval;
        syncAutoplay();
      });
    }

    // Pause on hover / keyboard focus / hidden tab / open modal
    viewport.addEventListener('mouseenter', () => { pauseReasons.hover = true; syncAutoplay(); });
    viewport.addEventListener('mouseleave', () => { pauseReasons.hover = false; syncAutoplay(); });
    viewport.addEventListener('focusin', e => {
      if (e.target.matches(':focus-visible')) { pauseReasons.focus = true; syncAutoplay(); }
    });
    viewport.addEventListener('focusout', () => { pauseReasons.focus = false; syncAutoplay(); });
    document.addEventListener('visibilitychange', () => { pauseReasons.hidden = document.hidden; syncAutoplay(); });
    document.addEventListener('app:ready', () => { pauseReasons.loading = false; syncAutoplay(); });
    document.addEventListener('modal:toggle', e => { pauseReasons.modal = e.detail.open; syncAutoplay(); });

    // Keyboard arrows
    viewport.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') { e.preventDefault(); next(); }
      if (e.key === 'ArrowLeft')  { e.preventDefault(); prev(); }
    });

    // Swipe (touch / pen)
    let touchStart = null;
    viewport.addEventListener('pointerdown', e => {
      if (e.pointerType === 'mouse') return;
      touchStart = { x: e.clientX, y: e.clientY };
    });
    viewport.addEventListener('pointerup', e => {
      if (!touchStart) return;
      const dx = e.clientX - touchStart.x;
      const dy = e.clientY - touchStart.y;
      touchStart = null;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) (dx < 0 ? next : prev)();
    });
    viewport.addEventListener('pointercancel', () => { touchStart = null; });

    updateDots();
    syncAutoplay();
  }

  /* ---------------------------------------------------------
     CONSULTATION FORM MODAL
     --------------------------------------------------------- */
  const modal = $('#consult-modal');
  const form = $('#lead-form');
  const formView = $('#form-view');
  const successView = $('#success-view');
  const submitBtn = $('#submit-btn');
  const formError = $('#form-error');
  const closeBtn = $('#modal-close');
  let lastFocused = null;

  const fields = {
    name:          { el: $('#f-name'),          err: $('#e-name') },
    email:         { el: $('#f-email'),         err: $('#e-email') },
    phone:         { el: $('#f-phone'),         err: $('#e-phone') },
    qualification: { el: $('#f-qualification'), err: $('#e-qualification') },
    reason:        { el: $('#f-reason'),        err: $('#e-reason') },
    country:       { el: $('#f-country'),       err: $('#e-country') }
  };

  const validators = {
    name(v) {
      v = v.trim();
      if (!v) return 'Please enter your full name.';
      if (v.length < 2) return 'Name must be at least 2 characters.';
      if (!/^[\p{L}][\p{L}\s.'’-]*$/u.test(v)) return 'Name can only contain letters and spaces.';
      return '';
    },
    email(v) {
      v = v.trim();
      if (!v) return 'Please enter your email address.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return 'Please enter a valid email, e.g. you@example.com.';
      return '';
    },
    phone(v) {
      return /^[0-9]{10}$/.test(v) ? '' : 'Enter exactly 10 digits without +91, spaces or symbols.';
    },
    qualification: v => (v ? '' : 'Please select your highest qualification.'),
    reason:        v => (v ? '' : 'Please select your reason for visit.'),
    country:       v => (v ? '' : 'Please select your desired country.')
  };

  const phoneInput = fields.phone.el;
  // Reject a long paste before maxlength can silently truncate it.
  phoneInput.addEventListener('paste', event => {
    const pasted = event.clipboardData.getData('text/plain');
    const next = phoneInput.value.slice(0, phoneInput.selectionStart) + pasted +
      phoneInput.value.slice(phoneInput.selectionEnd);
    if (!/^[0-9]{0,10}$/.test(next)) {
      event.preventDefault();
      phoneInput.value = '';
      validateField('phone');
    }
  });
  phoneInput.addEventListener('input', () => {
    if (!/^[0-9]{0,10}$/.test(phoneInput.value)) {
      phoneInput.value = '';
      validateField('phone');
    }
  });
  phoneInput.addEventListener('beforeinput', event => {
    if (event.data && /[^0-9]/.test(event.data)) event.preventDefault();
  });

  function validateField(key, { silent = false } = {}) {
    const { el, err } = fields[key];
    const msg = validators[key](el.value);
    const wrap = el.closest('.field');
    if (!silent) {
      wrap.classList.toggle('has-error', !!msg);
      wrap.classList.toggle('is-valid', !msg);
      el.setAttribute('aria-invalid', msg ? 'true' : 'false');
      err.textContent = msg;
    }
    return !msg;
  }

  Object.keys(fields).forEach(key => {
    const { el } = fields[key];
    el.addEventListener('blur', () => { if (el.value || el.dataset.touched) validateField(key); });
    el.addEventListener('input', () => { el.dataset.touched = '1'; if (el.closest('.field').classList.contains('has-error')) validateField(key); });
    el.addEventListener('change', () => { el.dataset.touched = '1'; validateField(key); });
  });

  function resetForm() {
    form.reset();
    Object.keys(fields).forEach(key => {
      const { el, err } = fields[key];
      const wrap = el.closest('.field');
      wrap.classList.remove('has-error', 'is-valid');
      el.removeAttribute('aria-invalid');
      delete el.dataset.touched;
      err.textContent = '';
    });
    formError.hidden = true;
    formView.hidden = false;
    successView.hidden = true;
    submitBtn.classList.remove('is-loading');
  }


  function openModal(opts = {}) {
    if (modal?.open) return;
    if (!successView.hidden) resetForm();
    if (opts.country || opts.reason) {
      fields.country.el.value = opts.country || '';
      fields.reason.el.value = opts.reason || '';
      for (const field of [fields.country, fields.reason]) {
        field.el.closest('.field').classList.remove('has-error','is-valid');
        field.el.removeAttribute('aria-invalid');
        field.err.textContent = '';
      }
    }
    form.dispatchEvent(new Event('visa:change'));
    if (!modal) {
      if (form) {
        form.scrollIntoView({ behavior: 'smooth', block: 'center' });
        if (fields.name && fields.name.el) fields.name.el.focus();
      }
      return;
    }
    lastFocused = document.activeElement;
    modal.showModal();
    modal.querySelector('.modal__main').scrollTop = 0;
    body.classList.add('modal-open');
    document.dispatchEvent(new CustomEvent('modal:toggle', { detail: { open: true } }));
    if (window.matchMedia('(pointer: fine)').matches && !formView.hidden) {
      requestAnimationFrame(() => fields.name.el.focus());
    }
  }
  function closeModal() { if (modal && modal.open) modal.close(); }

  if (modal) {
    modal.addEventListener('close', () => {
      body.classList.remove('modal-open');
      document.dispatchEvent(new CustomEvent('modal:toggle', { detail: { open: false } }));
      if (lastFocused && typeof lastFocused.focus === 'function' && document.contains(lastFocused)) {
        lastFocused.focus({ preventScroll: true });
      }
    });
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    let downOnBackdrop = false;
    modal.addEventListener('pointerdown', e => { downOnBackdrop = e.target === modal; });
    modal.addEventListener('click', e => { if (e.target === modal && downOnBackdrop) closeModal(); });
  }
  $$('[data-close-modal]').forEach(b => b.addEventListener('click', closeModal));

  // Any element with [data-open-form] opens the popup or scrolls to form
  document.addEventListener('click', e => {
    const trigger = e.target.closest('[data-open-form]');
    if (!trigger) return;
    e.preventDefault();
    openModal({ country: trigger.dataset.country, reason: trigger.dataset.reason });
  });

  if (form) {
    const status = form.querySelector('.form-note');
    let widget, token, pending, busy = false;
    function unavailable() {
      submitBtn.disabled = true;
      status.textContent = 'Online enquiries are unavailable. Please try again later.';
    }
    async function initialise() {
      try {
        const response = await fetch(CONFIG.formEndpoint, { cache: 'no-store', signal: AbortSignal.timeout(10000) });
        if (!response.ok) return unavailable();
        const { sitekey } = await response.json();
        if (!sitekey) return unavailable();
        const script = document.createElement('script');
        script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
        script.onerror = unavailable;
        script.onload = () => {
          widget = window.turnstile.render('#verification', {
            sitekey, action: 'consultation', size: 'flexible',
            callback(value) {
              token = value;
              status.textContent = 'Your enquiry will be saved for the OCP team.';
              submitBtn.disabled = busy;
            },
            'expired-callback'() {
              token = '';
              submitBtn.disabled = true;
              status.textContent = 'Refreshing verification…';
            },
            'error-callback'() { token = ''; unavailable(); }
          });
        };
        document.head.appendChild(script);
      } catch { unavailable(); }
    }
    initialise();

    form.addEventListener('submit', async e => {
      e.preventDefault();
      if (busy || !token || form.elements.website.value) return;
      formError.hidden = true;
      const invalid = Object.keys(fields).map(k => [k, validateField(k)]).find(([, ok]) => !ok);
      if (invalid) { fields[invalid[0]].el.focus(); return; }
      if (!form.elements.consent.reportValidity()) return;
      const data = Object.fromEntries(Object.keys(fields).map(k => [k, fields[k].el.value.trim()]));
      const signature = JSON.stringify(data);
      if (pending?.signature !== signature) pending = { signature, id: crypto.randomUUID() };
      busy = true;
      submitBtn.disabled = true;
      submitBtn.classList.add('is-loading');
      try {
        const response = await fetch(CONFIG.formEndpoint, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...data, page: location.pathname, id: pending.id, consent: true, token }),
          signal: AbortSignal.timeout(40000)
        });
        if (!response.ok || (await response.json()).ok !== true) throw response.status;
        pending = null;
        showSuccess(data);
      } catch (error) {
        formError.textContent = error === 429 ? 'Too many requests. Please wait 10 minutes before trying again.'
          : 'We could not confirm your enquiry. Please check your details and try again.';
        formError.hidden = false;
      } finally {
        busy = false;
        token = '';
        submitBtn.disabled = true;
        submitBtn.classList.remove('is-loading');
        window.turnstile.reset(widget);
      }
    });
  }

  function showSuccess(data) {
    try { sessionStorage.setItem('om_submitted', '1'); } catch (_) { /* ignore */ }
    const successName = $('#success-name');
    if (successName) successName.textContent = data.name.split(/\s+/)[0];
    if (formView) formView.hidden = true;
    if (successView) successView.hidden = false;
    const title = $('#success-title');
    if (title) title.focus({ preventScroll: true });
    if (modal) {
      const modalMain = modal.querySelector('.modal__main');
      if (modalMain) modalMain.scrollTop = 0;
    }
  }

  // Auto-open the popup once the loader has gone (only on pages that have a modal dialog)
  document.addEventListener('app:ready', () => {
    if (!modal || !hero) return;
    let submitted = false;
    try { submitted = sessionStorage.getItem('om_submitted') === '1'; } catch (_) { /* ignore */ }
    if (!submitted) setTimeout(() => { if (!modal.open && !lastFocused) openModal(); }, CONFIG.popupDelay);
  });

  /* ---------------------------------------------------------
     INTERACTIVE EXTRAS – scroll progress, back-to-top, count-up
     --------------------------------------------------------- */
  (() => {
    // Scroll progress + back-to-top
    const bar = document.createElement('div');
    bar.className = 'scroll-progress';
    bar.setAttribute('aria-hidden', 'true');

    const topBtn = document.createElement('button');
    topBtn.className = 'back-top';
    topBtn.type = 'button';
    topBtn.setAttribute('aria-label', 'Back to top');
    topBtn.textContent = '\u2191';
    body.append(bar, topBtn);

    topBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

    let ticking = false;
    let maxScroll = 0;
    const updateMetrics = () => {
      maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    };
    updateMetrics();
    window.addEventListener('resize', updateMetrics, { passive: true });

    const updateScrollUI = () => {
      const y = window.scrollY;
      bar.style.transform = `scaleX(${maxScroll > 0 ? Math.min(1, y / maxScroll) : 0})`;
      topBtn.classList.toggle('is-on', y > 600);
      ticking = false;
    };

    window.addEventListener('scroll', () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateScrollUI);
      }
    }, { passive: true });
    updateScrollUI();

    // Count-up for stats like "5,000+" / "98%"
    $$('.trust__item strong, .trust__item b, [data-count]').forEach(el => {
      const m = el.textContent.trim().match(/^([^\d]*)([\d,]+)(.*)$/);
      if (!m || prefersReducedMotion || !('IntersectionObserver' in window)) return;
      const target = parseInt(m[2].replace(/,/g, ''), 10);
      const io = new IntersectionObserver(([en], obs) => {
        if (!en.isIntersecting) return;
        obs.disconnect();
        const t0 = performance.now(), dur = 1400;
        const tick = now => {
          const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3);
          el.textContent = m[1] + Math.round(target * e).toLocaleString('en-US') + m[3];
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }, { threshold: 0.6 });
      io.observe(el);
    });
  })();

  /* ---------------------------------------------------------
     MARQUEE & HEADING WORD REVEAL (CSS-driven, silky smooth)
     --------------------------------------------------------- */
  (() => {
    // Duplicate marquee groups for seamless infinite CSS marquee animation
    $$('.marquee__track').forEach(track => {
      const group = track.firstElementChild;
      if (group && !track.dataset.cloned) {
        track.dataset.cloned = 'true';
        track.appendChild(group.cloneNode(true));
        track.appendChild(group.cloneNode(true));
      }
    });

    // Word-by-word reveal on section headings
    $$('.section__head h2').forEach(h => {
      if (prefersReducedMotion) return;
      let i = 0;
      const walk = node => Array.from(node.childNodes).forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            const w = document.createElement('span'); w.className = 'split-word';
            const inner = document.createElement('span'); inner.style.setProperty('--i', i++); inner.textContent = part;
            w.appendChild(inner); frag.appendChild(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) walk(n);
      });
      walk(h);
    });
  })();

  /* ---------------------------------------------------------
     DESTINATIONS COLLAGE – scatter-in, hover focus, drag, parallax, filter
     --------------------------------------------------------- */
  (() => {
    const wrap = $('#countries'); if (!wrap) return;
    const stage = $('#collage');
    const cards = $$('.polaroid', wrap);
    const items = $$('.collage__list li', wrap);
    const filterChips = $$('.filter-chip', wrap);
    const desk = window.matchMedia('(min-width: 900px) and (hover: hover) and (pointer: fine)');
    const anyDesk = window.matchMedia('(min-width: 900px)');
    let zTop = 30, drag = null, moved = false;
    cards.forEach((c, i) => c.style.setProperty('--i', i));

    // Entrance
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([e], obs) => { if (e.isIntersecting) { wrap.classList.add('is-in'); setTimeout(() => wrap.classList.add('is-settled'), 1600); obs.disconnect(); } }, { threshold: 0.25 }).observe(wrap);
    } else wrap.classList.add('is-in');

    const setActive = key => {
      cards.forEach(c => c.classList.toggle('is-active', c.dataset.key === key));
      items.forEach(li => li.classList.toggle('is-active', li.dataset.key === key));
    };
    cards.forEach(c => {
      c.addEventListener('pointerenter', () => { if (anyDesk.matches) setActive(c.dataset.key); });
      c.addEventListener('pointerleave', () => setActive(null));
      c.addEventListener('focus', () => setActive(c.dataset.key));
      c.addEventListener('blur', () => setActive(null));
    });
    items.forEach(li => {
      li.addEventListener('pointerenter', () => setActive(li.dataset.key));
      li.addEventListener('pointerleave', () => setActive(null));
      li.addEventListener('click', () => {
        setActive(li.dataset.key);
        const card = cards.find(c => c.dataset.key === li.dataset.key);
        if (card) {
          if (anyDesk.matches) {
            card.style.setProperty('--z', ++zTop);
          } else {
            card.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
          }
        }
      });
    });

    // Mobile View Toggle & Slider Controls
    const cardsContainer = $('.collage__cards', wrap);
    const viewToggleBtns = $$('.view-toggle-btn', wrap);
    const sliderPrevBtn = $('#slider-prev-btn', wrap);
    const sliderNextBtn = $('#slider-next-btn', wrap);
    const sliderCounter = $('#slider-counter', wrap);
    const sliderCountry = $('#slider-country', wrap);
    const sliderDots = $$('.slider-dot', wrap);
    const sliderNav = $('#slider-nav', wrap);
    const sliderDotsContainer = $('#slider-dots', wrap);

    const destinationsMeta = [
      { key: 'uk', name: 'United Kingdom', num: '01' },
      { key: 'canada', name: 'Canada', num: '02' },
      { key: 'australia', name: 'Australia', num: '03' },
      { key: 'us', name: 'United States', num: '04' },
      { key: 'germany', name: 'Germany', num: '05' },
      { key: 'dubai', name: 'Dubai (UAE)', num: '06' },
      { key: 'japan', name: 'Japan', num: '07' },
      { key: 'europe', name: 'Europe', num: '08' }
    ];

    let currentSlideIdx = 0;

    const setViewMode = (mode) => {
      viewToggleBtns.forEach(btn => {
        const isActive = btn.dataset.view === mode;
        btn.classList.toggle('is-active', isActive);
        btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
      });
      if (cardsContainer) {
        cardsContainer.classList.toggle('is-stacked', mode === 'stack');
      }
      if (sliderNav) {
        sliderNav.style.display = mode === 'stack' ? 'none' : '';
      }
      if (sliderDotsContainer) {
        sliderDotsContainer.style.display = mode === 'stack' ? 'none' : '';
      }
    };

    viewToggleBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        setViewMode(btn.dataset.view);
      });
    });

    const updateSliderUI = (index) => {
      if (index < 0 || index >= cards.length) return;
      currentSlideIdx = index;
      const meta = destinationsMeta[index] || { num: String(index + 1).padStart(2, '0'), name: cards[index]?.dataset?.country || '' };
      if (sliderCounter) sliderCounter.textContent = `${meta.num} / 08`;
      if (sliderCountry) sliderCountry.textContent = meta.name;

      sliderDots.forEach((dot, i) => {
        const isCurrent = i === index;
        dot.classList.toggle('is-active', isCurrent);
        dot.setAttribute('aria-selected', isCurrent ? 'true' : 'false');
      });

      if (sliderPrevBtn) sliderPrevBtn.disabled = (index === 0);
      if (sliderNextBtn) sliderNextBtn.disabled = (index === cards.length - 1);
    };

    const scrollToSlide = (index) => {
      if (index < 0 || index >= cards.length) return;
      const targetCard = cards[index];
      if (targetCard && cardsContainer) {
        targetCard.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
        updateSliderUI(index);
      }
    };

    if (sliderPrevBtn) {
      sliderPrevBtn.addEventListener('click', () => {
        scrollToSlide(Math.max(0, currentSlideIdx - 1));
      });
    }

    if (sliderNextBtn) {
      sliderNextBtn.addEventListener('click', () => {
        scrollToSlide(Math.min(cards.length - 1, currentSlideIdx + 1));
      });
    }

    sliderDots.forEach((dot, i) => {
      dot.addEventListener('click', () => {
        scrollToSlide(i);
      });
    });

    // Real-time detection when scrolling/swiping cards horizontally
    let scrollTimeout;
    if (cardsContainer) {
      cardsContainer.addEventListener('scroll', () => {
        if (anyDesk.matches || cardsContainer.classList.contains('is-stacked')) return;
        clearTimeout(scrollTimeout);
        scrollTimeout = setTimeout(() => {
          const containerCenter = cardsContainer.getBoundingClientRect().left + cardsContainer.offsetWidth / 2;
          let closestIdx = 0;
          let minDistance = Infinity;
          cards.forEach((card, idx) => {
            const rect = card.getBoundingClientRect();
            const cardCenter = rect.left + rect.width / 2;
            const dist = Math.abs(containerCenter - cardCenter);
            if (dist < minDistance) {
              minDistance = dist;
              closestIdx = idx;
            }
          });
          updateSliderUI(closestIdx);
        }, 60);
      }, { passive: true });
    }

    // Initialize UI on first load
    updateSliderUI(0);

    // Service Filter Chips
    filterChips.forEach(chip => {
      chip.addEventListener('click', () => {
        filterChips.forEach(c => c.classList.remove('is-active'));
        chip.classList.add('is-active');
        const filter = chip.dataset.filter;
        cards.forEach(c => {
          if (filter === 'all') {
            c.classList.remove('is-filtered-out', 'is-filtered-in');
          } else {
            const services = (c.dataset.services || '').split(',');
            const match = services.includes(filter);
            c.classList.toggle('is-filtered-in', match);
            c.classList.toggle('is-filtered-out', !match);
          }
        });
        items.forEach(li => {
          if (filter === 'all') {
            li.classList.remove('is-filtered-out', 'is-filtered-in');
          } else {
            const card = cards.find(c => c.dataset.key === li.dataset.key);
            const services = card ? (card.dataset.services || '').split(',') : [];
            const match = services.includes(filter);
            li.classList.toggle('is-filtered-in', match);
            li.classList.toggle('is-filtered-out', !match);
          }
        });

        // In slider mode on mobile, auto-scroll to the first matching destination
        if (!anyDesk.matches && filter !== 'all' && cardsContainer && !cardsContainer.classList.contains('is-stacked')) {
          const firstMatchIdx = cards.findIndex(c => {
            const services = (c.dataset.services || '').split(',');
            return services.includes(filter);
          });
          if (firstMatchIdx !== -1) {
            scrollToSlide(firstMatchIdx);
          }
        }
      });
    });

    // Hash navigation (#country-...)
    const handleCountryHash = (hash) => {
      if (!hash || !hash.startsWith('#country-')) return;
      const key = hash.replace('#country-', '');
      const card = cards.find(c => c.dataset.key === key);
      if (card) {
        setActive(key);
        if (anyDesk.matches) {
          card.style.setProperty('--z', ++zTop);
        } else {
          card.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
        }
      }
    };
    window.addEventListener('hashchange', () => handleCountryHash(location.hash));
    if (location.hash && location.hash.startsWith('#country-')) {
      setTimeout(() => handleCountryHash(location.hash), 400);
    }
    document.addEventListener('click', e => {
      const link = e.target.closest('a[href^="#country-"]');
      if (link) {
        const key = link.getAttribute('href').replace('#country-', '');
        handleCountryHash('#country-' + key);
      }
    });


    // Drag to rearrange (desktop). A real drag suppresses the click that would open the form.
    cards.forEach(c => {
      c.addEventListener('pointerdown', e => {
        if (!anyDesk.matches || e.button > 0) return;
        drag = { c, sx: e.clientX, sy: e.clientY, ox: parseFloat(c.style.getPropertyValue('--dx')) || 0, oy: parseFloat(c.style.getPropertyValue('--dy')) || 0 };
        moved = false;
        c.setPointerCapture(e.pointerId);
      });
      c.addEventListener('pointermove', e => {
        if (!drag || drag.c !== c) return;
        const dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
        if (!moved && Math.hypot(dx, dy) > 6) { moved = true; c.classList.add('is-dragging'); c.style.setProperty('--z', ++zTop); }
        if (moved) { c.style.setProperty('--dx', `${drag.ox + dx}px`); c.style.setProperty('--dy', `${drag.oy + dy}px`); }
      });
      const end = () => { if (drag) { drag.c.classList.remove('is-dragging'); drag = null; } };
      c.addEventListener('pointerup', end);
      c.addEventListener('pointercancel', end);
    });
    wrap.addEventListener('click', e => {
      if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; }
    }, true);
  })();
})();
