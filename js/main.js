/* Studio Wonderland – Interaktionen (GSAP + ScrollTrigger + Lenis) */
(function () {
  'use strict';

  const hasGsap = typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined';
  if (!hasGsap) {
    document.documentElement.classList.add('no-js');
    const pre = document.getElementById('preloader');
    if (pre) pre.remove();
    return;
  }
  gsap.registerPlugin(ScrollTrigger);

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Smooth scroll ---------- */
  let lenis = null;
  if (typeof Lenis !== 'undefined' && !reduceMotion) {
    lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
    document.querySelectorAll('a[href^="#"]').forEach((a) => {
      a.addEventListener('click', (e) => {
        const id = a.getAttribute('href');
        if (id.length < 2) { e.preventDefault(); lenis.scrollTo(0); return; }
        const target = document.querySelector(id);
        if (!target) return;
        e.preventDefault();
        closeMenu();
        lenis.scrollTo(target, { offset: 0, duration: 1.4 });
      });
    });
  }

  /* ---------- Split letters ---------- */
  function splitLetters(el) {
    const text = el.textContent.trim();
    el.textContent = '';
    const frag = document.createDocumentFragment();
    [...text].forEach((ch) => {
      const outer = document.createElement('span');
      outer.className = 'letter';
      const inner = document.createElement('span');
      inner.textContent = ch;
      outer.appendChild(inner);
      frag.appendChild(outer);
    });
    el.appendChild(frag);
    const inner = [...el.querySelectorAll('.letter > span')];
    gsap.set(inner, { yPercent: 110 }); // hidden below the mask until animated in
    return inner;
  }

  /* ---------- Preloader + Hero intro ---------- */
  const heroLetters = document.querySelector('[data-split-letters]');
  const heroInner = heroLetters ? splitLetters(heroLetters) : [];
  const bars = gsap.utils.toArray('.preloader-bar');
  const preloader = document.getElementById('preloader');

  gsap.set('.hero-card', { clipPath: 'inset(45% 30% 45% 30% round 14px)', scale: 0.96 });
  gsap.set('.hero-image', { scale: 1.3 });
  gsap.set('[data-reveal-fade]', { opacity: 0, y: 16 });

  const intro = gsap.timeline({ defaults: { ease: 'power4.inOut' }, delay: 0.25 });

  intro
    .to(bars, { scaleY: 0, duration: 1.1, stagger: { each: 0.08, from: 'random' }, ease: 'power4.inOut' })
    .to('.hero-card', { clipPath: 'inset(0% 0% 0% 0% round 14px)', scale: 1, duration: 1.5, ease: 'expo.inOut' }, '-=0.9')
    .to('.hero-image', { scale: 1.12, duration: 2.2, ease: 'expo.out' }, '<')
    .set(preloader, { display: 'none' }, '-=1.0')
    .to('.hero-lines i', { scaleY: 1, duration: 1.4, stagger: 0.08, ease: 'expo.out' }, '-=1.2')
    .to(heroInner, { yPercent: 0, duration: 1.2, stagger: 0.055, ease: 'expo.out' }, '-=1.1')
    .to('.navbar', { opacity: 1, duration: 0.9, ease: 'power2.out' }, '-=1.0')
    .to('.hero-glass', { opacity: 1, y: 0, duration: 1, ease: 'power3.out' }, '-=0.9')
    .to('[data-reveal-fade]', { opacity: 1, y: 0, duration: 0.9, stagger: 0.1, ease: 'power3.out' }, '-=0.8');

  gsap.set('.hero-glass', { opacity: 0, y: 24 });

  if (reduceMotion) {
    intro.progress(1);
  }

  /* ---------- Hero parallax ---------- */
  gsap.to('.hero-media', {
    yPercent: 14,
    ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
  });
  gsap.to('.hero-bottom, .hero-glass, .scroll-down', {
    y: -60, opacity: 0.2,
    ease: 'none',
    scrollTrigger: { trigger: '.hero', start: '40% top', end: 'bottom top', scrub: true },
  });

  /* ---------- Generic reveals ---------- */
  gsap.utils.toArray('[data-reveal]').forEach((el) => {
    if (el.closest('.hero')) return; // hero handled by intro
    gsap.fromTo(el,
      { opacity: 0, y: 70 },
      {
        opacity: 1, y: 0, duration: 1.2, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 88%', toggleActions: 'play none none none' },
      }
    );
  });

  gsap.utils.toArray('[data-reveal-stagger]').forEach((group) => {
    const items = [...group.children];
    gsap.fromTo(items,
      { opacity: 0, y: 40 },
      {
        opacity: 1, y: 0, duration: 1, stagger: 0.06, ease: 'power3.out',
        scrollTrigger: { trigger: group, start: 'top 88%' },
      }
    );
  });

  /* Feature cards: section stays pinned while the cards rise in one after another (scrubbed) */
  gsap.utils.toArray('[data-feature-scrub]').forEach((grid) => {
    const cards = [...grid.children];
    const section = grid.closest('.section-why');
    const offsets = [120, 120, 105, 150];
    gsap.set(cards, { yPercent: (i) => offsets[i] || 120, opacity: 0 });
    gsap.to(cards, {
      yPercent: 0, opacity: 1, stagger: 0.18, ease: 'none',
      scrollTrigger: {
        trigger: section,
        start: 'top top',
        end: () => '+=' + (section.offsetHeight - window.innerHeight) * 0.8,
        scrub: 0.6,
        invalidateOnRefresh: true,
      },
    });
  });

  /* ---------- Highlight text ---------- */
  gsap.utils.toArray('.highlight-text').forEach((el) => {
    gsap.fromTo(el,
      { backgroundSize: '0% 100%' },
      {
        backgroundSize: '100% 100%', duration: 1, ease: 'power4.in',
        scrollTrigger: { trigger: el, start: 'top 80%', end: 'top 30%', toggleActions: 'play none none reverse' },
      }
    );
  });

  /* ---------- Footer wordmark: letters rise once the footer is in view ---------- */
  gsap.utils.toArray('[data-split-letters-scroll]').forEach((el) => {
    const inner = splitLetters(el);
    gsap.to(inner, {
      yPercent: 0, stagger: 0.06, ease: 'expo.out', duration: 1.4,
      scrollTrigger: { trigger: el, start: 'top 92%', toggleActions: 'play none none none' },
    });
  });

  /* ---------- Showcase: pinned image, letters rise one by one while scrolling ---------- */
  gsap.utils.toArray('[data-split-letters-scrub]').forEach((el) => {
    const inner = splitLetters(el);
    const section = el.closest('.section-showcase');
    gsap.to(inner, {
      yPercent: 0, stagger: 0.12, ease: 'none',
      scrollTrigger: {
        trigger: section,
        start: 'top top',
        end: () => '+=' + (section.offsetHeight - window.innerHeight) * 0.85,
        scrub: 0.5,
        invalidateOnRefresh: true,
      },
    });
  });

  gsap.to('[data-parallax-slow]', {
    yPercent: 10, ease: 'none',
    scrollTrigger: { trigger: '.section-showcase', start: 'top bottom', end: 'bottom top', scrub: true },
  });

  /* ---------- Footer: slides up and settles from a slight zoom while it enters ---------- */
  gsap.fromTo('.footer',
    { yPercent: 15, scale: 1.05 },
    {
      yPercent: 0, scale: 1, ease: 'none',
      scrollTrigger: { trigger: '.footer-trigger', start: 'top bottom', end: 'bottom bottom', scrub: true },
    }
  );

  /* ---------- Counters ---------- */
  gsap.utils.toArray('[data-counter]').forEach((el) => {
    const target = parseFloat(el.dataset.target);
    const suffix = el.dataset.suffix || '';
    const obj = { v: 0 };
    gsap.to(obj, {
      v: target, duration: 1.8, ease: 'power3.out',
      onUpdate: () => { el.textContent = Math.round(obj.v) + suffix; },
      scrollTrigger: { trigger: el, start: 'top 85%' },
    });
  });

  /* ---------- FAQ accordion ---------- */
  document.querySelectorAll('.faq-item').forEach((item) => {
    const top = item.querySelector('.faq-top');
    const bottom = item.querySelector('.faq-bottom');
    let lastToggle = 0;
    top.addEventListener('click', () => {
      const now = performance.now();
      if (now - lastToggle < 350) return; // guard against duplicate touch + mouse events
      lastToggle = now;
      const isOpen = item.classList.contains('is-open');
      document.querySelectorAll('.faq-item.is-open').forEach((open) => {
        if (open === item) return;
        open.classList.remove('is-open');
        open.querySelector('.faq-top').setAttribute('aria-expanded', 'false');
        gsap.to(open.querySelector('.faq-bottom'), { height: 0, duration: 0.5, ease: 'power3.inOut' });
      });
      item.classList.toggle('is-open', !isOpen);
      top.setAttribute('aria-expanded', String(!isOpen));
      gsap.to(bottom, {
        height: isOpen ? 0 : 'auto',
        duration: 0.55,
        ease: 'power3.inOut',
        onComplete: () => ScrollTrigger.refresh(),
      });
    });
  });

  /* ---------- Testimonial slider ---------- */
  const slider = document.getElementById('testimonialSlider');
  if (slider) {
    const track = slider.querySelector('.testimonial-track');
    const slides = [...track.children];
    let index = 0;
    let busy = false;
    const go = (dir) => {
      if (busy) return;
      busy = true;
      index = (index + dir + slides.length) % slides.length;
      const current = slides.find((s) => s.classList.contains('is-active')) || slides[0];
      gsap.to(current.querySelectorAll('.testimonial-card_body, .testimonial-card_author'), { opacity: 0, y: -10, duration: 0.3, ease: 'power2.in' });
      gsap.to(track, {
        xPercent: -100 * index, duration: 0.8, ease: 'power3.inOut',
        onComplete: () => {
          busy = false;
          slides.forEach((s) => s.classList.remove('is-active'));
          slides[index].classList.add('is-active');
          gsap.fromTo(slides[index].querySelectorAll('.testimonial-card_body, .testimonial-card_author'),
            { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.08, ease: 'power3.out' });
          gsap.set(current.querySelectorAll('.testimonial-card_body, .testimonial-card_author'), { opacity: 1, y: 0 });
        },
      });
    };
    slides[0].classList.add('is-active');
    slider.querySelectorAll('.testimonial-arrow').forEach((btn) => {
      btn.addEventListener('click', () => go(parseInt(btn.dataset.dir, 10)));
    });
    // Swipe
    let startX = null;
    slider.addEventListener('pointerdown', (e) => { startX = e.clientX; });
    slider.addEventListener('pointerup', (e) => {
      if (startX === null) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
      startX = null;
    });
  }

  /* ---------- Mobile menu ---------- */
  const burger = document.getElementById('navBurger');
  const menu = document.getElementById('mobileMenu');
  function closeMenu() {
    if (!menu || !menu.classList.contains('is-open')) return;
    burger.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
    gsap.to(menu.querySelectorAll('a'), { opacity: 0, y: 24, duration: 0.3, stagger: 0.03, onComplete: () => menu.classList.remove('is-open') });
    if (lenis) lenis.start();
  }
  if (burger && menu) {
    let lastBurger = 0;
    burger.addEventListener('click', () => {
      const now = performance.now();
      if (now - lastBurger < 350) return;
      lastBurger = now;
      if (menu.classList.contains('is-open')) { closeMenu(); return; }
      menu.classList.add('is-open');
      burger.classList.add('is-open');
      burger.setAttribute('aria-expanded', 'true');
      if (lenis) lenis.stop();
      gsap.fromTo(menu.querySelectorAll('a'), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.7, stagger: 0.06, ease: 'power3.out', delay: 0.1 });
    });
  }

  /* ---------- Magnetic buttons (subtle) ---------- */
  if (window.matchMedia('(pointer: fine)').matches && !reduceMotion) {
    document.querySelectorAll('.testimonial-arrow').forEach((btn) => {
      const strength = 0.25;
      btn.addEventListener('mousemove', (e) => {
        const r = btn.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2;
        const y = e.clientY - r.top - r.height / 2;
        gsap.to(btn, { x: x * strength, y: y * strength, duration: 0.4, ease: 'power3.out' });
      });
      btn.addEventListener('mouseleave', () => gsap.to(btn, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1, 0.5)' }));
    });
  }

  /* ---------- Refresh on load (fonts, images) ---------- */
  window.addEventListener('load', () => ScrollTrigger.refresh());
})();
