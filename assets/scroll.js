// ScrollTrigger is the only scroll controller. All links, focus and wheel
// events retain their native browser behavior, including while scrubbing.
(() => {
  const { gsap, ScrollTrigger } = window;
  if (!gsap || !ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  // A global refresh temporarily scrolls to zero. On touch screens the browser
  // can animate that seek while the URL bar or keyboard is changing size.
  // These timelines have no pins, so we can remeasure them in place instead.
  const touch = matchMedia('(pointer: coarse)').matches;
  ScrollTrigger.config(touch
    ? { ignoreMobileResize: true, autoRefreshEvents: 'none' }
    : { ignoreMobileResize: true });
  if (touch) {
    // GSAP still runs its own orientation refresh. Its temporary positioning
    // must be synchronous, even when section links use smooth scrolling.
    ScrollTrigger.addEventListener('refreshInit', () => root.classList.add('measuring'));
    ScrollTrigger.addEventListener('refresh', () => root.classList.remove('measuring'));
  }

  // A column of phosphor turns into street lights at the vanishing point.
  // Reuse the rain's glyph atlas. Only repaint when the scroll front changes.
  const curtain = document.querySelector('#code-curtain');
  const scene = document.querySelector('#scene');
  const ctx = curtain.getContext('2d');
  const entrance = 'top 70%';
  const columns = Array.from({length: 80}, (_, i) => ({
    left: 20 * i,
    delay: .53 * Math.abs((i - 39.5) / 40) + .17 * ((i * 37) % 59) / 59,
    speed: .7 + (i * 7 % 13) / 15,
    offset: i * 47 % 40
  }));
  const street = { progress: 1 };
  // One strip for each character variant. A scroll frame composites at most
  // two slices per column instead of issuing thousands of glyph draws.
  const tails = document.createElement('canvas');
  const tips = document.createElement('canvas');
  const variants = 16;
  tails.width = tips.width = variants * 20;
  tails.height = 64 * 20;
  tips.height = 11 * 20;
  function prepareCurtain() {
    const rain = tails.getContext('2d');
    const lead = tips.getContext('2d');
    rain.globalAlpha = 1;
    rain.fillStyle = getComputedStyle(root).getPropertyValue('--bg').trim();
    rain.fillRect(0, 0, tails.width, tails.height);
    lead.clearRect(0, 0, tips.width, tips.height);
    for (let i = 0; i < variants; i++) {
      for (let j = 0; j < 64; j++) {
        const glyph = (j * 11 + i * 7) % charset.length;
        rain.globalAlpha = .35 * (1 - ((i * 5 + 69 - j) % 23) / 23) ** 2;
        rain.drawImage(glyphStrip, glyph * 34, 0, 34, 36, i * 20, j * 20, 20, 20);
        if (j < 11) {
          lead.globalAlpha = (1 - j / 11) ** 2;
          lead.drawImage(glyphStrip, glyph * 34, j ? 0 : 36, 34, 36, i * 20, j * 20, 20, 20);
        }
      }
    }
    painted = undefined;
  }
  let painted;
  function renderStreet() {
    const progress = Math.round(street.progress * 240) / 240;
    if (painted === progress) return;
    painted = progress;
    scene.toggleAttribute('data-covered', progress < .02);
    curtain.hidden = progress >= 1;
    if (curtain.hidden) return;
    ctx.clearRect(0, 0, 1600, 800);
    for (const column of columns) {
      const {left, delay, speed, offset} = column;
      const head = Math.floor((progress - delay) * 146) - 2;
      if (head >= 40) continue;
      const top = Math.max(0, head) * 20;
      const strip = offset % variants * 20;
      const drift = 24 - Math.floor(progress * 16 * speed);
      ctx.drawImage(tails, strip, top + drift * 20, 20, 800 - top, left, top, 20, 800 - top);
      if (head >= 0) ctx.drawImage(tips, strip, 0, 20, 220, left, top, 20, 220);
    }
  }

  function sequence(trigger, start, end, scrub = .26) {
    return gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger, start, end, scrub, invalidateOnRefresh: true }
    });
  }

  function division(section) {
    sequence(section, entrance, 'top 36%')
      .fromTo(section, { '--rule': 0, '--power-line': .8 },
        { '--rule': 1, '--power-line': 0, ease: 'power1.out' });
  }

  let syncTouchReveal;
  function build(small) {
    root.classList.add('scroll-on');
    const home = sequence('#home', 'top top', 'bottom top', .24);
    home.to(travel, { rain: small ? .65 : 1.8, duration: 1 }, 0)
      .to(travel, { signal: 1, duration: small ? .24 : .23 }, small ? .21 : .045)
      .to('.identity', { yPercent: small ? -4 : -12, duration: .8 }, 0)
      .to('#crt', {
        yPercent: small ? 8 : 20, xPercent: small ? 0 : -6,
        scale: small ? .94 : 1.055, rotation: small ? 0 : -3,
        duration: .85, ease: 'power1.out'
      }, 0);

    division('#projects');
    // Open the scope from a scan line. No controls share the image clip.
    sequence('.monitor', entrance, 'top 43%', .18)
      .fromTo('#illustration', { clipPath: 'inset(49.6% 39%)' },
        { clipPath: 'inset(49% 0%)', duration: .24 })
      .to('#illustration', { clipPath: 'inset(0% 0%)', duration: .76, ease: 'power2.out' });
    gsap.from('.project', {
      x: small ? 12 : 44, opacity: .55, stagger: .055, duration: .68, ease: 'power3.out',
      scrollTrigger: { trigger: '.project-list', start: entrance, once: true, fastScrollEnd: true }
    });

    division('#experience');
    sequence('.timeline', entrance, 'bottom 54%')
      .fromTo('.timeline', { '--trace': 0 }, { '--trace': 1 });
    // The switch chooses the top layer. Both directions use the same
    // scroll position, including immediately after a mid-scan reversal.
    const print = document.querySelector('.headshot .print');
    sequence(print, entrance, 'top 28%', .1)
      .fromTo(print, { '--scan': '0%' }, { '--scan': '100%', duration: 1, ease: 'none' }, 0)
      .fromTo(print, { '--beam': 0 }, { '--beam': .82, duration: .2 }, 0)
      .to(print, { '--beam': 0, duration: .2 }, .8);
    gsap.from('.community > div', {
      y: small ? 14 : 28, stagger: .12, duration: .82, ease: 'power3.out',
      scrollTrigger: { trigger: '.community', start: entrance, once: true }
    });

    // Enter from the centre. Leave enough unobstructed space for the
    // original live animation, keyboard controls and movable aperture.
    // Only the temporary rain overlay is scaled. Keep all 80 glyph
    // columns and the original scene canvas at its own resolution.
    const scale = small ? .5 : 1;
    curtain.width = 1600 * scale;
    curtain.height = 800 * scale;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    prepareCurtain();
    const reveal = sequence('.night', entrance, () => '+=' + Math.min(
      innerHeight * .49, scene.offsetHeight * .92
    ), .21).fromTo(street, { progress: 0 }, {
      progress: 1, onUpdate: renderStreet, ease: 'power1.inOut'
    });
    // ScrollTrigger can seek directly to the end during a hash jump or
    // layout refresh with tween callbacks suppressed. Sync the canvas too.
    const syncReveal = () => {
      const position = reveal.scrollTrigger.progress;
      if (position === 0 || position === 1) street.progress = position;
      painted = undefined;
      renderStreet();
    };
    if (touch) syncTouchReveal = syncReveal;
    ScrollTrigger.addEventListener('refresh', syncReveal);
    syncReveal();

    division('#credentials');
    gsap.from('#credentials .section-top', {
      y: 20, duration: .6, ease: 'power2.out',
      scrollTrigger: { trigger: '#credentials .section-top', start: entrance, once: true }
    });

    division('#workbench');
    gsap.from('.stats p', {
      y: 16, stagger: .1, duration: .6, ease: 'power2.out',
      scrollTrigger: { trigger: '.calendar', start: entrance, once: true }
    });

    division('#about');
    sequence('.portrait', entrance, 'top 32%')
      .from('.portrait img, .portrait canvas', { yPercent: small ? 4 : 15, scale: small ? .97 : .88, ease: 'power2.out' });

    sequence('footer', 'clamp(top 70%)', 'clamp(bottom bottom)', .2)
      .fromTo('#signature', { '--typed': '0%' }, { '--typed': '118%', ease: 'power2.out' });

    return () => {
      ScrollTrigger.removeEventListener('refresh', syncReveal);
      syncTouchReveal = null;
      print.style.removeProperty('--scan');
      print.style.removeProperty('--beam');
      root.classList.remove('scroll-on');
      curtain.hidden = true;
      scene.removeAttribute('data-covered');
      painted = undefined;
      travel.signal = travel.rain = 0;
      paint();
    };
  }

  let media;
  function motion() {
    if (root.dataset.paused === 'true' || (touch && reduced.matches)) {
      media?.revert();
      media = null;
    } else if (!media && touch) {
      // Rotating a phone can cross the desktop breakpoint. Keep one context
      // in both orientations so matchMedia never tears down a live gesture.
      media = gsap.context(() => build(true));
    } else if (!media) {
      media = gsap.matchMedia();
      media.add({
        desktop: '(min-width: 841px)',
        mobile: '(max-width: 840px)',
        reduce: '(prefers-reduced-motion: reduce)'
      }, ({ conditions }) => {
        if (!conditions.reduce) return build(conditions.mobile);
      });
    }
  }
  function measure() {
    if (!media) return;
    if (!touch) return ScrollTrigger.refresh();
    for (const trigger of ScrollTrigger.getAll()) trigger.refresh();
    syncTouchReveal?.();
  }
  motion();
  document.fonts.ready.then(() => touch ? queueRefresh() : measure());
  // Let the browser position an initial fragment before enabling smooth links.
  window.addEventListener('load', () => {
    requestAnimationFrame(() => root.classList.add('sc-ready'));
  }, { once: true });
  new MutationObserver(motion).observe(root, {attributes:true, attributeFilter:['data-paused']});
  new MutationObserver(() => {
    if (media) { prepareCurtain(); renderStreet(); }
  }).observe(root, {attributes:true, attributeFilter:['data-theme']});

  // Certificate filters, workbench tabs and expanded details can change
  // the page length independently of the window size.
  // Refreshing mid-scroll cancels native smooth navigation to a new tab.
  let refresh;
  function queueRefresh() {
    clearTimeout(refresh);
    refresh = setTimeout(() => {
      refresh = 0;
      measure();
    }, 450);
  }
  new ResizeObserver(queueRefresh).observe(document.body);
  if (touch) {
    // Keep the scroll range stable during height-only browser chrome changes.
    let width = innerWidth;
    window.addEventListener('resize', () => {
      if (innerWidth === width) return;
      width = innerWidth;
      queueRefresh();
    });
    window.addEventListener('pageshow', queueRefresh);
  }
  window.addEventListener('scroll', () => {
    if (refresh) queueRefresh();
  }, { passive: true });
})();
