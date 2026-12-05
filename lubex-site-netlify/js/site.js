(() => {
  const hdr = document.querySelector('.hdr');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // header: solid after scroll (pages with dark hero only)
  if (hdr && !hdr.classList.contains('light')) {
    const onS = () => hdr.classList.toggle('solid', scrollY > 40);
    onS(); addEventListener('scroll', onS, { passive: true });
  }

  // mobile menu
  const menuBtn = document.querySelector('.hdr .menu');
  if (menuBtn) menuBtn.addEventListener('click', () => {
    const open = hdr.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', open);
  });

  // reveal on scroll
  const rv = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -8% 0px' });
    rv.forEach(el => io.observe(el));
  } else rv.forEach(el => el.classList.add('in'));

  // count up
  document.querySelectorAll('[data-count]').forEach(el => {
    const end = +el.dataset.count;
    if (reduce || !('IntersectionObserver' in window)) { el.textContent = end; return; }
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return; io.disconnect();
      const t0 = performance.now(), d = 1400;
      const step = t => { const k = Math.min(1, (t - t0) / d); el.textContent = Math.round(end * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    });
    io.observe(el);
  });

  // journey: truck follows road while scrolling
  const j = document.querySelector('.journey');
  if (j) {
    const path = j.querySelector('#road-path');
    const prog = j.querySelector('#road-prog');
    const truck = j.querySelector('#truck');
    const stages = [...j.querySelectorAll('.stage')];
    const dots = [...j.querySelectorAll('.dots i')];
    const L = path.getTotalLength();
    prog.style.strokeDasharray = L; prog.style.strokeDashoffset = L;
    let last = -1;
    const tick = () => {
      if (innerWidth <= 900) return;
      const r = j.getBoundingClientRect();
      const total = r.height - innerHeight;
      const p = Math.min(1, Math.max(0, -r.top / total));
      const len = p * L;
      const pt = path.getPointAtLength(len);
      const pt2 = path.getPointAtLength(Math.min(L, len + 1));
      const ang = Math.atan2(pt2.y - pt.y, pt2.x - pt.x) * 180 / Math.PI;
      truck.setAttribute('transform', `translate(${pt.x} ${pt.y}) rotate(${ang}) scale(1.5)`);
      prog.style.strokeDashoffset = L - len;
      const idx = Math.min(stages.length - 1, Math.floor(p * stages.length));
      if (idx !== last) {
        stages.forEach((s, i) => s.classList.toggle('on', i === idx));
        dots.forEach((d, i) => d.classList.toggle('on', i <= idx));
        last = idx;
      }
    };
    tick();
    addEventListener('scroll', () => requestAnimationFrame(tick), { passive: true });
    addEventListener('resize', tick);
  }

  const y = document.getElementById('yr'); if (y) y.textContent = new Date().getFullYear();
})();
