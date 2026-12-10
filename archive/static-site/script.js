(() => {
  const root = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGsap = typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined';
  const motion = hasGsap && !reduce;
  const hasSplit = motion && typeof SplitText !== 'undefined';

  window.__hvReady = true;
  if (!motion) root.classList.remove('motion');

  const HIDDEN = 'polygon(100% 100%, 100% 100%, 100% 100%, 100% 100%)';
  const FULL = 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)';

  if (motion) gsap.registerPlugin(ScrollTrigger);
  if (hasSplit) gsap.registerPlugin(SplitText);

  /* ---------- Local time (IST) ---------- */
  const clockFmt = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit', hour12: true
  });
  const clocks = document.querySelectorAll('[data-clock]');
  const tick = () => {
    const t = clockFmt.format(new Date());
    clocks.forEach((c) => { c.textContent = t; });
  };
  tick();
  setInterval(tick, 15000);

  /* ---------- Light / dark theme ---------- */
  const themeBtn = document.querySelector('[data-theme-toggle]');
  const isDark = () => root.getAttribute('data-theme') === 'dark';
  const syncThemeBtn = () => {
    themeBtn.setAttribute('aria-label', isDark() ? 'Switch to light mode' : 'Switch to dark mode');
  };
  const applyTheme = (theme, remember) => {
    root.setAttribute('data-theme', theme);
    if (remember) { try { localStorage.setItem('hv-theme', theme); } catch (e) { /* storage blocked */ } }
    syncThemeBtn();
  };
  syncThemeBtn();

  themeBtn.addEventListener('click', () => {
    const next = isDark() ? 'light' : 'dark';
    if (!document.startViewTransition || reduce) { applyTheme(next, true); return; }
    // Reveal the new theme as a circle growing out of the button.
    const r = themeBtn.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const vt = document.startViewTransition(() => applyTheme(next, true));
    vt.ready.then(() => {
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 700, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', pseudoElement: '::view-transition-new(root)' }
      );
    });
  });


  /* ---------- Smooth scroll ---------- */
  let lenis = null;
  if (motion && typeof Lenis !== 'undefined') {
    lenis = new Lenis({ lerp: 0.09 });
    window.__hvLenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  /* ---------- Nav: scrolled state, hide on scroll down ---------- */
  const nav = document.querySelector('[data-nav]');
  const menu = document.getElementById('mobile-menu');
  const menuBtn = document.querySelector('[data-menu-toggle]');
  let lastY = window.scrollY;
  let menuOpen = false;

  const onScroll = () => {
    const y = window.scrollY;
    nav.classList.toggle('is-scrolled', y > 12);
    if (!menuOpen) nav.classList.toggle('is-hidden', y > lastY && y > 480);
    lastY = y;
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const setMenu = (open) => {
    menuOpen = open;
    menu.hidden = !open;
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.querySelector('.nav__toggle-label').textContent = open ? 'Close' : 'Menu';
    root.classList.toggle('nav-open', open);
    nav.classList.add('is-scrolled');
    nav.classList.remove('is-hidden');
    if (lenis) open ? lenis.stop() : lenis.start();
    document.body.style.overflow = open ? 'hidden' : '';
    if (!open) onScroll();
  };
  menuBtn.addEventListener('click', () => setMenu(!menuOpen));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menuOpen) { setMenu(false); menuBtn.focus(); }
  });
  window.matchMedia('(min-width: 992px)').addEventListener('change', (e) => {
    if (e.matches && menuOpen) setMenu(false);
  });

  /* ---------- In-page links ---------- */
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      const target = id === '#top' ? document.body : document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      if (menuOpen) setMenu(false);
      if (lenis) {
        lenis.scrollTo(id === '#top' ? 0 : target, { duration: 1.2 });
      } else {
        const behavior = reduce ? 'auto' : 'smooth';
        if (id === '#top') window.scrollTo({ top: 0, behavior });
        else target.scrollIntoView({ behavior });
      }
      if (id !== '#top' && id !== '#main') {
        target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
      }
    });
  });

  /* ---------- Hero board: plan / finished site ---------- */
  const board = document.querySelector('[data-board]');
  const live = board.querySelector('[data-live]');
  const liveImg = live.querySelector('img');
  const viewBtns = board.querySelectorAll('[data-view]');

  const setBoard = (view) => {
    const isLive = view === 'live';
    viewBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.view === view)));
    if (motion) {
      gsap.to(live, { clipPath: isLive ? FULL : HIDDEN, duration: 0.9, ease: 'power2.inOut', overwrite: true });
      gsap.fromTo(liveImg, { scale: isLive ? 1.15 : 1 }, { scale: isLive ? 1 : 1.1, duration: 0.9, ease: 'power2.inOut', overwrite: true });
    } else {
      board.classList.toggle('is-live', isLive);
    }
  };
  viewBtns.forEach((b) => b.addEventListener('click', () => setBoard(b.dataset.view)));

  /* ---------- Hero intro ---------- */
  const heroIntro = () => {
    const title = document.querySelector('[data-hero-title]');
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

    if (hasSplit) {
      const split = SplitText.create(title, { type: 'lines', mask: 'lines', linesClass: 'line' });
      gsap.set(title, { visibility: 'visible' });
      tl.from(split.lines, {
        yPercent: 110, duration: 1.05, ease: 'power4.out', stagger: 0.09,
        onComplete: () => split.revert()
      }, 0);
    } else {
      gsap.set(title, { visibility: 'visible' });
      tl.from(title, { opacity: 0, y: 30, duration: 0.8 }, 0);
    }

    tl.fromTo('[data-hero-fade]', { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.8, stagger: 0.08 }, 0.3);

    const shapes = gsap.utils.toArray('.drawing .draw > *');
    shapes.forEach((s) => {
      const len = s.getTotalLength ? s.getTotalLength() : 0;
      s.style.strokeDasharray = len;
      s.style.strokeDashoffset = len;
    });
    tl.set(shapes, { opacity: 1 }, 0.45)
      .to(shapes, { strokeDashoffset: 0, duration: 1.2, ease: 'power2.inOut', stagger: 0.03 }, 0.45)
      .to('.drawing .dim', { opacity: 1, duration: 0.5, ease: 'power1.out' }, '-=0.7')
      .to('.drawing .callout', { opacity: 1, duration: 0.45, stagger: 0.14, ease: 'power1.out' }, '-=0.4')
      .add(() => {
        // Hand the board to the viewer unless they already chose a view.
        if (!board.dataset.touched) setBoard('live');
      }, '+=1.1');

    viewBtns.forEach((b) => b.addEventListener('click', () => { board.dataset.touched = '1'; }, { once: true }));
  };

  /* ---------- Loader (rolling counter) ---------- */
  const runLoader = (done) => {
    const loader = document.querySelector('.loader');
    if (!loader) { done(); return; }
    if (!motion || root.classList.contains('seen')) { loader.remove(); done(); return; }
    try { sessionStorage.setItem('hv-seen', '1'); } catch (e) { /* storage blocked */ }

    if (lenis) lenis.stop();
    document.body.style.overflow = 'hidden';

    const strip = (k) => loader.querySelector(`[data-strip="${k}"]`);
    const sH = strip('h'), sT = strip('t'), sO = strip('o');
    const move = (el, idx) => { el.style.transform = `translateY(${-idx}em)`; };
    const p = { v: 0 };

    gsap.timeline()
      .to(p, {
        v: 100, duration: 1.8, ease: 'power2.inOut',
        onUpdate() {
          const v = p.v;
          const ones = v % 10;
          const tens = Math.floor(v / 10) + Math.max(0, ones - 9);
          const hund = Math.floor(v / 100) + Math.max(0, (v % 100) - 99);
          move(sO, ones);
          move(sT, tens % 10);
          move(sH, Math.min(hund, 1));
        }
      })
      .to(loader, {
        yPercent: -100, duration: 0.9, ease: 'power3.inOut',
        onStart: () => {
          document.body.style.overflow = '';
          if (lenis) lenis.start();
          done();
        },
        onComplete: () => loader.remove()
      }, '+=0.15');
  };

  /* ---------- Scroll animations ---------- */
  const initScroll = () => {
    // Line-by-line blur reveal on large headings
    if (hasSplit) {
      gsap.utils.toArray('[data-reveal="blur"]').forEach((el) => {
        SplitText.create(el, {
          type: 'lines',
          autoSplit: true,
          onSplit(self) {
            return gsap.fromTo(self.lines,
              { opacity: 0, filter: 'blur(10px)', y: 15 },
              {
                opacity: 1, filter: 'blur(0px)', y: 0,
                duration: 0.6, ease: 'power1.out', stagger: 0.12,
                scrollTrigger: { trigger: el, start: 'top 85%', toggleActions: 'play none none none' }
              });
          }
        });
      });
    }

    // Process: route line draws as you scroll, steps light up in turn
    const ink = document.querySelector('[data-route-ink]');
    const steps = gsap.utils.toArray('.step');
    const routeTl = gsap.timeline({
      scrollTrigger: { trigger: '.steps', start: 'top 85%', end: 'bottom 55%', scrub: 0.6 }
    });
    if (ink) routeTl.fromTo(ink, { strokeDasharray: 960, strokeDashoffset: 960 }, { strokeDashoffset: 0, ease: 'none', duration: 1 }, 0);
    steps.forEach((s, i) => routeTl.from(s, { opacity: 0.18, duration: 0.18, ease: 'none' }, i * 0.22 + 0.04));

    // Work
    const mm = gsap.matchMedia();
    const work = document.querySelector('.work');
    const stage = work.querySelector('[data-work]');
    const items = gsap.utils.toArray('.work-item', stage);
    const masks = items.map((i) => i.querySelector('.mask'));
    const imgs = masks.map((m) => m.querySelector('img'));
    const phones = items.map((i) => i.querySelector('.phone'));
    const count = stage.querySelector('[data-work-count]');

    mm.add('(min-width: 992px)', () => {
      work.classList.add('is-pinned');
      let current = -1;
      const activate = (idx) => {
        if (idx === current) return;
        current = idx;
        items.forEach((it, i) => it.classList.toggle('is-active', i === idx));
        count.textContent = idx + 1;
      };
      activate(0);

      gsap.set(masks, { clipPath: HIDDEN });
      gsap.set(masks[0], { clipPath: FULL });
      gsap.set(imgs, { scale: 1.12, transformOrigin: '50% 50%' });
      gsap.set(imgs[0], { scale: 1 });
      gsap.set(phones, { opacity: 0, y: 40 });
      gsap.set(phones[0], { opacity: 1, y: 0 });

      const tl = gsap.timeline({ defaults: { duration: 1, ease: 'power2.inOut' } });
      tl.addLabel('s0', 0);
      for (let i = 1; i < items.length; i++) {
        const at = (i - 1) * 1.25;
        tl.to(masks[i], { clipPath: FULL }, at)
          .to(imgs[i], { scale: 1, ease: 'none' }, at)
          .to(imgs[i - 1], { scale: 1.18, ease: 'none' }, at)
          .to(phones[i - 1], { opacity: 0, y: -30, duration: 0.4 }, at)
          .to(phones[i], { opacity: 1, y: 0, duration: 0.5 }, at + 0.5)
          .addLabel('s' + i, at + 1);
      }
      tl.to({}, { duration: 0.25 });

      const st = ScrollTrigger.create({
        trigger: stage,
        start: 'top top',
        end: () => '+=' + Math.round((items.length - 1) * window.innerHeight * 0.95),
        pin: true,
        scrub: true,
        animation: tl,
        invalidateOnRefresh: true,
        snap: { snapTo: 'labels', duration: { min: 0.2, max: 0.6 }, delay: 0.08, ease: 'power1.inOut' },
        onUpdate: (self) => {
          const t = self.progress * tl.duration();
          let idx = 0;
          for (let i = 1; i < items.length; i++) if (t >= (i - 1) * 1.25 + 0.5) idx = i;
          activate(idx);
        }
      });

      return () => {
        st.kill();
        work.classList.remove('is-pinned');
        items.forEach((it) => it.classList.remove('is-active'));
        gsap.set([...masks, ...imgs, ...phones], { clearProps: 'all' });
      };
    });

    mm.add('(max-width: 991px)', () => {
      const tweens = masks.map((m, i) => gsap.fromTo(m,
        { clipPath: HIDDEN },
        {
          clipPath: FULL, duration: 1, ease: 'power2.inOut',
          scrollTrigger: { trigger: items[i], start: 'top 75%', toggleActions: 'play none none none' }
        }));
      return () => tweens.forEach((t) => { t.scrollTrigger && t.scrollTrigger.kill(); t.kill(); });
    });

    // Concept projects: pin the row and slide it sideways as you scroll (desktop)
    const conceptsVp = document.querySelector('[data-concepts]');
    const conceptsTrack = document.querySelector('[data-concepts-track]');
    mm.add('(min-width: 992px)', () => {
      const dist = () => Math.max(0, conceptsTrack.scrollWidth - conceptsVp.clientWidth);
      const tw = gsap.to(conceptsTrack, {
        x: () => -dist(),
        ease: 'none',
        scrollTrigger: {
          trigger: conceptsVp,
          start: 'center center',
          end: () => '+=' + dist(),
          pin: true,
          scrub: 0.5,
          invalidateOnRefresh: true
        }
      });
      return () => {
        if (tw.scrollTrigger) tw.scrollTrigger.kill();
        tw.kill();
        gsap.set(conceptsTrack, { clearProps: 'transform' });
      };
    });

    // Marquee and hero badge spin faster with scroll speed, and follow scroll direction
    const marquee = document.querySelector('.marquee');
    marquee.classList.add('is-js');
    const marqueeTween = gsap.to('.marquee__track', { xPercent: -50, duration: 42, ease: 'none', repeat: -1 });
    const ringTween = gsap.to('[data-badge-ring]', { rotation: 360, duration: 18, ease: 'none', repeat: -1, transformOrigin: '50% 50%' });
    [marqueeTween, ringTween].forEach((t) => t.totalTime(t.duration() * 400));
    const speed = { v: 1 };
    ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        const dir = self.direction;
        const boost = gsap.utils.clamp(1, 5, 1 + Math.abs(self.getVelocity()) / 700);
        gsap.to(speed, {
          v: dir * boost, duration: 0.25, overwrite: true,
          onComplete: () => gsap.to(speed, { v: dir, duration: 1.4, ease: 'power2.out' })
        });
      }
    });
    gsap.ticker.add(() => {
      marqueeTween.timeScale(speed.v);
      ringTween.timeScale(speed.v);
    });

    // Big line before contact drifts sideways with scroll
    gsap.fromTo('[data-bigline]', { xPercent: 0 }, {
      xPercent: -28, ease: 'none',
      scrollTrigger: { trigger: '.bigline', start: 'top bottom', end: 'bottom top', scrub: 0.5 }
    });

    // Footer name rises letter by letter
    const footerWord = document.querySelector('[data-footer-word]');
    if (hasSplit && footerWord) {
      const chars = SplitText.create(footerWord, { type: 'chars', mask: 'chars' }).chars;
      gsap.from(chars, {
        yPercent: 105, duration: 1, ease: 'power4.out', stagger: 0.035,
        scrollTrigger: { trigger: footerWord, start: 'top 95%', toggleActions: 'play none none none' }
      });
    }

    // Magnetic pull on the main buttons (mouse only)
    if (window.matchMedia('(pointer: fine)').matches) {
      document.querySelectorAll('.btn--primary, .badge, .theme-btn').forEach((el) => {
        const strength = el.classList.contains('badge') ? 0.18 : 0.28;
        el.addEventListener('mousemove', (e) => {
          const r = el.getBoundingClientRect();
          gsap.to(el, {
            x: (e.clientX - (r.left + r.width / 2)) * strength,
            y: (e.clientY - (r.top + r.height / 2)) * strength,
            duration: 0.4, ease: 'power3.out'
          });
        });
        el.addEventListener('mouseleave', () => gsap.to(el, { x: 0, y: 0, duration: 0.8, ease: 'elastic.out(1, 0.4)' }));
      });
    }

    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());
    window.addEventListener('load', () => ScrollTrigger.refresh());
  };

  /* ---------- FAQ folding ---------- */
  document.querySelectorAll('[data-faq] .ln--h').forEach((btn) => {
    btn.addEventListener('click', () => {
      const body = document.getElementById(btn.getAttribute('aria-controls'));
      const open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!open));
      if (open) {
        if (motion) {
          gsap.to(body, {
            height: 0, duration: 0.35, ease: 'power2.inOut', overwrite: true,
            onComplete: () => { body.hidden = true; gsap.set(body, { clearProps: 'height' }); ScrollTrigger.refresh(); }
          });
        } else {
          body.hidden = true;
        }
      } else {
        body.hidden = false;
        if (motion) {
          gsap.fromTo(body, { height: 0 }, {
            height: 'auto', duration: 0.45, ease: 'power2.out', overwrite: true,
            onComplete: () => { gsap.set(body, { clearProps: 'height' }); ScrollTrigger.refresh(); }
          });
        }
      }
    });
  });

  /* ---------- Copy email ---------- */
  const copyStatus = document.querySelector('[data-copy-status]');
  document.querySelectorAll('[data-copy]').forEach((b) => {
    b.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(b.dataset.copy);
        b.textContent = 'Copied';
        copyStatus.textContent = 'Email address copied';
      } catch (e) {
        window.location.href = 'mailto:' + b.dataset.copy;
      }
      setTimeout(() => { b.textContent = 'Copy'; copyStatus.textContent = ''; }, 2200);
    });
  });

  /* ---------- Contact form: hands off to email or WhatsApp ---------- */
  const form = document.querySelector('[data-form]');
  const formError = form.querySelector('[data-form-error]');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const via = (e.submitter && e.submitter.dataset.send) || 'email';
    const data = new FormData(form);
    const name = String(data.get('name') || '').trim();
    const business = String(data.get('business') || '').trim();
    const need = String(data.get('need') || 'Something else');
    const message = String(data.get('message') || '').trim();

    if (!name) {
      formError.textContent = 'Add your name so I know who to reply to.';
      form.elements['name'].focus();
      return;
    }
    formError.textContent = '';

    const text = [
      'Hi Harshvardhan,',
      '',
      `I'm ${name}${business ? ` from ${business}` : ''}. I'm getting in touch about: ${need.toLowerCase()}.`,
      message ? `\n${message}` : '',
      '',
      'Thanks!'
    ].join('\n');

    if (via === 'whatsapp') {
      window.open('https://api.whatsapp.com/send?phone=918930525786&text=' + encodeURIComponent(text), '_blank', 'noopener');
    } else {
      const subject = `Hello from ${name}` + (business ? ` (${business})` : '');
      window.location.href = 'mailto:harshchauhan4542@gmail.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(text);
    }
  });

  /* ---------- Start ---------- */
  if (motion) {
    initScroll();
    runLoader(heroIntro);
  } else {
    const loader = document.querySelector('.loader');
    if (loader) loader.remove();
  }
})();
