// Builds the website of 知否运势, the China mainland edition of Zhifou (GitHub Pages), from
// locales/*.json into docs/. Same design and generator as the international site (../website);
// only the text differs, to match the offline China edition (no AI; prompts are copied instead).
// Pages: / (overview), /privacy/, /terms/, /support/ in Simplified Chinese, and /en/<page>/ in English.
// All links are relative, so the site works under https://<user>.github.io/<repo>/.
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';

const ORIGIN = 'https://moka992.github.io/zhifou-cn-support';
const REPO = 'https://github.com/moka992/zhifou-cn-support';
// App Store ID of the China edition. Empty until its App Store record exists: the
// App Store buttons and the Smart App Banner then stay hidden.
const APP_ID = '';
const APP_STORE = APP_ID ? `https://apps.apple.com/cn/app/id${APP_ID}` : '';
const OUT = process.argv[2] ?? 'docs';
const UPDATED = '2026-12-05';
const DEVELOPER = 'Yusen Wang';
const EMAIL = 'wm88889@hotmail.com';
const EULA = 'https://www.apple.com/legal/internet-services/itunes/dev/stdeula/';
// Short content hashes appended to stylesheet and script URLs, so a new version is fetched at once after an update.
const ver = f => createHash('sha256').update(readFileSync(f)).digest('hex').slice(0, 10);
const V = { style: ver('src/style.css'), site: ver('src/site.js'), appCss: ver('src/app/app.css'), appJs: ver('src/app/app.js') };
const codes = ['zh-Hans', 'en'];   // the first is served at the site root
const ROOT = codes[0];
const pages = ['privacy', 'terms', 'support'];
// The online tools (tarot, I Ching, horoscope, birth chart, dice, coin, wheel) live at /app/.
// They are linked from the overview rather than the top navigation.
const APP = 'app';
const APP_TABS = ['tarot', 'iching', 'horoscope', 'chart', 'tools'];

const esc = v => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const prose = t => esc(t).replaceAll(EMAIL, `<a href="mailto:${EMAIL}">${EMAIL}</a>`);
const lines = t => esc(t).replaceAll('\n', '<br>');
const path = (code, page) => (code === ROOT ? '' : code + '/') + (page ? page + '/' : '');
const rel = (fromCode, fromPage, code, page) => {
  const depth = (fromCode === ROOT ? 0 : 1) + (fromPage ? 1 : 0);
  return ('../'.repeat(depth) || './') + path(code, page);
};

// ---------- Load and validate every language against the root language ----------
const locales = codes.map(code => {
  const l = JSON.parse(readFileSync(join('locales', code + '.json'), 'utf8'));
  if (l.code !== code) throw new Error('code mismatch ' + code);
  return l;
});
const en = locales[0];   // reference language (Simplified Chinese)
const shape = (a, b, where) => {
  if (Array.isArray(a)) {
    if (!Array.isArray(b) || a.length !== b.length) throw new Error(`${where}: length ${b?.length} vs ${a.length}`);
    a.forEach((x, i) => shape(x, b[i], `${where}[${i}]`));
  } else if (a && typeof a === 'object') {
    for (const k of Object.keys(a)) { if (!(k in b)) throw new Error(`${where}.${k} missing`); shape(a[k], b[k], `${where}.${k}`); }
  } else if (typeof b !== typeof a || (typeof b === 'string' && !b.trim())) throw new Error(`${where}: bad value`);
};
for (const l of locales.slice(1)) {
  shape(en.ui, l.ui, l.code + '.ui');
  for (const kind of ['privacy', 'terms']) {
    if (l[kind].length !== en[kind].length) throw new Error(`${l.code}.${kind}: ${l[kind].length} sections, English has ${en[kind].length}`);
    l[kind].forEach((s, i) => {
      const e = en[kind][i];
      if (s.id !== e.id || !s.title) throw new Error(`${l.code}.${kind}[${i}] ${s.id}`);
      for (const k of ['paragraphs', 'bullets']) if ((e[k]?.length ?? 0) !== (s[k]?.length ?? 0)) throw new Error(`${l.code}.${kind}.${s.id}.${k} count`);
    });
  }
  if (l.support.length !== en.support.length) throw new Error(`${l.code}.support count`);
  l.support.forEach((s, i) => { if (s.paragraphs.length !== en.support[i].paragraphs.length) throw new Error(`${l.code}.support[${i}] paragraphs`); });
}
for (const l of locales) {
  const text = JSON.stringify(l);
  if (/[​-‍﻿]/.test(text)) throw new Error('zero-width character in ' + l.code);
  if (!text.includes(EMAIL)) throw new Error('contact email missing in ' + l.code);
}

// ---------- Icons (24 px, 1.6 stroke) ----------
const ICONS = {
  shield: '<path d="M12 2.9 19.25 5.6v5.6c0 4.6-3 8.3-7.25 9.9-4.25-1.6-7.25-5.3-7.25-9.9V5.6L12 2.9Z"/><path d="m9 12 2.1 2.1L15.3 9.9"/>',
  scale: '<path d="M12 3.5v17M7 20.5h10M5.5 7h13M5.5 7 3 13a2.75 2.75 0 0 0 5 0L5.5 7Zm13 0L16 13a2.75 2.75 0 0 0 5 0l-2.5-6Z"/>',
  bubble: '<path d="M4.75 11.5c0-3.9 3.25-6.75 7.25-6.75s7.25 2.85 7.25 6.75-3.25 6.75-7.25 6.75c-1 0-1.95-.17-2.8-.5L5 19.25l1.1-3.1c-.85-1.25-1.35-2.85-1.35-4.65Z"/><path d="M9 11.5h.01M12 11.5h.01M15 11.5h.01"/>',
  person: '<circle cx="12" cy="8.25" r="3.5"/><path d="M5 19.5c.9-3.4 3.6-5.25 7-5.25s6.1 1.85 7 5.25"/><path d="m4 4 16 16"/>',
  eye: '<path d="M2.75 12S6 5.75 12 5.75 21.25 12 21.25 12 18 18.25 12 18.25 2.75 12 2.75 12Z"/><circle cx="12" cy="12" r="2.75"/><path d="m4 4 16 16"/>',
  phone: '<path d="M8 2.75h8A2.25 2.25 0 0 1 18.25 5v14A2.25 2.25 0 0 1 16 21.25H8A2.25 2.25 0 0 1 5.75 19V5A2.25 2.25 0 0 1 8 2.75Z"/><path d="M10.5 18h3"/>',
  gift: '<rect x="3.75" y="8.25" width="16.5" height="4" rx="1"/><path d="M5.25 12.25v6.5a1.5 1.5 0 0 0 1.5 1.5h10.5a1.5 1.5 0 0 0 1.5-1.5v-6.5M12 8.25v12"/><path d="M12 8.25c-1.5-3.5-5.5-4-5.5-1.75 0 1.5 2.5 1.75 5.5 1.75Zm0 0c1.5-3.5 5.5-4 5.5-1.75 0 1.5-2.5 1.75-5.5 1.75Z"/>',
  globe: '<circle cx="12" cy="12" r="8.75"/><path d="M3.5 12h17M12 3.25c2.4 2.4 3.6 5.3 3.6 8.75S14.4 18.35 12 20.75C9.6 18.35 8.4 15.45 8.4 12S9.6 5.65 12 3.25Z"/>',
  devices: '<rect x="2.75" y="4.75" width="13.5" height="11" rx="1.75"/><path d="M6.5 19.25h6"/><rect x="17.25" y="8.75" width="4" height="10.5" rx="1"/>',
  access: '<circle cx="12" cy="4.75" r="1.75"/><path d="M5 8.25c2.3.75 4.6 1.1 7 1.1s4.7-.35 7-1.1M12 9.35v4.4m0 0-2.75 6.5M12 13.75l2.75 6.5"/>',
  spark: '<path d="M12 3.5c.6 4.3 2.2 5.9 6.5 6.5-4.3.6-5.9 2.2-6.5 6.5-.6-4.3-2.2-5.9-6.5-6.5 4.3-.6 5.9-2.2 6.5-6.5Z"/><path d="M18.5 15.5c.25 1.7.8 2.25 2.5 2.5-1.7.25-2.25.8-2.5 2.5-.25-1.7-.8-2.25-2.5-2.5 1.7-.25 2.25-.8 2.5-2.5Z"/>',
  book: '<path d="M12 6.5c-1.9-1.5-4.6-2-7.25-1.75v13c2.65-.25 5.35.25 7.25 1.75 1.9-1.5 4.6-2 7.25-1.75v-13C16.6 4.5 13.9 5 12 6.5Zm0 0v13"/>',
  chip: '<rect x="6.75" y="6.75" width="10.5" height="10.5" rx="2"/><path d="M9.5 3.5v3.25M14.5 3.5v3.25M9.5 17.25v3.25M14.5 17.25v3.25M3.5 9.5h3.25M3.5 14.5h3.25M17.25 9.5h3.25M17.25 14.5h3.25"/>',
  cloud: '<path d="M7.25 18.25a4 4 0 0 1-.5-7.97A5.5 5.5 0 0 1 17.4 9.1a4.6 4.6 0 0 1-.65 9.15Z"/>',
  mail: '<rect x="3" y="5.25" width="18" height="13.5" rx="2.5"/><path d="m3.75 7 8.25 6 8.25-6"/>',
  download: '<circle cx="12" cy="12" r="8.75"/><path d="M12 7.75v8M8.5 12.75 12 16.25l3.5-3.5"/>',
  doc: '<path d="M7 2.75h6.5L18.25 7.5v11.75A2 2 0 0 1 16.25 21.25h-9.5a2 2 0 0 1-2-2v-14.5a2 2 0 0 1 2-2Z"/><path d="M13.25 3v4.75H18M8.5 12.5h7M8.5 16h5"/>',
  chevron: '<path d="m6.5 9.25 5.5 5.5 5.5-5.5"/>',
  arrow: '<path d="M5 12h13.5M13 6.5l5.5 5.5-5.5 5.5"/>',
  up: '<path d="M12 19.5v-15M6.5 10 12 4.5 17.5 10"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  copy: '<rect x="8.25" y="8.25" width="12" height="12" rx="2.5"/><path d="M15.75 5.5V5a2.25 2.25 0 0 0-2.25-2.25H5A2.25 2.25 0 0 0 2.75 5v8.5A2.25 2.25 0 0 0 5 15.75h.5"/>',
  external: '<path d="M14 4.75h5.25V10M19 5 11 13M17.25 13.5v4.25a1.5 1.5 0 0 1-1.5 1.5h-9.5a1.5 1.5 0 0 1-1.5-1.5v-9.5a1.5 1.5 0 0 1 1.5-1.5h4.25"/>',
};
const icon = (n, cls = 'i') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n]}</svg>`;
const GLANCE = ['person', 'phone', 'eye', 'cloud', 'shield'];
const PILLARS = ['person', 'eye', 'phone', 'gift'];
const CRAFT = ['globe', 'devices', 'access'];
const PROMPT = ['book', 'doc', 'copy'];
// Screens shown in the hero (left, centre, right), and screenshots cropped above the
// international app's AI controls, which the China edition does not have.
const HERO = ['05-calendar', '11-chart', '12-more'];
const CROPPED = { '01-today': 1036, '02-reading': 1270, '06-iching': 1236 };

const split = t => { const m = /^(\d+)\.\s*(.+)$/.exec(t); return m ? [m[1].padStart(2, '0'), m[2]] : ['', t]; };
const body = s => (s.paragraphs ?? []).map(p => `<p>${prose(p)}</p>`).join('') +
  (s.bullets ? '<ul>' + s.bullets.map(b => `<li>${prose(b)}</li>`).join('') + '</ul>' : '');
const heading = t => { const [n, x] = split(t); return `<h2>${n ? `<span class="num">${n}</span>` : ''}<span>${esc(x)}</span></h2>`; };
const docSections = list => list.map(s => s.id === 'summary'
  ? `<section id="summary" class="glance"><h2><span>${esc(s.title)}</span></h2><ul class="glance-grid">` +
    s.bullets.map((b, i) => `<li>${icon(GLANCE[i] ?? 'shield', 'glance-icon')}<p>${prose(b)}</p></li>`).join('') + '</ul></section>'
  : `<section id="${s.id}" class="doc-section">${heading(s.title)}<div class="prose">${body(s)}</div></section>`).join('\n');
const tocLinks = list => list.map(s => { const [n, x] = split(s.title); return `<a href="#${s.id}" data-toc="${s.id}">${n ? `<span class="num">${n}</span>` : '<span class="num dot">•</span>'}<span>${esc(x)}</span></a>`; }).join('');

const SHOTS = en.ui.features.map(f => f.shot);

function render(l, page) {
  const u = l.ui, code = l.code, r = (c, p) => rel(code, page, c, p), A = r(ROOT, '') + 'assets/';
  const B = u.brand;
  const title = page ? `${u[page]} · ${B}` : `${B} · ${u.tagline}`;
  const csp = `default-src 'none'; style-src 'self'; script-src 'self'; img-src 'self'${page === APP ? "; connect-src 'self'" : ''}; base-uri 'none'; form-action 'none'`;
  const intro = page ? u[page + 'Intro'] : u.heroLede;
  const brand = `<a class="brand" href="${r(code, '')}"><img src="${A}icon-128.png" width="28" height="28" alt=""><span>${esc(B)}</span></a>`;
  const nav = `<nav class="nav" aria-label="${esc(B)}">` + ['', ...pages].map(p => `<a href="${r(code, p)}"${p === page ? ' aria-current="page"' : ''}>${esc(p ? u[p] : u.home)}</a>`).join('') + '</nav>';
  const switcher = `<details class="language"><summary aria-label="Language">${icon('globe')}<span>${esc(l.name)}</span>${icon('chevron', 'i chev')}</summary><div class="language-list">` +
    locales.map(o => `<a href="${r(o.code, page)}" lang="${o.code}" hreflang="${o.code}"${o.code === code ? ' aria-current="true"' : ''}>${esc(o.name)}</a>`).join('') + '</div></details>';
  const header = `<a class="skip" href="#content">${esc(u.skip)}</a>${page && page !== 'support' ? '<div class="progress" aria-hidden="true"><span></span></div>' : ''}` +
    `<header class="bar"><div class="wrap bar-inner">${brand}${nav}${switcher}</div></header>`;
  const footer = `<footer class="foot"><div class="wrap"><div class="foot-grid"><div class="foot-brand">${brand}<p>${esc(u.tagline)}</p></div>` +
    `<div class="foot-links"><p>${esc(B)}</p>${['', ...pages].map(p => `<a href="${r(code, p)}">${esc(p ? u[p] : u.home)}</a>`).join('')}</div>` +
    `<div class="foot-links"><p>Apple</p>${APP_STORE ? `<a href="${APP_STORE}" rel="noreferrer">${esc(u.appStore)}</a>` : ''}<a href="${EULA}" rel="noreferrer">${esc(u.appleEula)}</a><a href="https://www.apple.com/legal/privacy/" rel="noreferrer">${esc(u.applePrivacy)}</a></div>` +
    `<div class="foot-links"><p>${esc(u.contact)}</p><a href="mailto:${EMAIL}">${EMAIL}</a><a href="${REPO}/commits/main" rel="noreferrer">${esc(u.history)}</a></div></div>` +
    `<div class="foot-note"><p>${esc(u.integrity)} ${esc(u.languageNote)}</p><p>© 2026 ${esc(u.copyright)}</p></div></div></footer>`;
  const alternates = locales.map(o => `<link rel="alternate" hreflang="${o.code}" href="${ORIGIN}/${path(o.code, page)}">`).join('') +
    `<link rel="alternate" hreflang="x-default" href="${ORIGIN}/${path(ROOT, page)}">`;
  const head = `<!doctype html>
<html lang="${code}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">` +
    `<meta http-equiv="Content-Security-Policy" content="${csp}">` +
    `<meta name="referrer" content="no-referrer"><meta name="color-scheme" content="light dark">` +
    `<meta name="theme-color" content="#f7f5fc" media="(prefers-color-scheme: light)"><meta name="theme-color" content="#0c0b1a" media="(prefers-color-scheme: dark)">` +
    (APP_ID ? `<meta name="apple-itunes-app" content="app-id=${APP_ID}">` : '') +
    `<meta name="description" content="${esc(intro)}"><title>${esc(title)}</title><link rel="canonical" href="${ORIGIN}/${path(code, page)}">${alternates}` +
    `<link rel="stylesheet" href="${A}style.css?v=${V.style}"><link rel="icon" type="image/png" sizes="32x32" href="${A}icon-32.png"><link rel="apple-touch-icon" href="${A}icon-180.png">` +
    `<meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(intro)}"><meta property="og:image" content="${ORIGIN}/assets/icon-512.png"><meta property="og:locale" content="${code.replace('-', '_')}">` +
    (page === APP ? `<link rel="stylesheet" href="${A}app/app.css?v=${V.appCss}"><script type="module" src="${A}app/app.js?v=${V.appJs}"></script>` : '') +
    `<script src="${A}site.js?v=${V.site}" defer></script></head>`;
  const shot = (name, cls = '', eager = false) => `<figure class="device ${cls}${CROPPED[name] ? ' peek' : ''}"><span class="bezel"><span class="screen"><img src="${A}shots/${code}/${name}.webp" width="660" height="${CROPPED[name] ?? 1434}" alt="${esc(u.shotAlt[name])}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async"><i class="island" aria-hidden="true"></i></span></span></figure>`;
  const store = (cls = 'primary') => !APP_STORE ? '' : `<a class="btn ${cls}" href="${APP_STORE}" rel="noreferrer">${icon('download')}<span>${esc(u.appStore)}</span></a>`;
  const docCards = list => `<div class="doc-cards">` + list.map(([href, ic, t, x, ext]) => `<a class="doc-card reveal" href="${href}"${ext ? ' rel="noreferrer"' : ''}><span class="doc-card-icon">${icon(ic)}</span><strong>${esc(t)}</strong><span>${esc(x)}</span><em>${esc(u.read)}${icon(ext ? 'external' : 'arrow')}</em></a>`).join('') + '</div>';

  if (!page) {
    const hero = `<section class="hero"><div class="aurora" aria-hidden="true"><span></span><span></span><span></span></div><div class="wrap hero-inner">` +
      `<picture class="hero-icon"><source srcset="${A}icon-dark-512.png" media="(prefers-color-scheme: dark)"><img src="${A}icon-512.png" width="112" height="112" alt="${esc(B)}"></picture>` +
      `<p class="eyebrow">${esc(u.heroEyebrow)}</p><h1 class="display">${lines(u.heroTitle)}</h1><p class="lede">${esc(u.heroLede)}</p>` +
      `<div class="actions">${store()}<a class="btn primary" href="${r(code, APP)}">${icon('spark')}<span>${esc(u.appCta)}</span></a><a class="btn ghost" href="#features">${esc(u.ctaTour)}${icon('chevron', 'i')}</a></div>` +
      `<ul class="facts">${u.heroFacts.map(f => `<li>${icon('check')}<span>${esc(f)}</span></li>`).join('')}</ul></div>` +
      `<div class="wrap hero-devices">${shot(HERO[0], 'side left')}${shot(HERO[1], 'center', true)}${shot(HERO[2], 'side right')}</div></section>`;
    const features = `<section class="features" id="features" aria-labelledby="features-title"><div class="wrap section-head reveal"><h2 id="features-title" class="headline">${esc(u.featuresTitle)}</h2><p class="lede">${esc(u.featuresLede)}</p></div>` +
      u.features.map((f, i) => `<article class="feature ${i % 2 ? 'flip' : ''} reveal" id="${f.id}"><div class="wrap feature-grid"><div class="feature-copy"><p class="eyebrow grad">${esc(f.eyebrow)}</p><h3>${esc(f.title)}</h3><p>${esc(f.body)}</p>` +
        `<ul class="ticks">${f.points.map(p => `<li>${icon('check')}<span>${esc(p)}</span></li>`).join('')}</ul></div><div class="feature-media">${shot(f.shot)}</div></div></article>`).join('') + '</section>';
    const prompt = `<section class="ai" id="prompts" aria-labelledby="prompt-title"><div class="wrap"><div class="section-head reveal"><h2 id="prompt-title" class="headline">${esc(u.promptTitle)}</h2><p class="lede">${esc(u.promptBody)}</p></div>` +
      `<div class="tiles three">${u.promptPoints.map(([t, x], i) => `<div class="tile reveal"><span class="tile-icon">${icon(PROMPT[i])}</span><strong>${esc(t)}</strong><span>${esc(x)}</span></div>`).join('')}</div></div></section>`;
    const pillars = `<section class="pillars" aria-labelledby="pillars-title"><div class="wrap"><div class="section-head reveal"><h2 id="pillars-title" class="headline">${esc(u.pillarsTitle)}</h2></div>` +
      `<div class="tiles four">${u.pillars.map(([t, x], i) => `<div class="tile reveal"><span class="tile-icon">${icon(PILLARS[i])}</span><strong>${esc(t)}</strong><span>${esc(x)}</span></div>`).join('')}</div>` +
      `<p class="center reveal"><a class="text-link" href="${r(code, 'privacy')}">${esc(u.ctaPrivacy)}${icon('arrow')}</a></p></div></section>`;
    const craft = `<section class="craft" aria-labelledby="craft-title"><div class="wrap"><div class="section-head reveal"><h2 id="craft-title" class="headline">${esc(u.craftTitle)}</h2></div>` +
      `<div class="tiles three plain">${u.craft.map(([t, x], i) => `<div class="tile reveal"><span class="tile-icon">${icon(CRAFT[i])}</span><strong>${esc(t)}</strong><span>${esc(x)}</span></div>`).join('')}</div></div></section>`;
    const docs = `<section class="docs" aria-labelledby="docs-title"><div class="wrap"><h2 id="docs-title" class="headline small reveal">${esc(u.docsTitle)}</h2>` +
      docCards([[r(code, 'privacy'), 'shield', u.privacy, u.privacyIntro], [r(code, 'terms'), 'scale', u.terms, u.termsIntro], [r(code, 'support'), 'bubble', u.support, u.supportIntro]]) + '</div></section>';
    const closing = `<section class="closing"><div class="aurora soft" aria-hidden="true"><span></span><span></span><span></span></div><div class="wrap closing-inner reveal">` +
      `<picture class="hero-icon small"><source srcset="${A}icon-dark-512.png" media="(prefers-color-scheme: dark)"><img src="${A}icon-512.png" width="80" height="80" alt=""></picture>` +
      `<h2 class="headline">${lines(u.closingTitle)}</h2><p class="lede">${esc(u.closingBody)}</p><div class="actions">${store()}<a class="btn primary" href="${r(code, APP)}">${icon('spark')}<span>${esc(u.appCta)}</span></a></div></div></section>`;
    return head + `<body class="page-home">${header}<main id="content">${hero}${features}${prompt}${pillars}${craft}${docs}${closing}</main>${footer}</body></html>\n`;
  }

  const heroIcon = { privacy: 'shield', terms: 'scale', support: 'bubble', app: 'spark' }[page];
  const meta = page === APP
    ? `<p class="meta"><span>${esc(u.appMeta)}</span></p>`
    : page === 'support'
    ? `<p class="meta"><span class="live" aria-hidden="true"></span>${esc(u.reply)}</p>`
    : `<p class="meta"><span>${esc(u.updated)} <time datetime="${UPDATED}">${UPDATED}</time></span><span>${esc(u.effective)} <time datetime="${UPDATED}">${UPDATED}</time></span><span>${esc(u.provider)} ${DEVELOPER}</span></p>`;
  const top = `<div class="doc-hero"><div class="aurora soft" aria-hidden="true"><span></span><span></span><span></span></div><div class="wrap"><p class="crumb"><span class="crumb-icon">${icon(heroIcon)}</span><a href="${r(code, '')}">${esc(B)}</a><span aria-hidden="true">/</span><span>${esc(u[page])}</span></p>` +
    `<h1 class="display small">${esc(u[page])}</h1><p class="lede">${esc(intro)}</p>${meta}</div></div>`;

  let main;
  if (page === APP) {
    const tabs = APP_TABS.map((t, i) => `<button type="button" role="tab" id="tab-${t}" data-tab="${t}" aria-controls="app-panel" aria-selected="${i === 0}"${i ? ' tabindex="-1"' : ''}>${esc(u.appTabs[t])}</button>`).join('');
    main = `<main id="content" class="wrap app-main"><div id="app-root" data-base="${A}app/"><div class="app-tabs" role="tablist" aria-label="${esc(u.app)}">${tabs}</div>` +
      `<section class="app-panel" id="app-panel" role="tabpanel" aria-labelledby="tab-tarot"><noscript><div class="tool-card"><p>${esc(u.appNoScript)}</p></div></noscript></section></div>` +
      `<p class="app-note">${esc(u.appNote)}</p></main>`;
    return head + `<body class="page-app">${header}${top}${main}${footer}</body></html>\n`;
  }
  if (page === 'support') {
    const [contact, ...rest] = l.support, policies = rest.pop();
    const card = `<section class="contact-card" id="contact" aria-labelledby="contact-title"><div class="contact-who"><span class="monogram" aria-hidden="true">YW</span><div><strong>${DEVELOPER}</strong><span>${esc(B)}</span></div></div><div class="contact-copy"><h2 id="contact-title">${esc(contact.title)}</h2>${contact.paragraphs.map(p => `<p>${esc(p)}</p>`).join('')}</div>` +
      `<div class="contact-actions"><a class="btn primary" href="mailto:${EMAIL}?subject=${encodeURIComponent(B)}">${icon('mail')}<span>${esc(u.emailUs)}</span></a><button class="btn ghost" type="button" data-copy="${EMAIL}" data-done="${esc(u.copied)}" aria-label="${esc(u.copy)}">${icon('copy')}<span>${EMAIL}</span></button></div></section>`;
    const faq = `<section class="faq" id="faq" aria-labelledby="faq-title"><h2 id="faq-title">${esc(u.faq)}</h2><div class="faq-list">` +
      rest.map((s, i) => `<details class="qa" id="q${i + 1}"${i === 0 ? ' open' : ''}><summary><span>${esc(s.title)}</span><span class="plus" aria-hidden="true"></span></summary><div class="prose">${body(s)}</div></details>`).join('') + '</div></section>';
    const related = `<section class="related" aria-labelledby="related-title"><h2 id="related-title">${esc(policies.title)}</h2>` +
      docCards([[r(code, 'privacy'), 'shield', u.privacy, u.privacyIntro], [r(code, 'terms'), 'scale', u.terms, u.termsIntro], [EULA, 'doc', u.appleEula, policies.paragraphs[0], true]]) + '</section>';
    main = `<main id="content" class="wrap support-main">${card}${faq}${related}</main>`;
  } else {
    const list = l[page];
    main = `<main id="content" class="wrap doc"><aside class="toc" aria-label="${esc(u.contents)}"><p class="toc-title">${esc(u.contents)}</p><nav>${tocLinks(list)}</nav></aside>` +
      `<details class="toc-mobile"><summary><span class="toc-title">${esc(u.contents)}</span><span class="toc-current" data-current></span>${icon('chevron', 'i chev')}</summary><nav>${tocLinks(list)}</nav></details>` +
      `<article class="doc-body">${docSections(list)}</article></main>`;
  }
  return head + `<body class="page-${page}">${header}${top}${main}<a class="to-top" href="#content" aria-label="${esc(u.backToTop)}">${icon('up')}</a>${footer}</body></html>\n`;
}

// ---------- Write ----------
rmSync(OUT, { recursive: true, force: true });
mkdirSync(join(OUT, 'assets'), { recursive: true });
for (const f of ['style.css', 'site.js']) writeFileSync(join(OUT, 'assets', f), readFileSync(join('src', f), 'utf8'));
for (const f of ['icon-32.png', 'icon-128.png', 'icon-180.png', 'icon-512.png', 'icon-dark-512.png']) writeFileSync(join(OUT, 'assets', f), readFileSync(join('src/img', f)));
// Online tools: scripts, styles, content and tarot artwork.
for (const sub of ['', 'data', 'cards', 'coins', 'vendor']) {
  const from = join('src/app', sub), to = join(OUT, 'assets/app', sub);
  mkdirSync(to, { recursive: true });
  for (const f of readdirSync(from, { withFileTypes: true })) if (f.isFile()) writeFileSync(join(to, f.name), readFileSync(join(from, f.name)));
}
for (const c of codes) {
  mkdirSync(join(OUT, 'assets', 'shots', c), { recursive: true });
  for (const n of SHOTS) {
    const src = join('src/img/shots', c, n + '.webp');
    if (!existsSync(src)) throw new Error('missing screenshot ' + src);
    writeFileSync(join(OUT, 'assets', 'shots', c, n + '.webp'), readFileSync(src));
  }
}
writeFileSync(join(OUT, '.nojekyll'), '');
let count = 0;
for (const l of locales) for (const page of ['', ...pages, APP]) {
  const folder = join(OUT, path(l.code, page));
  mkdirSync(folder, { recursive: true });
  writeFileSync(join(folder, 'index.html'), render(l, page)); count++;
}
// /zh-Hans/<page>/ aliases redirect to the root routes, so every language has /<lang>/<page>/.
const redirect = to => `<!doctype html><html lang="zh-Hans"><head><meta charset="utf-8"><meta http-equiv="refresh" content="0; url=${to}"><link rel="canonical" href="${to}"><meta name="robots" content="noindex"><title>${esc(en.ui.brand)}</title></head><body><a href="${to}">${to}</a></body></html>\n`;
for (const page of ['', ...pages, APP]) {
  const folder = join(OUT, ROOT, page);
  mkdirSync(folder, { recursive: true });
  writeFileSync(join(folder, 'index.html'), redirect(`${ORIGIN}/${path(ROOT, page)}`));
}
writeFileSync(join(OUT, '404.html'), redirect(`${ORIGIN}/`));
writeFileSync(join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${ORIGIN}/sitemap.xml\n`);
writeFileSync(join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  locales.flatMap(l => ['', ...pages, APP].map(p => `  <url><loc>${ORIGIN}/${path(l.code, p)}</loc><lastmod>${UPDATED}</lastmod></url>`)).join('\n') + '\n</urlset>\n');
console.log(JSON.stringify({ pages: count, languages: codes }));
