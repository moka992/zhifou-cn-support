// Progressive enhancements only: the pages are complete without JavaScript.
(() => {
  // The first version of this site was one page with #privacy, #terms and #support sections.
  // Links to those anchors (from the app or elsewhere) open the matching page instead.
  if (document.body.classList.contains('page-home')) {
    const to = { '#privacy': 'privacy/', '#terms': 'terms/', '#support': 'support/', '#english': 'en/' }[location.hash];
    if (to) { location.replace(to); return; }
  }
  const doc = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Reveal on scroll. Anything already on screen stays put, so nothing flickers on load.
  const items = document.querySelectorAll('.reveal');
  items.forEach(el => { if (el.getBoundingClientRect().top < innerHeight) el.classList.add('in'); });
  doc.classList.add('js');
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver(entries => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(el => io.observe(el));
  } else items.forEach(el => el.classList.add('in'));

  // Reading progress, back-to-top
  const bar = document.querySelector('.progress span');
  const top = document.querySelector('.to-top');
  let ticking = false;
  const onScroll = () => {
    ticking = false;
    const max = doc.scrollHeight - innerHeight;
    if (bar) bar.style.setProperty('--p', max > 0 ? Math.min(1, scrollY / max) : 0);
    if (top) top.classList.toggle('show', scrollY > innerHeight);
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  // Table of contents: highlight the section in view
  const links = [...document.querySelectorAll('.toc a[data-toc]')];
  const current = document.querySelector('[data-current]');
  if (links.length && 'IntersectionObserver' in window) {
    const byId = new Map(links.map(a => [a.dataset.toc, a]));
    const seen = new Set();
    const io = new IntersectionObserver(entries => {
      for (const e of entries) e.isIntersecting ? seen.add(e.target.id) : seen.delete(e.target.id);
      const first = [...byId.keys()].find(id => seen.has(id));
      if (!first) return;
      links.forEach(a => a.classList.toggle('on', a.dataset.toc === first));
      if (current) current.textContent = byId.get(first).lastElementChild.textContent;
    }, { rootMargin: '-15% 0px -70% 0px' });
    byId.forEach((_, id) => { const s = document.getElementById(id); if (s) io.observe(s); });
  }
  const mobileToc = document.querySelector('.toc-mobile');
  mobileToc?.addEventListener('click', e => { if (e.target.closest('a')) mobileToc.open = false; });

  // Language menu: close on outside click or Escape
  const lang = document.querySelector('.language');
  if (lang) {
    document.addEventListener('click', e => { if (lang.open && !lang.contains(e.target)) lang.open = false; });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && lang.open) { lang.open = false; lang.querySelector('summary').focus(); } });
  }

  // Copy email address
  document.querySelectorAll('[data-copy]').forEach(btn => btn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(btn.dataset.copy);
      const label = btn.querySelector('span'), was = label.textContent;
      label.textContent = btn.dataset.done;
      setTimeout(() => { label.textContent = was; }, 1600);
    } catch { location.href = 'mailto:' + btn.dataset.copy; }
  }));
})();
