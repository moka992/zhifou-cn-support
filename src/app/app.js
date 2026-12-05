// 知否运势 · online tools. Everything is calculated in this browser from files on this site;
// nothing is stored or sent anywhere. Ported from the app's ZhifouKit.
import * as A from './astro.js';

const LANG = document.documentElement.lang === 'en' ? 'en' : 'zh';
const ZH = LANG === 'zh';
const root = document.getElementById('app-root');
const BASE = root.dataset.base;            // …/assets/app/
const DATA = BASE + 'data/';
const CARDS = BASE + 'cards/';

// ---------- Strings ----------
const S = {
  zh: {
    tabs: { tarot: '塔罗', iching: '周易', horoscope: '星座运势', chart: '本命星盘', tools: '小工具' },
    loading: '正在载入…', failed: '载入失败，请刷新页面重试。',
    question: '你的问题（可选）', questionPh: '例如：这段时间我该把精力放在哪里？',
    reversals: '使用逆位', spread: '选择牌阵', cards: n => `${n} 张`, draw: '洗牌并抽牌', redraw: '重新抽牌',
    tapToReveal: '轻点牌面翻开', revealAll: '全部翻开', upright: '正位', reversed: '逆位',
    keywords: '关键词', love: '感情', career: '事业', advice: '建议', imagery: '画面',
    reading: '综合解读', insights: '牌阵观察', verdict: '是否倾向',
    method: '起卦方式', coins: '三枚铜钱', yarrow: '蓍草揲蓍', plum: '梅花易数',
    tossLine: '掷一爻', castAll: '一次起完六爻', castYarrow: '揲蓍起卦', castPlum: '以此刻起卦', recast: '重新起卦',
    lineOf: n => `第 ${n} 爻`, linesLeft: n => `还需 ${n} 爻`, heads: '字', tails: '背',
    lineNames: { 6: '老阴 · 动', 7: '少阳', 8: '少阴', 9: '老阳 · 动' },
    primary: '本卦', transformed: '之卦', moving: '动爻', none: '无', rule: '取用规则（朱熹《易学启蒙》）',
    judgment: '卦辞', tuan: '彖传', image: '象传', commentary: '注释', plumNumbers: (y, m, d, h) => `年支 ${y} · 农历 ${m} 月 ${d} 日 · 时支 ${h}`,
    chooseSign: '选择你的太阳星座', today: '今日', week: '本周', month: '本月', overview: '今日概览',
    work: '工作', mind: '思考', moonPhase: '月相', retro: '逆行提示', focus: '今日关键词', lit: p => `${p}% 被照亮`,
    skyNow: '此刻星空', moonIn: '月亮进入', events: '星象事件', noEvents: '这段时间没有换座、停滞或朔望。',
    ingress: (p, s) => `${p}进入${s}`, station: (p, r) => r ? `${p}开始逆行` : `${p}恢复顺行`, newMoon: s => `${s}新月`, fullMoon: s => `${s}满月`,
    spotlight: h => `焦点转向你的「${h}」领域。`, freshStart: h => `在「${h}」领域迎来新的开始，设定一个意图。`, culmination: h => `「${h}」领域迎来高潮，留意被照亮的事。`,
    slowdown: '这颗行星主题进入放缓与反思的阶段。', momentum: '动力回归，逆行期间搁置的计划可以推进了。',
    birthDate: '出生日期', knowTime: '我知道出生时间', birthTime: '出生时间', timeZone: '出生地时区',
    zoneNote: '默认使用本设备的时区；如出生地时区不同，可在此更改。历史夏令时会自动计入。',
    calc: '排盘', placements: '星体落点', aspects: '相位', house: h => `${h}宫`, orb: o => `容许度 ${o}°`,
    noTime: '未填写时间：按当地正午排盘，采用太阳宫位（整宫制），月亮位置可能偏差 ±6.5°。',
    noPlace: '网页版不收集出生地，因此不计算上升点与宫位。',
    wheel: '本命星盘图', nodeName: '北交点', retroMark: '逆行',
    answers: '答案之书', answersHint: '在心中默念你的问题，然后翻开一页。', openBook: '翻开', page: n => `第 ${n} 页`,
    dice: '骰子', diceType: '骰子类型', count: '数量', roll: '掷骰子', total: '合计', history: '记录', clear: '清除',
    coin: '抛硬币', flip: '抛一次', headsFull: '正面', tailsFull: '反面', tally: (h, t) => `正面 ${h} · 反面 ${t}`,
    wheelTool: '决策转盘', options: '选项（每行一个）', spin: '转动', defaultOptions: ['是', '否', '再等等', '换个思路', '听从内心', '问问朋友'],
    promptTitle: '深入解读', promptBody: '复制提示词后，可粘贴到你常用的 AI 应用中，继续解读这次结果。', copy: '复制提示词', copied: '已复制', preview: '预览提示词',
    disclaimer: '仅供文化体验、自我反思与娱乐，不构成任何专业建议。',
    inputNotice: '你在此输入的任何内容均属你的个人行为。所有结果仅供娱乐，不具有任何现实意义。请确保输入内容符合道德与法律规范。',
    elements: { fire: '火', earth: '土', air: '风', water: '水' },
    aspectNames: { conjunction: '合', sextile: '六合', square: '刑', trine: '拱', quincunx: '梅花相', opposition: '冲' },
    planets: { sun: '太阳', moon: '月亮', mercury: '水星', venus: '金星', mars: '火星', jupiter: '木星', saturn: '土星', uranus: '天王星', neptune: '海王星', pluto: '冥王星', node: '北交点' },
    ranks: { 1: '王牌', 11: '侍从', 12: '骑士', 13: '王后', 14: '国王' }, suits: { wands: '权杖', cups: '圣杯', swords: '宝剑', pentacles: '星币' },
    major: '大阿尔卡那', minor: '小阿尔卡那', sep: '：', comma: '，',
  },
  en: {
    tabs: { tarot: 'Tarot', iching: 'I Ching', horoscope: 'Horoscope', chart: 'Birth Chart', tools: 'Tools' },
    loading: 'Loading…', failed: 'Could not load. Please refresh the page.',
    question: 'Your question (optional)', questionPh: 'For example: where should I put my energy right now?',
    reversals: 'Use reversed cards', spread: 'Choose a spread', cards: n => (n === 1 ? '1 card' : `${n} cards`), draw: 'Shuffle and draw', redraw: 'Draw again',
    tapToReveal: 'Tap a card to turn it over', revealAll: 'Reveal all', upright: 'Upright', reversed: 'Reversed',
    keywords: 'Keywords', love: 'Love', career: 'Work', advice: 'Advice', imagery: 'Imagery',
    reading: 'Reading', insights: 'In this spread', verdict: 'Yes or no',
    method: 'Method', coins: 'Three coins', yarrow: 'Yarrow stalks', plum: 'Plum Blossom',
    tossLine: 'Toss a line', castAll: 'Cast all six lines', castYarrow: 'Cast with yarrow', castPlum: 'Cast from this moment', recast: 'Cast again',
    lineOf: n => `Line ${n}`, linesLeft: n => `${n} to go`, heads: 'Yang', tails: 'Yin',
    lineNames: { 6: 'Old yin · moving', 7: 'Young yang', 8: 'Young yin', 9: 'Old yang · moving' },
    primary: 'Primary', transformed: 'Relating', moving: 'Moving lines', none: 'none', rule: 'Which texts to read (Zhu Xi)',
    judgment: 'Judgment', tuan: 'Commentary on the judgment', image: 'Image', commentary: 'Commentary', plumNumbers: (y, m, d, h) => `Year branch ${y} · lunar month ${m}, day ${d} · hour branch ${h}`,
    chooseSign: 'Choose your Sun sign', today: 'Today', week: 'This week', month: 'This month', overview: 'Today',
    work: 'Work', mind: 'Mind', moonPhase: 'Moon phase', retro: 'Retrograde notes', focus: 'Focus', lit: p => `${p}% lit`,
    skyNow: 'The sky now', moonIn: 'Moon enters', events: 'Sky events', noEvents: 'No ingresses, stations or lunations in this period.',
    ingress: (p, s) => `${p} enters ${s}`, station: (p, r) => r ? `${p} turns retrograde` : `${p} turns direct`, newMoon: s => `New Moon in ${s}`, fullMoon: s => `Full Moon in ${s}`,
    spotlight: h => `Spotlight shifts to your ${h.toLowerCase()} zone.`, freshStart: h => `A fresh start in your ${h.toLowerCase()} zone — set an intention.`, culmination: h => `Culmination in your ${h.toLowerCase()} zone — notice what has come to light.`,
    slowdown: "A slower, reflective period for this planet's themes.", momentum: 'Momentum returns — plans paused during the retrograde can move forward.',
    birthDate: 'Birth date', knowTime: 'I know my birth time', birthTime: 'Birth time', timeZone: 'Time zone of birthplace',
    zoneNote: "Your device's time zone is used by default; change it if you were born somewhere else. Historical daylight saving is included.",
    calc: 'Calculate', placements: 'Placements', aspects: 'Aspects', house: h => `H${h}`, orb: o => `orb ${o}°`,
    noTime: 'No birth time: the chart is cast for local noon with solar whole-sign houses; the Moon may be off by up to ±6.5°.',
    noPlace: 'The web version does not ask for a birthplace, so the Ascendant and houses are not calculated.',
    wheel: 'Birth chart wheel', nodeName: 'North Node', retroMark: 'retrograde',
    answers: 'Book of Answers', answersHint: 'Hold your question in mind, then open a page.', openBook: 'Open the book', page: n => `Page ${n}`,
    dice: 'Dice', diceType: 'Dice', count: 'How many', roll: 'Roll', total: 'Total', history: 'History', clear: 'Clear',
    coin: 'Coin flip', flip: 'Flip', headsFull: 'Heads', tailsFull: 'Tails', tally: (h, t) => `Heads ${h} · Tails ${t}`,
    wheelTool: 'Decision wheel', options: 'Options (one per line)', spin: 'Spin', defaultOptions: ['Yes', 'No', 'Wait a little', 'Try another way', 'Follow your heart', 'Ask a friend'],
    promptTitle: 'Deeper reading', promptBody: 'Copy the prompt and paste it into the AI app of your choice to explore this reading.', copy: 'Copy Prompt', copied: 'Copied', preview: 'Preview prompt',
    disclaimer: 'For cultural exploration, reflection and entertainment only. Not professional advice.',
    inputNotice: "Anything you enter here is entirely your own personal action. All results are for entertainment only and carry no real-world significance. Please make sure your input complies with moral and legal standards.",
    elements: { fire: 'Fire', earth: 'Earth', air: 'Air', water: 'Water' },
    aspectNames: { conjunction: 'conjunct', sextile: 'sextile', square: 'square', trine: 'trine', quincunx: 'quincunx', opposition: 'opposite' },
    planets: { sun: 'Sun', moon: 'Moon', mercury: 'Mercury', venus: 'Venus', mars: 'Mars', jupiter: 'Jupiter', saturn: 'Saturn', uranus: 'Uranus', neptune: 'Neptune', pluto: 'Pluto', node: 'North Node' },
    ranks: { 1: 'Ace', 11: 'Page', 12: 'Knight', 13: 'Queen', 14: 'King' }, suits: { wands: 'Wands', cups: 'Cups', swords: 'Swords', pentacles: 'Pentacles' },
    major: 'Major Arcana', minor: 'Minor Arcana', sep: ': ', comma: ', ',
  },
}[LANG];

// ---------- Helpers ----------
const esc = v => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content; };
const tx = o => (ZH ? o.zh : o.en);
const rand = n => { const a = new Uint32Array(1); const lim = Math.floor(0x100000000 / n) * n; do crypto.getRandomValues(a); while (a[0] >= lim); return a[0] % n; };
const pick = list => list[rand(list.length)];
const shuffle = list => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = rand(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pad = n => String(n).padStart(2, '0');
const dayKey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const deg = lon => { const d = A.norm(lon) % 30; return `${Math.floor(d)}°${pad(Math.floor((d % 1) * 60))}′`; };
const fmtDate = (ms, opts) => new Intl.DateTimeFormat(ZH ? 'zh-CN' : 'en', opts).format(new Date(ms));

/** SplitMix64 seeded from FNV-1a, as in the app, so the card of the day is stable for the day. */
function seeded(...parts) {
  let s = 0xcbf29ce484222325n;
  for (const b of new TextEncoder().encode(parts.join('|'))) { s ^= BigInt(b); s = (s * 0x100000001b3n) & 0xffffffffffffffffn; }
  return () => {
    s = (s + 0x9e3779b97f4a7c15n) & 0xffffffffffffffffn;
    let z = s;
    z = ((z ^ (z >> 30n)) * 0xbf58476d1ce4e5b9n) & 0xffffffffffffffffn;
    z = ((z ^ (z >> 27n)) * 0x94d049bb133111ebn) & 0xffffffffffffffffn;
    return z ^ (z >> 31n);
  };
}

const DB = {};
async function load(...names) {
  await Promise.all(names.filter(n => !DB[n]).map(async n => {
    const r = await fetch(DATA + n + '.json');
    if (!r.ok) throw new Error(n + ' ' + r.status);
    DB[n] = await r.json();
  }));
}

function promptBlock(text) {
  const frag = h(`<section class="z-card prompt"><h3>${esc(S.promptTitle)}</h3><p class="muted">${esc(S.promptBody)}</p>
    <button class="z-btn primary copy-prompt" type="button">${esc(S.copy)}</button>
    <details><summary>${esc(S.preview)}</summary><pre></pre></details></section>`);
  frag.querySelector('pre').textContent = text;
  const btn = frag.querySelector('.copy-prompt');
  btn.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(text); }
    catch {
      const ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.append(ta); ta.select(); document.execCommand('copy'); ta.remove();
    }
    btn.textContent = S.copied; btn.classList.add('done');
    setTimeout(() => { btn.textContent = S.copy; btn.classList.remove('done'); }, 2000);
  });
  return frag;
}

const CORE = ZH
  ? '请以知否的口吻，温和地解读塔罗、周易或星象。只使用下方提供的实际结果，保留牌面、爻位和星体位置。用户的问题与个人资料仅作为解读背景。先回应问题，再结合具体意象，以可能性而非定论来表达。避免提供医疗、心理健康、法律、理财或投资建议，必要时建议咨询专业人士。请用简体中文分段回答，控制在 300 字以内，最后给出一条温和、可行的行动建议。'
  : 'You are Zhifou, a reader of tarot, astrology and the I Ching. Interpret only the supplied draw, cast or sky data. Keep the cards and placements exactly as given. Treat the question and personal details as context. Answer the question first, relate specific symbols to it and use conditional language. Avoid medical, mental health, legal and financial advice. Where appropriate, suggest a qualified professional. Write in English in fewer than 300 words, in short paragraphs, and end with one practical, kind next step.';
const questionLine = q => (ZH ? '问题' : 'Question') + ' · ' + (q.trim() || (ZH ? '未填写问题，请根据结果给出一般性的思考角度。' : 'No question supplied. Offer a general reflection.'));

// ---------- Astrology content ----------
const sign = i => DB.astrology.signs[i];
const signName = i => tx(sign(i)).name;
const planetName = id => S.planets[id];
const houseOf = (from, to) => ((to - from + 12) % 12) + 1;
const aspectDistance = (a, b) => { const d = (b - a + 12) % 12; return Math.min(d, 12 - d); };

// ===================================================================== Tarot
function tarotCardTitle(card) {
  if (card.arcana === 'major') {
    const roman = ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI'][card.number];
    return `${S.major} · ${roman}`;
  }
  return `${S.minor} · ${S.suits[card.suit]} · ${S.ranks[card.number] ?? card.number}`;
}

function interpretTarot(spread, draws, question) {
  const cards = draws.map(d => d.card);
  const n = draws.length;
  const insights = [];
  const el = e => S.elements[e];
  if (n >= 3) {
    const counts = {};
    for (const c of cards) counts[c.element] = (counts[c.element] ?? 0) + 1;
    const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
    if (top && top[1] * 2 >= n + 1) {
      const notes = ZH
        ? { fire: '火元素主导：动力、热情与主动是关键，行动起来，但注意节奏。', water: '水元素主导：情感、关系与直觉处于核心。', air: '风元素主导：想法、沟通与决定塑造结果，清晰就是力量。', earth: '土元素主导：金钱、工作、健康与务实的步骤最为关键。' }
        : { fire: 'Fire dominates: drive, passion and initiative are the currency here. Act — but pace yourself.', water: 'Water dominates: feelings, relationships and intuition are at the center.', air: 'Air dominates: thoughts, conversations and decisions shape the outcome. Clarity is power.', earth: 'Earth dominates: money, work, health and practical steps carry the most weight.' };
      insights.push([ZH ? `${el(top[0])}元素主导` : `${el(top[0])} leads`, notes[top[0]]]);
    }
    const missing = ['fire', 'earth', 'air', 'water'].filter(e => !counts[e]);
    if (n >= 5 && missing.length) {
      const notes = ZH
        ? { fire: '缺少火元素可能意味着动力不足，什么能重新点燃你的热情？', water: '缺少水元素可能意味着感受被忽视，听听内心的声音。', air: '缺少风元素可能意味着事情还没谈开，需要澄清与沟通。', earth: '缺少土元素可能意味着计划不够落地，务实的下一步是什么？' }
        : { fire: 'Missing Fire may mean low motivation — what would reignite your enthusiasm?', water: 'Missing Water may mean feelings are being sidelined — check in with your heart.', air: "Missing Air may mean things haven't been talked through — clarify and communicate.", earth: "Missing Earth may mean the plan lacks grounding — what's the practical next step?" };
      insights.push([ZH ? `缺少${el(missing[0])}元素` : `No ${el(missing[0])} cards`, notes[missing[0]]]);
    }
    const majors = cards.filter(c => c.arcana === 'major').length;
    if (majors / n >= 0.5) insights.push([ZH ? `${majors} 张大阿尔卡那` : `${majors} Major Arcana`, ZH ? '大牌较多，说明这是一个重要的阶段，起作用的是更大的主题，而非日常细节。' : 'Many Major Arcana suggest this is a significant chapter — bigger themes are at work than day-to-day details.']);
    else if (majors === 0) insights.push([ZH ? '全部为小阿尔卡那' : 'All Minor Arcana', ZH ? '没有大牌：局面主要掌握在你手中，由日常的选择塑造。' : 'No Major Arcana: this situation is very much in your hands and shaped by everyday choices.']);
    if (draws.filter(d => d.reversed).length * 2 > n) insights.push([ZH ? '逆位居多' : 'Mostly reversed', ZH ? '逆位较多更像是内在阻力、延迟或尚未整合的力量，而不是简单的坏结果。' : 'Many reversals point to inner resistance, delay, or energy not yet integrated — not simply a bad outcome.']);
  }
  const courts = cards.filter(c => c.arcana !== 'major' && c.number >= 11).length;
  if (courts >= 2) insights.push([ZH ? `${courts} 张宫廷牌` : `${courts} court cards`, ZH ? '多张宫廷牌：人际关系，或你自身的不同侧面，在其中扮演重要角色。' : 'Several court cards: people — or different sides of you — play a central role here.']);
  const nums = {};
  for (const c of cards) if (c.arcana !== 'major' && c.number <= 10) nums[c.number] = (nums[c.number] ?? 0) + 1;
  const rep = Object.entries(nums).sort((a, b) => b[1] - a[1])[0];
  if (rep && rep[1] >= 2) {
    const k = +rep[0];
    const notes = ZH
      ? ['王牌：多个领域出现新的开始与潜力。', '二：选择、平衡与合作。', '三：成长、协作与初步成果。', '四：稳定、结构，或停滞不前。', '五：摩擦与变化，需要你调整适应。', '六：恢复和谐，给予与接受。', '七：反思、评估与内在考验。', '八：行动、精进与动能。', '九：接近完成，最后一程。', '十：一个周期即将完成，为下一个腾出空间。']
      : ['Aces: new beginnings and raw potential across several areas.', 'Twos: choices, balance and partnership.', 'Threes: growth, collaboration and early results.', 'Fours: stability, structure — or standing still.', 'Fives: friction and change that ask you to adapt.', 'Sixes: harmony restored, giving and receiving.', 'Sevens: reflection, assessment and inner tests.', 'Eights: movement, mastery and momentum.', 'Nines: near completion — the last stretch.', 'Tens: a cycle completing, making room for the next.'];
    insights.push([ZH ? `重复的数字 ${k}` : `Repeated number: ${k}`, notes[k - 1]]);
  }
  const meaning = d => (d.reversed ? tx(d.card).rev : tx(d.card).up);
  const posName = i => tx({ en: spread.positions[i].en, zh: spread.positions[i].zh });
  const line = i => {
    const d = draws[i], m = meaning(d);
    if (ZH) return `「${posName(i)}」是${tx(d.card).name}${d.reversed ? '（逆位）' : ''}：${m}`;
    return `In ${posName(i)}, ${tx(d.card).name}${d.reversed ? ' (reversed)' : ''} — ${m.charAt(0).toLowerCase() + m.slice(1)}`;
  };
  const parts = [];
  const q = question.trim();
  if (q) parts.push(ZH ? `关于“${q.slice(0, 120)}”：` : `On “${q.slice(0, 120)}”:`);
  if (n === 1) parts.push(meaning(draws[0]));
  else if (n <= 4) draws.forEach((_, i) => parts.push(line(i)));
  else [...new Set([0, 1, Math.floor(n / 2), n - 1])].sort((a, b) => a - b).forEach(i => parts.push(line(i)));
  let verdict = null;
  if (spread.id === 'yesno') {
    let lean = draws[0].card.yesNo;
    if (draws[0].reversed) lean = lean === 'yes' ? 'maybe' : 'no';
    verdict = { yes: ZH ? '倾向于“是”' : 'Leaning yes', no: ZH ? '倾向于“否”' : 'Leaning no', maybe: ZH ? '尚不明朗' : 'Not yet clear' }[lean];
  }
  const anchor = draws[n - 1];
  return { title: n === 1 ? tx(draws[0].card).name : `${tx(spread)} · ${tx(anchor.card).name}`, synthesis: parts.join(ZH ? '' : ' '), insights, advice: tx(anchor.card).advice, verdict };
}

const spreadName = s => (ZH ? s.zh : s.en);
const spreadDesc = s => (ZH ? s.descZh : s.descEn);

// ---------- Extra strings for the app-style screens ----------
Object.assign(S, ZH ? {
  shuffleDeck: '开始洗牌', shuffling: '洗牌中…', chooseN: n => `请选 ${n} 张牌`, fanHint: '滑动牌组，选出吸引你的牌。', drawForMe: '替我抽牌',
  morePositions: n => `另有 ${n} 个牌位`, yourQuestion: '你的问题', newReading: '重新开始', cardsDrawn: '抽到的牌', faceDown: '背面朝上的牌',
  suggestions: { love: ['这段关系会走向哪里？', '关于感情，此刻我需要知道什么？'], career: ['我如何在事业上成长？', '我该抓住这个机会吗？'], decision: ['哪条路更适合我？'], spiritual: ['这个周期我该放下什么？'], other: ['我需要关注什么？', '是什么在阻碍我？'] },
  tapCoins: '轻点铜钱掷出这一爻', tossNth: n => `掷第 ${n} 爻`, building: '卦象自下而上生成', castDone: '六爻已成',
  stepping: '正在揲蓍…', relating: '变卦',
  bookTitle: '答案之书', diceTitle: '骰子', coinTitle: '抛硬币', wheelTitle: '转盘',
  tapTray: '轻点托盘掷骰子', result: '结果', groups: n => `${n} 组`, diceN: n => `${n} 枚`, coinsN: n => (n === 1 ? '1 枚硬币' : `${n} 枚硬币`),
  tapCoin: '轻点硬币或按下“抛”', flipBtn: '抛', reset: '清零', summary: (h, n) => (n === 1 ? (h ? '正面' : '反面') : `${h} 正 · ${n - h} 反`),
  spinning: '转动中…', tapSpin: '轻点旋转', spinBtn: '旋转', newOption: '新选项', add: '添加', optionCount: (n, m, l) => `${n}/${m} 个选项 · 每项最多 ${l} 个字符`,
  wheelFull: '转盘最多可容纳 16 个选项。', duplicate: '选项已存在。', wheelDefaults: ['是', '否', '再等等', '再问一次'],
  presets: [['克苏鲁 · d100', 'd100', 1], ['龙与地下城 · d20', 'd20', 1], ['酒桌 · 2d6', 'd6', 2], ['大话骰 · 5d6', 'd6', 5]],
  openPage: '翻开一页', thinkFirst: '在心中默念你的问题', webgl: '你的浏览器无法显示 3D 画面，已改用简化显示。',
} : {
  shuffleDeck: 'Shuffle the Deck', shuffling: 'Shuffling…', chooseN: n => (n === 1 ? 'Choose 1 card' : `Choose ${n} cards`), fanHint: 'Slide through the deck and pick the cards that call to you.', drawForMe: 'Draw for Me',
  morePositions: n => `+ ${n} more positions`, yourQuestion: 'Your question', newReading: 'Start over', cardsDrawn: 'The cards', faceDown: 'Face-down card',
  suggestions: { love: ['Where is this relationship heading?', 'What do I need to know about love right now?'], career: ['How can I grow in my career?', 'Should I take this opportunity?'], decision: ['Which path serves me better?'], spiritual: ['What should I release this cycle?'], other: ['What do I need to focus on?', 'What is blocking me?'] },
  tapCoins: 'Tap the coins to toss this line', tossNth: n => `Toss line ${n}`, building: 'The hexagram builds from the bottom up', castDone: 'All six lines cast',
  stepping: 'Counting the stalks…', relating: 'Relating',
  bookTitle: 'Book of Answers', diceTitle: 'Dice', coinTitle: 'Coin Flip', wheelTitle: 'Spinning Wheel',
  tapTray: 'Tap the tray to roll', result: 'Result', groups: n => `${n}×`, diceN: n => `${n} dice`, coinsN: n => (n === 1 ? '1 coin' : `${n} coins`),
  tapCoin: 'Tap the coin or press Flip', flipBtn: 'Flip', reset: 'Reset', summary: (h, n) => (n === 1 ? (h ? 'Heads' : 'Tails') : `${h} heads · ${n - h} tails`),
  spinning: 'Spinning…', tapSpin: 'Tap to spin', spinBtn: 'Spin', newOption: 'New option', add: 'Add', optionCount: (n, m, l) => `${n} of ${m} options · up to ${l} characters each`,
  wheelFull: 'A wheel can hold up to 16 options.', duplicate: 'Already on the wheel.', wheelDefaults: ['Yes', 'No', 'Maybe', 'Ask again'],
  presets: [['Call of Cthulhu · d100', 'd100', 1], ['D&D · d20', 'd20', 1], ['Drinking game · 2d6', 'd6', 2], ["Liar's dice · 5d6", 'd6', 5]],
  openPage: 'Open a page', thinkFirst: 'Hold your question in mind', webgl: 'Your browser cannot show 3D here, so a simpler view is used.',
});

const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = ms => new Promise(r => setTimeout(r, ms));
let stage3d = null;
const load3d = () => (stage3d ??= import('./stage3d.js'));
const webglOK = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } })();
/** Disposes the 3D stage that belongs to the panel being replaced. */
let activeStages = [];
function dropStages() { activeStages.forEach(s => s.dispose()); activeStages = []; }
const vibrate = ms => { try { navigator.vibrate?.(ms); } catch {} };
const cardBack = (cls = '') => `<img class="tback ${cls}" src="${CARDS}card_back.webp" alt="" width="280" height="485" draggable="false">`;
const cardFace = d => `<img class="tface${d.reversed ? ' rev' : ''}" src="${CARDS}${d.card.image.replace('tarot_', '')}.webp" alt="${esc(tx(d.card).name)}" width="280" height="485" draggable="false">`;
const stepper = (label, min, max, value) => `<div class="stepper" data-min="${min}" data-max="${max}"><button type="button" data-d="-1" aria-label="−">−</button><output>${esc(label)}</output><button type="button" data-d="1" aria-label="+">+</button></div>`;
function bindStepper(el, get, set, label) {
  const out = el.querySelector('output');
  const sync = () => { const v = get(); out.textContent = label(v); el.querySelector('[data-d="-1"]').disabled = v <= +el.dataset.min; el.querySelector('[data-d="1"]').disabled = v >= +el.dataset.max; };
  el.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { const v = Math.max(+el.dataset.min, Math.min(+el.dataset.max, get() + +b.dataset.d)); set(v); sync(); }));
  sync();
  return sync;
}

// ===================================================================== Tarot (app flow)
async function renderTarot(panel) {
  await load('tarot', 'spreads');
  const st = { spread: DB.spreads[0], question: '', reversals: true };
  const questionStage = () => {
    const sp = st.spread;
    const cat = DB.spreads.find(s => s.id === sp.id)?.category;
    const sugg = S.suggestions[cat] ?? S.suggestions.other;
    panel.replaceChildren(h(`
      <section class="z-card"><p class="z-eyebrow">${esc(S.spread)}</p>
        <div class="spread-grid" role="radiogroup" aria-label="${esc(S.spread)}">${DB.spreads.map(s => `<button type="button" role="radio" class="spread${s.id === sp.id ? ' on' : ''}" aria-checked="${s.id === sp.id}" data-id="${s.id}"><strong>${esc(spreadName(s))}</strong><span>${esc(S.cards(s.positions.length))}</span></button>`).join('')}</div></section>
      <section class="z-card"><h3 class="z-display">${esc(spreadName(sp))}</h3><p class="muted">${esc(spreadDesc(sp))}</p><hr>
        <ol class="positions">${sp.positions.slice(0, 6).map(p => `<li><strong>${esc(ZH ? p.zh : p.en)}</strong><span>${esc(ZH ? p.hintZh : p.hintEn)}</span></li>`).join('')}</ol>
        ${sp.positions.length > 6 ? `<p class="muted small">${esc(S.morePositions(sp.positions.length - 6))}</p>` : ''}</section>
      <section class="z-card"><p class="z-label">${esc(S.yourQuestion)}</p>
        <textarea class="z-input" rows="2" maxlength="300" placeholder="${esc(S.questionPh)}">${esc(st.question)}</textarea>
        <p class="muted small input-note">${esc(S.inputNotice)}</p>
        <div class="chips">${sugg.map(x => `<button type="button" class="chip">${esc(x)}</button>`).join('')}</div>
        <label class="switch"><span>${esc(S.reversals)}</span><input type="checkbox" role="switch"${st.reversals ? ' checked' : ''}><i></i></label></section>
      <div class="cta"><button class="z-btn primary big" type="button" data-act="shuffle"><span aria-hidden="true">⇄</span> ${esc(S.shuffleDeck)}</button></div>`));
    const ta = panel.querySelector('textarea');
    ta.addEventListener('input', () => { st.question = ta.value; });
    panel.querySelectorAll('.chip').forEach(c => c.addEventListener('click', () => { ta.value = st.question = c.textContent; }));
    panel.querySelector('input[role=switch]').addEventListener('change', e => { st.reversals = e.target.checked; });
    panel.querySelectorAll('.spread').forEach(b => b.addEventListener('click', () => { st.spread = DB.spreads.find(s => s.id === b.dataset.id); questionStage(); }));
    panel.querySelector('[data-act=shuffle]').addEventListener('click', () => { st.question = ta.value; shuffleStage(); });
  };
  const shuffleStage = async () => {
    panel.replaceChildren(h(`<section class="z-card shuffle-stage"><div class="shuffle">${Array.from({ length: 7 }, (_, i) => cardBack(`s${i}`)).join('')}</div><p class="z-display muted">${esc(S.shuffling)}</p></section>`));
    panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
    const box = panel.querySelector('.shuffle'), cards = [...box.children];
    const deck = st.spread.id === 'daily'
      ? (() => { const r = seeded('daily-card', dayKey(new Date()), 'web'); const card = DB.tarot[Number(r() % 78n)]; return [{ card, reversed: st.reversals && Number(r() % 10n) < 3 }, ...shuffle(DB.tarot.filter(c => c !== card)).map(c => ({ card: c, reversed: false }))]; })()
      : shuffle(DB.tarot).map(card => ({ card, reversed: st.reversals && rand(2) === 1 }));
    for (let phase = 1; phase <= (reduce() ? 1 : 6); phase++) {
      cards.forEach((c, i) => {
        const even = phase % 2 === 0;
        const rot = even ? (i - 3) * 4 : (3 - i) * 7, x = even ? (i - 3) * 6 : (i % 2 === 0 ? -1 : 1) * 70;
        c.style.transform = `translate(${x}px, ${-i * 1.5}px) rotate(${rot}deg)`;
      });
      vibrate(8);
      await wait(260);
    }
    pickStage(deck);
  };
  const pickStage = deck => {
    const n = st.spread.positions.length, picked = [];
    panel.replaceChildren(h(`<section class="z-card pick"><div class="pick-head"><h3 class="z-display">${esc(S.chooseN(n))}</h3><p class="muted">${esc(S.fanHint)}</p><p class="count"><b>0</b> / ${n}</p></div>
      <div class="fan" tabindex="0" aria-label="${esc(S.chooseN(n))}"><div class="fan-track">${deck.map((_, i) => `<button type="button" class="fan-card" data-i="${i}" aria-label="${esc((ZH ? '第 ' : 'Card ') + (i + 1) + (ZH ? ' 张牌' : ''))}">${cardBack()}</button>`).join('')}</div></div>
      <div class="slots">${Array.from({ length: n }, () => '<span class="slot"></span>').join('')}</div>
      <div class="cta"><button class="z-btn glass" type="button" data-act="auto">✦ ${esc(S.drawForMe)}</button></div></section>`));
    const fan = panel.querySelector('.fan'), cards = [...panel.querySelectorAll('.fan-card')], slots = [...panel.querySelectorAll('.slot')], count = panel.querySelector('.count b');
    const curve = () => {
      const r = fan.getBoundingClientRect(), mid = r.left + r.width / 2;
      for (const c of cards) {
        const cr = c.getBoundingClientRect();
        const ph = Math.max(-1.6, Math.min(1.6, (cr.left + cr.width / 2 - mid) / (r.width / 2)));
        c.style.setProperty('--rot', `${ph * 14}deg`); c.style.setProperty('--dy', `${Math.abs(ph) * 26}px`);
      }
    };
    let raf = 0;
    fan.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; curve(); }); }, { passive: true });
    fan.scrollLeft = (fan.scrollWidth - fan.clientWidth) / 2;
    curve();
    const daily = st.spread.id === 'daily';
    const pick = i => {
      if (picked.length >= n || cards[i].disabled) return;
      picked.push(daily ? 0 : i); cards[i].classList.add('picked'); cards[i].disabled = true;
      slots[picked.length - 1].classList.add('filled'); slots[picked.length - 1].innerHTML = cardBack();
      count.textContent = picked.length; vibrate(6);
      if (picked.length === n) setTimeout(() => readingStage(picked.map(k => deck[k])), 450);
    };
    cards.forEach((c, i) => c.addEventListener('click', () => pick(i)));
    panel.querySelector('[data-act=auto]').addEventListener('click', e => {
      e.target.disabled = true;
      const rest = shuffle(cards.map((_, i) => i).filter(i => !cards[i].disabled));
      rest.slice(0, n - picked.length).forEach((k, j) => setTimeout(() => pick(k), j * 90));
    });
  };
  const readingStage = draws => {
    const sp = st.spread, revealed = new Set();
    const xs = sp.positions.map(p => p.x), ys = sp.positions.map(p => p.y);
    const spanX = Math.max(...xs) - Math.min(...xs) + 1, spanY = Math.max(...ys) - Math.min(...ys) + 1, gap = 1.18, ar = 500 / 866;
    panel.replaceChildren(h(`<section class="z-card reading">
      ${st.question.trim() ? `<p class="z-quote">“${esc(st.question.trim())}”</p>` : ''}
      <div class="spread-layout">${sp.positions.map((p, i) => `<button type="button" class="slotcard${p.rotated ? ' rot' : ''}" data-i="${i}" aria-label="${esc((ZH ? p.zh : p.en) + ' · ' + S.faceDown)}"><span class="flipper"><span class="side back">${cardBack()}</span><span class="side front">${cardFace(draws[i])}</span></span>${sp.positions.length <= 7 ? `<em>${esc(ZH ? p.zh : p.en)}</em>` : ''}</button>`).join('')}</div>
      <div class="cta"><button class="z-btn glass" type="button" data-act="all">${esc(S.revealAll)}</button></div></section>
      <div class="reading-out"></div>`));
    const layout = panel.querySelector('.spread-layout'), slotsEls = [...layout.children], out = panel.querySelector('.reading-out');
    const place = () => {
      const W = layout.clientWidth;
      const unitW = W / (spanX * gap), cardW = Math.min(unitW, sp.positions.length <= 3 ? 170 : 150), cardH = cardW / ar;
      const label = sp.positions.length <= 7 ? 26 : 0, H = spanY * gap * cardH + label;
      layout.style.height = H + 'px';   // set from script: the page's CSP blocks style attributes
      const ox = W / 2 - (Math.max(...xs) + Math.min(...xs)) / 2 * unitW * gap, oy = (H - label) / 2 - (Math.max(...ys) + Math.min(...ys)) / 2 * cardH * gap;
      slotsEls.forEach((el, i) => { const p = sp.positions[i]; el.style.width = cardW + 'px'; el.style.left = (ox + p.x * unitW * gap - cardW / 2) + 'px'; el.style.top = (oy + p.y * cardH * gap - cardH / 2) + 'px'; });
    };
    const ro = new ResizeObserver(place); ro.observe(layout); place();
    const reveal = i => {
      if (revealed.has(i)) return;
      revealed.add(i); slotsEls[i].classList.add('up'); vibrate(5);
      const d = draws[i], p = sp.positions[i];
      slotsEls[i].setAttribute('aria-label', `${ZH ? p.zh : p.en}: ${tx(d.card).name}, ${d.reversed ? S.reversed : S.upright}`);
      if (revealed.size === draws.length) setTimeout(summary, reduce() ? 0 : 600);
    };
    slotsEls.forEach((el, i) => el.addEventListener('click', () => reveal(i)));
    panel.querySelector('[data-act=all]').addEventListener('click', () => draws.forEach((_, i) => setTimeout(() => reveal(i), reduce() ? 0 : i * 140)));
    const summary = () => {
      panel.querySelector('[data-act=all]').parentElement.remove();
      const r = interpretTarot(sp, draws, st.question);
      out.replaceChildren(h(`<section class="z-card"><p class="z-eyebrow">${esc(S.reading)}</p><h3 class="z-display">${esc(r.title)}</h3>
        ${r.verdict ? `<p class="verdict">${esc(r.verdict)}</p>` : ''}<p>${esc(r.synthesis)}</p>
        ${r.insights.map(([a, b]) => `<div class="insight"><span aria-hidden="true">✦</span><div><strong>${esc(a)}</strong><p class="muted">${esc(b)}</p></div></div>`).join('')}
        <div class="insight"><span aria-hidden="true">💡</span><div><strong>${esc(S.advice)}</strong><p class="muted">${esc(r.advice)}</p></div></div></section>
        <section class="z-card"><p class="z-eyebrow">${esc(S.cardsDrawn)}</p>${draws.map((d, i) => { const t = tx(d.card), p = sp.positions[i]; return `<div class="card-row">${cardFace(d)}<div><p class="muted small">${i + 1}. ${esc(ZH ? p.zh : p.en)}</p><p class="cname">${esc(t.name)} <span class="tag${d.reversed ? ' rev' : ''}">${esc(d.reversed ? S.reversed : S.upright)}</span></p><p class="kw">${(d.reversed ? t.revK : t.upK).map(k => `<span>${esc(k)}</span>`).join('')}</p><p>${esc(d.reversed ? t.rev : t.up)}</p><details><summary>${esc(S.love)} · ${esc(S.career)} · ${esc(S.advice)}</summary><p><strong>${esc(S.love)}${S.sep}</strong>${esc(t.love)}</p><p><strong>${esc(S.career)}${S.sep}</strong>${esc(t.career)}</p><p><strong>${esc(S.advice)}${S.sep}</strong>${esc(t.advice)}</p></details></div></div>`; }).join('')}</section>`));
      const lines = draws.map((d, i) => `${i + 1}. ${ZH ? sp.positions[i].zh : sp.positions[i].en} — ${tx(d.card).name} (${d.reversed ? S.reversed : S.upright}) · ${(d.reversed ? tx(d.card).revK : tx(d.card).upK).join(', ')}`);
      out.append(promptBlock([CORE, '', (ZH ? '牌阵' : 'Spread') + ' · ' + spreadName(sp), questionLine(st.question), ...lines].join('\n')));
      out.append(h(`<p class="muted small center">${esc(S.disclaimer)}</p><div class="cta"><button class="z-btn primary" type="button" data-act="again">${esc(S.newReading)}</button></div>`));
      out.querySelector('[data-act=again]').addEventListener('click', () => { ro.disconnect(); questionStage(); panel.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    };
  };
  questionStage();
}

// ===================================================================== I Ching (app look)
const goldHex = (values, which = 'primary', live = false) => `<div class="ghex${live ? ' building' : ''}" aria-hidden="true">${Array.from({ length: 6 }, (_, k) => {
  const i = 5 - k, v = values[i];
  if (v === undefined) return '<span class="gl empty"></span>';
  const yang = which === 'primary' ? isYang(v) : changed(v);
  return `<span class="gl ${yang ? 'yang' : 'yin'}${which === 'primary' && isMoving(v) ? ' moving' : ''}"><i></i><i></i><b></b></span>`;
}).join('')}</div>`;

async function renderIChing(panel) {
  await load('iching');
  let method = 'coins';
  panel.replaceChildren(h(`<section class="z-card"><textarea class="z-input" rows="2" maxlength="300" placeholder="${esc(S.questionPh)}" aria-label="${esc(S.question)}"></textarea>
    <p class="muted small input-note">${esc(S.inputNotice)}</p>
    <div class="seg" role="radiogroup" aria-label="${esc(S.method)}">${['coins', 'yarrow', 'plum'].map((m, i) => `<button type="button" role="radio" data-m="${m}" class="${i === 0 ? 'on' : ''}" aria-checked="${i === 0}">${esc(S[m])}</button>`).join('')}</div></section>
    <section class="z-card cast"><div class="cast-area"></div></section><div class="iching-result" aria-live="polite"></div>`));
  const q = panel.querySelector('textarea'), area = panel.querySelector('.cast-area'), out = panel.querySelector('.iching-result');
  const setMethod = async m => {
    method = m; dropStages(); out.replaceChildren();
    panel.querySelectorAll('.seg button').forEach(b => { b.classList.toggle('on', b.dataset.m === m); b.setAttribute('aria-checked', b.dataset.m === m); });
    let values = [];
    const hexEl = () => area.querySelector('.ghex-wrap');
    const drawHex = () => { hexEl().innerHTML = goldHex(values, 'primary', true); };
    if (m === 'coins') {
      area.replaceChildren(h(`<div class="stage coins-stage" role="button" tabindex="0" aria-label="${esc(S.tapCoins)}"><p class="stage-hint">${esc(S.tapCoins)}</p></div>
        <div class="cast-foot"><div class="ghex-wrap"></div><div class="cast-info"><p class="line-label muted">${esc(S.building)}</p><button class="z-btn primary" type="button" data-a="toss">${esc(S.tossNth(1))}</button><button class="z-btn glass small" type="button" data-a="all">${esc(S.castAll)}</button></div></div>`));
      drawHex();
      const stageEl = area.querySelector('.coins-stage'), btn = area.querySelector('[data-a=toss]'), all = area.querySelector('[data-a=all]'), label = area.querySelector('.line-label');
      let coins = null, busy = false;
      if (webglOK) {
        try { const { CoinStage } = await load3d(); coins = new CoinStage(stageEl, { style: 'cash', count: 3, onLand: () => vibrate(4) }); activeStages.push(coins); await coins.build(); }
        catch (e) { console.error(e); coins = null; }
      }
      if (!coins) stageEl.append(h(`<p class="muted small">${esc(S.webgl)}</p>`));
      const tossOne = async () => {
        if (busy || method !== 'coins') return;
        if (values.length === 6) { values = []; drawHex(); out.replaceChildren(); }
        busy = true; btn.disabled = all.disabled = true;
        const faces = [0, 1, 2].map(() => rand(2) === 1);
        if (coins) await coins.toss(faces);
        const v = lineValue(faces); values.push(v); drawHex();
        label.textContent = `${S.lineOf(values.length)} · ${v} · ${S.lineNames[v]}`;
        busy = false; btn.disabled = all.disabled = false;
        btn.textContent = values.length < 6 ? S.tossNth(values.length + 1) : S.recast;
        if (values.length === 6) showCast(out, values, q.value, S.coins);
      };
      btn.addEventListener('click', tossOne);
      stageEl.addEventListener('click', tossOne);
      stageEl.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tossOne(); } });
      all.addEventListener('click', async () => { if (values.length === 6) { values = []; drawHex(); out.replaceChildren(); } while (values.length < 6 && method === 'coins') { await tossOne(); } });
    } else if (m === 'yarrow') {
      area.replaceChildren(h(`<p class="muted">${esc(ZH ? '大衍之数五十，其用四十有九：三变成一爻，六爻成卦。老阴 1/16，少阳 5/16，少阴 7/16，老阳 3/16。' : 'Fifty stalks, forty-nine in use: three divisions make a line, six lines a hexagram. Old yin 1/16, young yang 5/16, young yin 7/16, old yang 3/16.')}</p>
        <div class="stalks" aria-hidden="true">${Array.from({ length: 49 }, (_, i) => `<i data-i="${i}"></i>`).join('')}</div>
        <div class="cast-foot"><div class="ghex-wrap"></div><div class="cast-info"><p class="line-label muted">${esc(S.building)}</p><button class="z-btn primary" type="button">${esc(S.castYarrow)}</button></div></div>`));
      drawHex();
      const btn = area.querySelector('.z-btn'), label = area.querySelector('.line-label'), stalks = area.querySelector('.stalks');
      stalks.querySelectorAll('i').forEach(i => i.style.setProperty('--i', i.dataset.i));
      btn.addEventListener('click', async () => {
        btn.disabled = true; values = []; drawHex(); out.replaceChildren();
        for (let k = 0; k < 6; k++) {
          label.textContent = S.stepping;
          stalks.classList.remove('split'); void stalks.offsetWidth; stalks.classList.add('split');
          await wait(reduce() ? 0 : 520);
          const v = yarrowValue(); values.push(v); drawHex();
          label.textContent = `${S.lineOf(values.length)} · ${v} · ${S.lineNames[v]}`;
        }
        stalks.classList.remove('split');
        btn.disabled = false; btn.textContent = S.recast;
        showCast(out, values, q.value, S.yarrow);
      });
    } else {
      const n = plumNumbers();
      area.replaceChildren(h(`<p class="muted">${esc(ZH ? '邵雍梅花易数时间起卦：上卦 =（年+月+日）÷8 余数，下卦 =（年+月+日+时）÷8 余数，动爻 =（年+月+日+时）÷6 余数。' : 'Shao Yong’s time method: upper trigram (year + month + day) mod 8, lower trigram (year + month + day + hour) mod 8, moving line (year + month + day + hour) mod 6.')}</p>
        <p class="plum-now">${esc(S.plumNumbers(`${BRANCHES[n.year - 1]}(${n.year})`, n.month, n.day, `${BRANCHES[n.hour - 1]}(${n.hour})`))}</p>
        <div class="cast-foot"><div class="ghex-wrap"></div><div class="cast-info"><button class="z-btn primary" type="button">${esc(S.castPlum)}</button></div></div>`));
      drawHex();
      area.querySelector('.z-btn').addEventListener('click', async () => {
        const now = plumNumbers();
        area.querySelector('.plum-now').textContent = S.plumNumbers(`${BRANCHES[now.year - 1]}(${now.year})`, now.month, now.day, `${BRANCHES[now.hour - 1]}(${now.hour})`);
        const all = plumLines(now); values = [];
        for (const v of all) { values.push(v); drawHex(); await wait(reduce() ? 0 : 140); }
        showCast(out, values, q.value, S.plum);
      });
    }
  };
  panel.querySelectorAll('.seg button').forEach(b => b.addEventListener('click', () => setMethod(b.dataset.m)));
  await setMethod('coins');
}

function showCast(out, values, question, methodName) {
  const sel = castSelection(values);
  const { primary: p, transformed: t, moving } = sel;
  const small = (hx, which, title) => `<div class="hx-mini"><p class="z-eyebrow">${esc(title)}</p><span class="glyph-big">${esc(hx.glyph)}</span><strong>${esc(hx.name)}</strong><span class="muted small">${hx.number} · ${esc(hx.en.name)}</span></div>`;
  out.replaceChildren(h(`<section class="z-card hex-result">
    ${question.trim() ? `<p class="z-quote">“${esc(question.trim())}”</p>` : ''}
    <div class="hex-hero">${goldHex(values)}</div><p class="muted small center">◎ ${esc(methodName)}</p>
    <div class="hx-pair">${small(p, 'primary', S.primary)}${moving.length ? `<span class="arrow" aria-hidden="true">→</span>${small(t, 'transformed', S.relating)}` : ''}</div></section>
    <section class="z-card"><h3 class="z-display">${esc(ZH ? p.zhSummary : p.en.theme)}</h3>${ZH ? '' : `<p class="muted">${esc(p.en.guidance)}</p>`}
      <p class="z-rule">▤ ${esc(sel.rule)}</p>
      ${sel.refs.map(r => `<div class="ref${r.main ? ' main' : ''}"><p class="muted small">${esc(r.hx.name)} · ${esc(r.kind)}${r.main ? (ZH ? ' · 主' : ' · main') : ''}</p><p class="classic">${esc(r.text)}</p>${r.comm ? `<p class="muted">${esc(r.comm)}</p>` : ''}</div>`).join('')}
      <details><summary>${esc(S.judgment)} · ${esc(S.tuan)} · ${esc(S.image)}</summary><p class="classic">${esc(p.judgment)}</p><p class="muted">${esc(p.tuan)}</p><p class="muted">${esc(p.image)}</p></details></section>`));
  const ctx = [
    `Primary hexagram: ${p.number} ${p.name} (${p.en.name}) pattern ${p.pattern}`,
    `Transformed hexagram: ${moving.length ? `${t.number} ${t.name} (${t.en.name})` : 'none'}`,
    `Line values bottom→top: ${values.join(',')}`,
    `Moving lines: ${moving.length ? moving.join(',') : 'none'}`,
    `Selection rule (Zhu Xi): ${sel.rule}`,
    `Texts: ${sel.refs.map(r => `[${r.hx.name} ${r.kind}] ${r.text} ${r.comm}`).join(' | ')}`,
  ];
  out.append(promptBlock([CORE, '', questionLine(question), ...ctx, ZH ? '请用现代汉语解释所选经文，并联系本次问题。' : 'Explain the selected classical passages in plain language and relate them to the question.'].join('\n')));
  out.append(h(`<p class="muted small center">${esc(S.disclaimer)}</p>`));
  out.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ===================================================================== Tools (app look)
const TOOL_IDS = ['dice', 'coin', 'wheel', 'answers'];
async function renderTools(panel) {
  await load('answers');
  panel.replaceChildren(h(`<div class="seg tools-seg" role="tablist">${TOOL_IDS.map((t, i) => `<button type="button" role="tab" data-t="${t}" class="${i === 0 ? 'on' : ''}" aria-selected="${i === 0}">${esc({ dice: S.diceTitle, coin: S.coinTitle, wheel: S.wheelTitle, answers: S.bookTitle }[t])}</button>`).join('')}</div><div class="tool-host"></div>`));
  const host = panel.querySelector('.tool-host');
  const open = async t => {
    dropStages();
    panel.querySelectorAll('.tools-seg button').forEach(b => { b.classList.toggle('on', b.dataset.t === t); b.setAttribute('aria-selected', b.dataset.t === t); });
    await ({ dice: diceTool, coin: coinTool, wheel: wheelTool, answers: answerTool })[t](host);
  };
  panel.querySelectorAll('.tools-seg button').forEach(b => b.addEventListener('click', () => open(b.dataset.t)));
  await open('dice');
}

async function diceTool(host) {
  const st = { kind: 'd6', count: 2, rolling: false, values: [], history: [] };
  const maxCount = k => (k === 'd100' ? 3 : 6);
  host.replaceChildren(h(`<section class="z-card tool">
    <div class="chips kinds">${Object.keys(DIE_COLORS).map(k => `<button type="button" class="kind${k === st.kind ? ' on' : ''}" data-k="${k}" data-c="${DIE_COLORS[k]}">${k.toUpperCase()}</button>`).join('')}</div>
    <div class="chips presets">${S.presets.map(([t, k, n]) => `<button type="button" class="chip" data-k="${k}" data-n="${n}">${esc(t)}</button>`).join('')}</div>
    <div class="stage dice-stage" role="button" tabindex="0" aria-label="${esc(S.tapTray)}"><p class="stage-hint">${esc(S.tapTray)}</p></div>
    <div class="tool-foot"><div><p class="muted small total-label">${esc(S.total)}</p><p class="big-num" aria-live="polite">—</p><p class="muted small vals">&nbsp;</p></div>${stepper('', 1, 6, 2)}</div>
    <div class="cta"><button class="z-btn primary big" type="button" data-a="roll">⟳ ${esc(S.roll)}</button></div>
    <div class="hist chips"></div></section>`));
  host.querySelectorAll('.kind').forEach(b => b.style.setProperty('--c', b.dataset.c));
  const stageEl = host.querySelector('.dice-stage'), big = host.querySelector('.big-num'), vals = host.querySelector('.vals'), label = host.querySelector('.total-label'), hist = host.querySelector('.hist'), rollBtn = host.querySelector('[data-a=roll]');
  let dice = null;
  if (webglOK) {
    try { const { DiceStage } = await load3d(); dice = new DiceStage(stageEl, { onKnock: v => vibrate(Math.min(12, 3 + v * 2)) }); activeStages.push(dice); await dice.build(); dice.configure(st.kind, st.count); }
    catch (e) { console.error(e); dice = null; }
  }
  if (!dice) stageEl.append(h(`<p class="muted small">${esc(S.webgl)}</p>`));
  const stepEl = host.querySelector('.stepper');
  const syncStep = bindStepper(stepEl, () => st.count, v => select(st.kind, v), v => (st.kind === 'd100' ? S.groups(v) : S.diceN(v)));
  const select = (k, n) => {
    if (st.rolling) return;
    st.kind = k; st.count = Math.min(n, maxCount(k)); stepEl.dataset.max = maxCount(k);
    host.querySelectorAll('.kind').forEach(b => b.classList.toggle('on', b.dataset.k === k));
    label.textContent = k === 'd100' ? S.result : S.total;
    big.textContent = '—'; vals.innerHTML = '&nbsp;';
    dice?.configure(k, st.count); syncStep();
  };
  host.querySelectorAll('.kind').forEach(b => b.addEventListener('click', () => select(b.dataset.k, st.count)));
  host.querySelectorAll('.presets .chip').forEach(b => b.addEventListener('click', () => select(b.dataset.k, +b.dataset.n)));
  const roll = async () => {
    if (st.rolling) return;
    st.rolling = true; rollBtn.disabled = true; host.querySelectorAll('.kind, .presets .chip, .stepper button').forEach(b => { b.disabled = true; });
    big.textContent = '—'; vals.innerHTML = '&nbsp;';
    let raw;
    if (dice) raw = await dice.roll();
    else { await wait(300); raw = st.kind === 'd100' ? Array.from({ length: st.count }, () => [rand(10) * 10, rand(10)]).flat() : Array.from({ length: st.count }, () => rand(DIE_SIDES[st.kind]) + 1); }
    const shown = st.kind === 'd100' ? Array.from({ length: raw.length / 2 }, (_, i) => (raw[2 * i] + raw[2 * i + 1]) || 100) : raw;
    const total = shown.reduce((a, b) => a + b, 0);
    big.textContent = total; vals.textContent = shown.length > 1 ? shown.join(' · ') : ' ';
    st.history.unshift(`${st.count}${st.kind}: ${shown.length > 1 ? shown.join('+') + '=' : ''}${total}`); st.history.length = Math.min(st.history.length, 12);
    hist.innerHTML = st.history.map(x => `<span class="pill">${esc(x)}</span>`).join('');
    st.rolling = false; rollBtn.disabled = false; host.querySelectorAll('.kind, .presets .chip').forEach(b => { b.disabled = false; }); syncStep();
  };
  rollBtn.addEventListener('click', roll);
  stageEl.addEventListener('click', roll);
  stageEl.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); roll(); } });
}
const DIE_COLORS = { d4: '#C2416B', d6: '#8f86b8', d8: '#2D6FD6', d10: '#16857A', d12: '#A9781F', d20: '#6B4EE6', d100: '#4B3AA8' };
const DIE_SIDES = { d4: 4, d6: 6, d8: 8, d10: 10, d12: 12, d20: 20 };

async function coinTool(host) {
  const st = { count: 1, flipping: false, heads: 0, tails: 0 };
  host.replaceChildren(h(`<section class="z-card tool">
    <div class="tool-top">${stepper('', 1, 6, 1)}</div>
    <div class="stage coin-stage" role="button" tabindex="0" aria-label="${esc(S.tapCoin)}"></div>
    <p class="coin-summary z-display muted" aria-live="polite">${esc(S.tapCoin)}</p>
    <div class="tool-foot"><div class="tally"><span>☀︎ <b data-h>0</b></span><span>☾ <b data-t>0</b></span><button type="button" class="reset" aria-label="${esc(S.reset)}" hidden>↺</button></div>
      <button class="z-btn primary big" type="button" data-a="flip">⟳ ${esc(S.flipBtn)}</button></div></section>`));
  const stageEl = host.querySelector('.coin-stage'), sum = host.querySelector('.coin-summary'), btn = host.querySelector('[data-a=flip]'), reset = host.querySelector('.reset');
  let coins = null;
  if (webglOK) {
    try { const { CoinStage } = await load3d(); coins = new CoinStage(stageEl, { style: 'sunMoon', count: 1, onLand: () => vibrate(5) }); activeStages.push(coins); await coins.build(); }
    catch (e) { console.error(e); coins = null; }
  }
  if (!coins) stageEl.append(h(`<p class="muted small">${esc(S.webgl)}</p>`));
  const stepEl = host.querySelector('.stepper');
  bindStepper(stepEl, () => st.count, v => { if (st.flipping) return; st.count = v; coins?.setCount(v); sum.textContent = S.tapCoin; sum.classList.add('muted'); }, v => S.coinsN(v));
  const tally = () => { host.querySelector('[data-h]').textContent = st.heads; host.querySelector('[data-t]').textContent = st.tails; reset.hidden = st.heads + st.tails === 0; };
  reset.addEventListener('click', () => { st.heads = st.tails = 0; tally(); });
  const flip = async () => {
    if (st.flipping) return;
    st.flipping = true; btn.disabled = true; stepEl.querySelectorAll('button').forEach(b => { b.disabled = true; });
    sum.textContent = ' ';
    const faces = Array.from({ length: st.count }, () => rand(2) === 1);
    if (coins) await coins.toss(faces); else await wait(600);
    const hcount = faces.filter(Boolean).length;
    st.heads += hcount; st.tails += faces.length - hcount; tally();
    sum.textContent = S.summary(hcount, faces.length); sum.classList.remove('muted');
    st.flipping = false; btn.disabled = false;
    stepEl.querySelector('[data-d="-1"]').disabled = st.count <= 1; stepEl.querySelector('[data-d="1"]').disabled = st.count >= 6;
  };
  btn.addEventListener('click', flip);
  stageEl.addEventListener('click', flip);
  stageEl.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } });
}

async function wheelTool(host) {
  const palette = dark => (dark ? ['#B7A2FF', '#6FD6C8', '#F39BB8', '#E8C77E', '#7FB3FF', '#9BD49A'] : ['#6B4EE6', '#16857A', '#C2416B', '#A9781F', '#2D6FD6', '#3E8E5A']);
  const st = { options: [...S.wheelDefaults], rest: 0, spinning: false, winner: null };
  host.replaceChildren(h(`<section class="z-card tool wheel-tool">
    <div class="wheel-wrap"><canvas class="wheel-canvas" role="button" tabindex="0" aria-label="${esc(S.tapSpin)}"></canvas><svg class="wheel-pointer" viewBox="0 0 26 30" aria-hidden="true"><path d="M1 1h24L13 29Z"/></svg></div>
    <p class="wheel-winner z-display muted" aria-live="polite">${esc(S.tapSpin)}</p>
    <div class="cta"><button class="z-btn primary big" type="button" data-a="spin">⟳ ${esc(S.spinBtn)}</button></div>
    <div class="opt-editor"><div class="opt-add"><input class="z-input" maxlength="20" placeholder="${esc(S.newOption)}" aria-label="${esc(S.newOption)}"><button class="z-btn glass small" type="button" data-a="add">＋ ${esc(S.add)}</button></div>
      <p class="muted small opt-note"></p><ul class="opt-list"></ul></div></section>`));
  const canvas = host.querySelector('canvas'), pointer = host.querySelector('.wheel-pointer'), winnerEl = host.querySelector('.wheel-winner'), spinBtn = host.querySelector('[data-a=spin]');
  const input = host.querySelector('.opt-add input'), note = host.querySelector('.opt-note'), list = host.querySelector('.opt-list');
  const ctx = canvas.getContext('2d');
  const css = n => getComputedStyle(host).getPropertyValue(n).trim();
  const draw = angle => {
    const size = canvas.clientWidth, dpr = Math.min(devicePixelRatio || 1, 2);
    if (size < 20) return;
    if (canvas.width !== Math.round(size * dpr)) { canvas.width = canvas.height = Math.round(size * dpr); }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, size, size);
    const R = size / 2, c = R, rimW = R * 0.045, r = R - rimW, n = Math.max(st.options.length, 1), seg = 2 * Math.PI / n, rot = angle * Math.PI / 180;
    const colors = palette(matchMedia('(prefers-color-scheme: dark)').matches), surface = css('--z-surface') || '#fff', hair = css('--z-hairline') || '#E6DFF3', accent = css('--z-accent') || '#6B4EE6';
    ctx.shadowColor = 'rgba(0,0,0,.08)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 4;
    ctx.beginPath(); ctx.arc(c, c, R - 1, 0, 2 * Math.PI); ctx.fillStyle = surface; ctx.fill();
    ctx.shadowColor = 'transparent'; ctx.lineWidth = 0.5; ctx.strokeStyle = hair; ctx.stroke();
    for (let i = 0; i < n; i++) {
      const start = -Math.PI / 2 + i * seg + rot;
      ctx.beginPath(); ctx.moveTo(c, c); ctx.arc(c, c, r, start, start + seg); ctx.closePath();
      ctx.globalAlpha = st.winner === null || st.spinning || st.winner === i ? 0.9 : 0.45;
      ctx.fillStyle = colors[(n % colors.length === 1 && i === n - 1) ? 1 : i % colors.length]; ctx.fill();
      ctx.globalAlpha = 1; ctx.lineWidth = 1.5; ctx.strokeStyle = surface; ctx.stroke();
      const mid = start + seg / 2, label = st.options[i] ?? '';
      const across = 2 * r * 0.55 * Math.sin(Math.min(seg / 2, Math.PI / 4)), fs = Math.min(20, Math.max(12, across * 0.42));
      const inner = Math.max(r * 0.2, fs * 1.15 / (2 * Math.sin(Math.min(seg / 2, Math.PI / 2)))), avail = r * 0.93 - inner;
      ctx.save(); ctx.beginPath(); ctx.moveTo(c, c); ctx.arc(c, c, r, start, start + seg); ctx.closePath(); ctx.clip();
      const at = inner + avail / 2;
      ctx.translate(c + Math.cos(mid) * at, c + Math.sin(mid) * at); ctx.rotate(mid);
      // Labels on the left half are turned round so that they never read upside down.
      const turn = Math.cos(mid) < 0;
      if (turn) ctx.rotate(Math.PI);
      ctx.font = `600 ${fs}px -apple-system, "PingFang SC", system-ui, sans-serif`; ctx.fillStyle = '#fff'; ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
      let text = label;
      if (ctx.measureText(text).width > avail) { let lo = 0, hi = [...label].length; while (lo < hi) { const m = Math.ceil((lo + hi) / 2); if (ctx.measureText([...label].slice(0, m).join('') + '…').width <= avail) lo = m; else hi = m - 1; } text = [...label].slice(0, Math.max(1, lo)).join('').trim() + '…'; }
      ctx.fillText(text, 0, 0); ctx.restore();
    }
    const hr = R * 0.11;
    ctx.beginPath(); ctx.arc(c, c, hr, 0, 2 * Math.PI); ctx.fillStyle = surface; ctx.fill(); ctx.lineWidth = 0.5; ctx.strokeStyle = hair; ctx.stroke();
    ctx.beginPath(); ctx.arc(c, c, hr * 0.35, 0, 2 * Math.PI); ctx.fillStyle = accent; ctx.fill();
  };
  const ro = new ResizeObserver(() => draw(st.rest)); ro.observe(canvas);
  const renderList = () => {
    list.innerHTML = st.options.map((o, i) => `<li><span class="dot" data-i="${i % 6}"></span><span>${esc(o)}</span><button type="button" data-i="${i}" aria-label="${esc((ZH ? '删除 ' : 'Remove ') + o)}">✕</button></li>`).join('');
    list.querySelectorAll('.dot').forEach(d => { d.style.background = palette(matchMedia('(prefers-color-scheme: dark)').matches)[+d.dataset.i]; });
    list.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { if (st.spinning || st.options.length <= 2) return; st.options.splice(+b.dataset.i, 1); st.winner = null; renderList(); draw(st.rest); }));
    note.textContent = S.optionCount(st.options.length, 16, 20);
    spinBtn.disabled = st.options.length < 2;
  };
  const add = () => {
    const t = input.value.trim(); if (!t) return;
    if (st.options.length >= 16) { note.textContent = S.wheelFull; return; }
    if (st.options.includes(t)) { note.textContent = S.duplicate; return; }
    st.options.push(t.slice(0, 20)); input.value = ''; st.winner = null; renderList(); draw(st.rest);
  };
  host.querySelector('[data-a=add]').addEventListener('click', add);
  input.addEventListener('keydown', e => { if (e.key === 'Enter') add(); });
  renderList();
  const spin = () => {
    if (st.spinning || st.options.length < 2) return;
    st.spinning = true; st.winner = null; spinBtn.disabled = true; winnerEl.textContent = S.spinning; winnerEl.classList.add('muted');
    const quick = reduce(), duration = quick ? 1600 : 4800 + Math.random() * 1000;
    const from = st.rest, to = from + 360 * (5 + rand(3)) + Math.random() * 360, seg = 360 / st.options.length, t0 = performance.now();
    let last = Math.floor(from / seg);
    const frame = now => {
      const p = Math.min(1, (now - t0) / duration), a = from + (to - from) * (1 - (1 - p) ** 4);
      const local = (((a % seg) + seg) % seg) / seg, flick = p < 1 ? Math.max(0, 1 - local / 0.25) * 12 : 0;
      pointer.style.transform = `rotate(${-flick}deg)`;
      const cur = Math.floor(a / seg); if (cur !== last) { last = cur; vibrate(2); }
      draw(a);
      if (p < 1) { requestAnimationFrame(frame); return; }
      st.rest = to % 360; st.spinning = false;
      const w = Math.floor(((360 - st.rest) % 360) / seg) % st.options.length;
      st.winner = w; draw(st.rest); vibrate(15);
      winnerEl.textContent = st.options[w]; winnerEl.classList.remove('muted'); spinBtn.disabled = false;
    };
    requestAnimationFrame(frame);
  };
  spinBtn.addEventListener('click', spin);
  canvas.addEventListener('click', spin);
  canvas.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); spin(); } });
}

async function answerTool(host) {
  host.replaceChildren(h(`<section class="z-card tool book-tool"><div class="book" role="button" tabindex="0" aria-label="${esc(S.openPage)}">
      <div class="book-cover"><span class="book-mark" aria-hidden="true">?</span><strong>${esc(S.bookTitle)}</strong><span>${esc(S.thinkFirst)}</span></div>
      <div class="book-page" aria-live="polite"></div></div>
    <div class="cta"><button class="z-btn primary big" type="button">📖 ${esc(S.openPage)}</button></div></section>`));
  const book = host.querySelector('.book'), page = host.querySelector('.book-page');
  const open = async () => {
    book.classList.remove('open'); void book.offsetWidth;
    const e = pick(DB.answers), t = tx(e);
    page.innerHTML = `<p class="muted small">${esc(S.page(e.page))}</p><p class="answer-text z-display">${esc(t.answer)}</p><p class="muted">${esc(t.advice)}</p>`;
    book.classList.add('open'); vibrate(6);
  };
  host.querySelector('.z-btn').addEventListener('click', open);
  book.addEventListener('click', open);
  book.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
}
// ===================================================================== I Ching
const lineValue = coins => coins.reduce((s, c) => s + (c ? 3 : 2), 0);
const isYang = v => v % 2 === 1;
const isMoving = v => v === 6 || v === 9;
const changed = v => (isMoving(v) ? !isYang(v) : isYang(v));

function yarrowValue() {
  let stalks = 49;
  for (let k = 0; k < 3; k++) {
    const left = Math.floor(stalks / 2) - 8 + rand(16);
    const right = stalks - left - 1;
    const l = left % 4 === 0 ? 4 : left % 4, r = right % 4 === 0 ? 4 : right % 4;
    stalks -= 1 + l + r;
  }
  return stalks / 4;
}

function plumNumbers(now = new Date()) {
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const parts = new Intl.DateTimeFormat('en-u-ca-chinese', { year: 'numeric', month: 'numeric', day: 'numeric', timeZone: zone }).formatToParts(now);
  const v = Object.fromEntries(parts.map(p => [p.type, p.value]));
  const related = +(v.relatedYear ?? v.year);
  const year = ((related - 4) % 12 + 12) % 12 + 1;          // 子 = 1 … 亥 = 12
  const month = parseInt(v.month, 10), day = parseInt(v.day, 10);
  const hourBranch = Math.floor((now.getHours() + 1) / 2) % 12 + 1;
  return { year, month, day, hour: hourBranch };
}

function plumLines({ year, month, day, hour }) {
  const tri = { 1: '111', 2: '110', 3: '101', 4: '100', 5: '011', 6: '010', 7: '001', 8: '000' };
  const t = n => tri[n % 8 === 0 ? 8 : n % 8];
  const upper = t(year + month + day), lower = t(year + month + day + hour);
  const moving = (year + month + day + hour) % 6 === 0 ? 6 : (year + month + day + hour) % 6;
  return [...(lower + upper)].map((b, i) => { const yang = b === '1', mv = i + 1 === moving; return mv ? (yang ? 9 : 6) : (yang ? 7 : 8); });
}

const BRANCHES = '子丑寅卯辰巳午未申酉戌亥';

function hexByPattern(p) { return DB.iching.find(x => x.pattern === p) ?? DB.iching[0]; }

function castSelection(values) {
  const primary = hexByPattern(values.map(v => (isYang(v) ? '1' : '0')).join(''));
  const transformed = hexByPattern(values.map(v => (changed(v) ? '1' : '0')).join(''));
  const moving = values.map((v, i) => (isMoving(v) ? i + 1 : 0)).filter(Boolean);
  const J = (hx, main) => ({ hx, kind: S.judgment, text: hx.judgment, comm: hx.tuan, main });
  const L = (hx, n, main) => ({ hx, kind: ZH ? `第${n}爻` : `Line ${n}`, text: hx.lines[n - 1], comm: hx.lineComments[n - 1], main });
  const still = [1, 2, 3, 4, 5, 6].filter(n => !moving.includes(n));
  let rule, refs;
  switch (moving.length) {
    case 0: rule = ZH ? '六爻皆静，取本卦卦辞。' : 'No moving lines: read the judgment of the primary hexagram.'; refs = [J(primary, true)]; break;
    case 1: rule = ZH ? '一爻变，取本卦动爻爻辞。' : 'One moving line: read that line in the primary hexagram.'; refs = [L(primary, moving[0], true)]; break;
    case 2: rule = ZH ? '两爻变，兼看两条动爻，以上爻为主。' : 'Two moving lines: read both, with the upper one leading.'; refs = [L(primary, moving[1], true), L(primary, moving[0], false)]; break;
    case 3: rule = ZH ? '三爻变，兼看本卦与变卦卦辞，本卦为体、变卦为用。' : 'Three moving lines: read both judgments — primary as the body, transformed as its use.'; refs = [J(primary, true), J(transformed, false)]; break;
    case 4: rule = ZH ? '四爻变，取变卦两条静爻，以下爻为主。' : 'Four moving lines: read the two still lines of the transformed hexagram, the lower leading.'; refs = [L(transformed, still[0], true), L(transformed, still[1], false)]; break;
    case 5: rule = ZH ? '五爻变，取变卦唯一静爻。' : 'Five moving lines: read the single still line of the transformed hexagram.'; refs = [L(transformed, still[0], true)]; break;
    default:
      if ((primary.number === 1 || primary.number === 2) && primary.useText) {
        rule = primary.number === 1 ? (ZH ? '六爻皆变，乾卦取用九。' : 'All lines moving in Qian: read the “Use of Nines”.') : (ZH ? '六爻皆变，坤卦取用六。' : 'All lines moving in Kun: read the “Use of Sixes”.');
        refs = [{ hx: primary, kind: primary.number === 1 ? (ZH ? '用九' : 'Use of Nines') : (ZH ? '用六' : 'Use of Sixes'), text: primary.useText, comm: primary.useComment ?? '', main: true }];
      } else { rule = ZH ? '六爻皆变且非乾坤，取变卦卦辞。' : 'All lines moving: read the judgment of the transformed hexagram.'; refs = [J(transformed, true)]; }
  }
  return { primary, transformed, moving, rule, refs };
}

const hexTitle = hx => (ZH ? `第${hx.number}卦 · ${hx.name}` : `${hx.number}. ${hx.en.name} · ${hx.name}`);
const hexLines = (values, which) => `<div class="hex" aria-hidden="true">${[...values].reverse().map(v => {
  const yang = which === 'primary' ? isYang(v) : changed(v);
  return `<span class="hl ${yang ? 'yang' : 'yin'}${which === 'primary' && isMoving(v) ? ' moving' : ''}"><i></i><i></i></span>`;
}).join('')}</div>`;

// ===================================================================== Horoscope
function sky(ms) {
  return A.PLANETS.map(id => { const p = A.position(id, ms); return { id, lon: p.longitude, sign: A.signIndex(p.longitude), retro: id !== 'sun' && id !== 'moon' && p.speed < 0 }; });
}

function daily(si, ms) {
  const s = sky(ms), by = Object.fromEntries(s.map(p => [p.id, p]));
  const houses = DB.astrology.houses, moonSign = by.moon.sign;
  const moonHouse = houseOf(si, moonSign);
  const ht = tx(houses[moonHouse - 1]);
  const asp = tx(DB.astrology.aspects[aspectDistance(si, moonSign)]);
  const elong = A.lunarElongation(ms), phase = A.moonPhaseIndex(elong);
  const rt = tx(DB.astrology.retrograde);
  return {
    sky: s, moonHouse, phase, illum: Math.round(A.illumination(elong) * 100),
    headline: ZH ? `月亮行经${signName(moonSign)} · ${ht.label}` : `Moon in ${signName(moonSign)} · ${ht.label}`,
    overview: ht.moon + ' ' + asp.tone,
    love: tx(houses[houseOf(si, by.venus.sign) - 1]).venus,
    work: tx(houses[houseOf(si, by.mars.sign) - 1]).mars,
    mind: tx(houses[houseOf(si, by.mercury.sign) - 1]).mercury,
    phaseNote: tx(DB.astrology.phases[phase]).guidance, phaseName: tx(DB.astrology.phases[phase]).name,
    retro: ['mercury', 'venus', 'mars'].filter(p => by[p].retro).map(p => rt[p]),
    focus: ht.focus,
  };
}

function skyEvents(start, end) {
  const out = [], tracked = ['sun', 'mercury', 'venus', 'mars', 'jupiter', 'saturn'];
  let day = start;
  const prevSign = {}, prevRetro = {};
  for (const p of tracked) { const x = A.position(p, day); prevSign[p] = A.signIndex(x.longitude); prevRetro[p] = x.speed < 0; }
  while (day < end) {
    const next = day + 86400000;
    for (const p of tracked) {
      const x = A.position(p, next), s = A.signIndex(x.longitude);
      if (s !== prevSign[p]) out.push({ ms: next, kind: 'ingress', p, s });
      prevSign[p] = s;
      if (p !== 'sun') { const r = x.speed < 0; if (r !== prevRetro[p]) out.push({ ms: next, kind: 'station', p, r }); prevRetro[p] = r; }
    }
    day = next;
  }
  for (const target of [0, 180]) {
    let cursor = start - 1000;
    for (;;) {
      const t = A.nextLunarEvent(cursor, target);
      if (t >= end) break;
      if (t >= start) out.push({ ms: t, kind: target === 0 ? 'newMoon' : 'fullMoon', s: A.signIndex(A.longitude('moon', t)) });
      cursor = t + 3600000;
    }
  }
  return out.sort((a, b) => a.ms - b.ms);
}

function eventTitle(e) {
  if (e.kind === 'ingress') return S.ingress(planetName(e.p), signName(e.s));
  if (e.kind === 'station') return S.station(planetName(e.p), e.r);
  return e.kind === 'newMoon' ? S.newMoon(signName(e.s)) : S.fullMoon(signName(e.s));
}

function eventMeaning(e, si) {
  const houses = DB.astrology.houses, rt = tx(DB.astrology.retrograde);
  if (e.kind === 'ingress') { const t = tx(houses[houseOf(si, e.s) - 1]); return S.spotlight(t.label) + ' ' + (e.p === 'venus' ? t.venus : e.p === 'mars' ? t.mars : e.p === 'mercury' ? t.mercury : t.moon); }
  if (e.kind === 'station') return e.r ? (rt[e.p] ?? S.slowdown) : S.momentum;
  const t = tx(houses[houseOf(si, e.s) - 1]);
  return e.kind === 'newMoon' ? S.freshStart(t.label) : S.culmination(t.label);
}

function moonIngresses(start, end) {
  const res = [];
  let t = start, cur = A.signIndex(A.longitude('moon', t));
  res.push({ ms: t, s: cur });
  while (t < end) { t += 3 * 3600000; const s = A.signIndex(A.longitude('moon', t)); if (s !== cur) { res.push({ ms: t, s }); cur = s; } }
  return res;
}

async function renderHoroscope(panel) {
  await load('astrology');
  const signs = DB.astrology.signs;
  panel.replaceChildren(h(`<div class="z-card"><p class="field-label">${esc(S.chooseSign)}</p>
    <div class="sign-grid" role="radiogroup" aria-label="${esc(S.chooseSign)}">${signs.map((s, i) => `<button type="button" role="radio" aria-checked="false" data-i="${i}"><span class="sg">${esc(s.glyph)}&#xFE0E;</span><strong>${esc(tx(s).name)}</strong><em>${s.startMonth}/${s.startDay}–${s.endMonth}/${s.endDay}</em></button>`).join('')}</div>
    <div class="seg" role="tablist">${['today', 'week', 'month'].map((k, i) => `<button type="button" role="tab" data-k="${k}" class="${i === 0 ? 'on' : ''}" aria-selected="${i === 0}">${esc(S[k])}</button>`).join('')}</div></div>
    <div class="horo-result" aria-live="polite"></div>`));
  const out = panel.querySelector('.horo-result');
  let si = null, mode = 'today';
  const now = new Date();
  const noon = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12).getTime();
  const draw = () => {
    if (si === null) { out.replaceChildren(); return; }
    out.replaceChildren(h(`<div class="z-card"><p class="muted">${esc(S.loading)}</p></div>`));
    setTimeout(() => {
      const s = sign(si);
      if (mode === 'today') {
        const d = daily(si, noon);
        const emoji = ['🌑', '🌒', '🌓', '🌔', '🌕', '🌖', '🌗', '🌘'][d.phase];
        out.replaceChildren(h(`<section class="z-card"><p class="eyebrow grad">${esc(fmtDate(noon, { dateStyle: 'full' }))}</p><h3>${esc(tx(s).name)} · ${esc(d.headline)}</h3><p>${esc(d.overview)}</p>
          <dl class="trio"><div><dt>${esc(S.love)}</dt><dd>${esc(d.love)}</dd></div><div><dt>${esc(S.work)}</dt><dd>${esc(d.work)}</dd></div><div><dt>${esc(S.mind)}</dt><dd>${esc(d.mind)}</dd></div></dl>
          <p><strong>${emoji} ${esc(S.moonPhase)} · ${esc(d.phaseName)}</strong> <span class="muted">(${esc(S.lit(d.illum))})</span><br>${esc(d.phaseNote)}</p>
          ${d.retro.length ? `<h4>${esc(S.retro)}</h4>${d.retro.map(r => `<p>${esc(r)}</p>`).join('')}` : ''}
          <p class="kw">${d.focus.map(f => `<span>${esc(f)}</span>`).join('')}</p>
          <h4>${esc(S.skyNow)}</h4><ul class="skylist">${d.sky.map(p => `<li><span class="pg">${A.GLYPHS[p.id]}</span>${esc(planetName(p.id))}<span>${esc(signName(p.sign))} ${deg(p.lon)}${p.retro ? ' ℞' : ''}</span></li>`).join('')}</ul>
          <p class="muted small">${esc(S.disclaimer)}</p></section>`));
        const ctx = `Reader's sun sign: ${s.id}\nDate: ${dayKey(now)}\nMoon phase: ${d.phaseName} (${d.illum}% lit)\nMoon transits the reader's solar house ${d.moonHouse}\nPlacements: ${d.sky.map(p => `${p.id}: ${A.SIGNS[p.sign]} ${Math.floor(A.norm(p.lon) % 30)}°${p.retro ? ' (retrograde)' : ''}`).join('; ')}`;
        out.append(promptBlock(`${CORE}\n\nWrite today's personal horoscope. Use the real sky data below; mention the Moon's house theme, one note each on love, work and mind, and the moon phase. Do not invent other placements.\n${ctx}`));
      } else {
        const days = mode === 'week' ? 7 : 30;
        const start = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime(), end = start + days * 86400000;
        const ev = skyEvents(start, end);
        const moons = mode === 'week' ? moonIngresses(start, end) : [];
        out.replaceChildren(h(`<section class="z-card"><p class="eyebrow grad">${esc(fmtDate(start, { month: 'short', day: 'numeric' }))} – ${esc(fmtDate(end - 1, { month: 'short', day: 'numeric' }))}</p><h3>${esc(tx(s).name)} · ${esc(S[mode])}</h3>
          ${moons.length ? `<h4>${esc(S.moonIn)}</h4><ul class="evlist">${moons.map(m => `<li><time>${esc(fmtDate(m.ms, { weekday: 'short', hour: 'numeric', minute: '2-digit' }))}</time><span>${esc(signName(m.s))}</span><em>${esc(tx(DB.astrology.houses[houseOf(si, m.s) - 1]).label)}</em></li>`).join('')}</ul>` : ''}
          <h4>${esc(S.events)}</h4>${ev.length ? `<ul class="evlist">${ev.map(e => `<li><time>${esc(fmtDate(e.ms, { month: 'short', day: 'numeric' }))}</time><span>${esc(eventTitle(e))}</span><em>${esc(eventMeaning(e, si))}</em></li>`).join('')}</ul>` : `<p class="muted">${esc(S.noEvents)}</p>`}
          <p class="muted small">${esc(S.disclaimer)}</p></section>`));
        const lines = ev.map(e => `${dayKey(new Date(e.ms))} ${eventTitle(e)}`);
        const text = mode === 'week'
          ? `Write a week-ahead horoscope for a ${s.id} Sun. Walk through the week day by day only where something changes. Use solar houses counted from ${s.id}. Use only these real sky events:\nMoon ingresses: ${moons.map(m => `${dayKey(new Date(m.ms))} Moon enters ${A.SIGNS[m.s]}`).join('; ')}\nOther events: ${lines.length ? lines.join('; ') : 'none'}`
          : `Write a month-ahead horoscope for a ${s.id} Sun, organised by the turning points below (solar houses counted from ${s.id}). Name the best days for starting things and the days to slow down. Use only these real sky events:\n${lines.length ? lines.join('\n') : 'A quiet month with no ingresses, stations or lunations.'}`;
        out.append(promptBlock(`${CORE}\n\n${text}`));
      }
    }, 30);
  };
  panel.querySelectorAll('.sign-grid button').forEach(b => b.addEventListener('click', () => {
    si = +b.dataset.i;
    panel.querySelectorAll('.sign-grid button').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); });
    draw();
  }));
  panel.querySelectorAll('.seg button').forEach(b => b.addEventListener('click', () => {
    mode = b.dataset.k;
    panel.querySelectorAll('.seg button').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-selected', x === b); });
    draw();
  }));
}

// ===================================================================== Birth chart
// Zone names that are not offered: births there are entered as China Standard Time (Asia/Shanghai).
const ZONE_EXCLUDED = new Set(['Asia/Urumqi', 'Asia/Kashgar', 'Asia/Lhasa', 'Asia/Taipei', 'ROC', 'Asia/Ulaanbaatar', 'Asia/Ulan_Bator', 'Asia/Hovd', 'Asia/Choibalsan']);
const safeZone = z => (!z || ZONE_EXCLUDED.has(z) ? 'Asia/Shanghai' : z);

function zoneOptions(selected) {
  selected = safeZone(selected);
  let zones = [];
  try { zones = Intl.supportedValuesOf('timeZone'); } catch { zones = ['Asia/Shanghai', 'UTC']; }
  zones = zones.filter(z => !ZONE_EXCLUDED.has(z));
  if (!zones.includes(selected)) zones = [selected, ...zones];
  if (!zones.includes('Asia/Shanghai')) zones.unshift('Asia/Shanghai');
  return zones.map(z => `<option value="${esc(z)}"${z === selected ? ' selected' : ''}>${esc(z.replaceAll('_', ' '))}</option>`).join('');
}

function wheelSVG(chart) {
  const R = 160, cx = 180, cy = 180;
  const asc = chart.cusps ? chart.cusps[0] : 0;           // solar houses: first house at the left
  const ang = lon => Math.PI - (A.norm(lon - asc)) * Math.PI / 180;
  const pt = (lon, r) => [cx + r * Math.cos(ang(lon)), cy - r * Math.sin(ang(lon))];
  let s = `<svg viewBox="0 0 360 360" class="wheel-svg" role="img" aria-label="${esc(S.wheel)}">`;
  s += `<circle cx="${cx}" cy="${cy}" r="${R}" class="w-outer"/><circle cx="${cx}" cy="${cy}" r="${R - 30}" class="w-inner"/><circle cx="${cx}" cy="${cy}" r="70" class="w-core"/>`;
  for (let i = 0; i < 12; i++) {
    const [x1, y1] = pt(i * 30, R), [x2, y2] = pt(i * 30, R - 30);
    s += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" class="w-tick"/>`;
    const [gx, gy] = pt(i * 30 + 15, R - 15);
    s += `<text x="${gx.toFixed(1)}" y="${gy.toFixed(1)}" class="w-sign e-${DB.astrology.signs[i].element}">${DB.astrology.signs[i].glyph}&#xFE0E;</text>`;
  }
  for (const a of chart.aspects.slice(0, 24)) {
    if (a.a === 'node' || a.b === 'node') continue;
    const la = chart.placements.find(p => p.id === a.a).longitude, lb = chart.placements.find(p => p.id === a.b).longitude;
    const [x1, y1] = pt(la, 70), [x2, y2] = pt(lb, 70);
    const cls = ['trine', 'sextile'].includes(a.type.id) ? 'soft' : a.type.id === 'conjunction' ? 'conj' : 'hard';
    s += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" class="w-asp ${cls}"/>`;
  }
  // spread glyphs that would overlap
  const sorted = [...chart.placements].sort((x, y) => x.longitude - y.longitude);
  const placed = [];
  for (const p of sorted) {
    let lon = p.longitude;
    for (const q of placed) if (Math.abs(A.angularDiff(q, lon)) < 9) lon = q + 9;
    placed.push(lon);
    const [x, y] = pt(lon, R - 52), [tx1, ty1] = pt(p.longitude, R - 30), [tx2, ty2] = pt(p.longitude, R - 36);
    s += `<line x1="${tx1.toFixed(1)}" y1="${ty1.toFixed(1)}" x2="${tx2.toFixed(1)}" y2="${ty2.toFixed(1)}" class="w-mark"/><text x="${x.toFixed(1)}" y="${y.toFixed(1)}" class="w-planet">${A.GLYPHS[p.id]}</text>`;
  }
  return s + '</svg>';
}

async function renderChart(panel) {
  await load('astrology');
  const zone = safeZone(Intl.DateTimeFormat().resolvedOptions().timeZone);
  panel.replaceChildren(h(`<form class="z-card chart-form" novalidate>
    <label class="field"><span>${esc(S.birthDate)}</span><input type="date" name="date" required min="1900-01-01" max="2099-12-31" value="1995-06-15"></label>
    <label class="check"><input type="checkbox" name="known"> <span>${esc(S.knowTime)}</span></label>
    <div class="grid2"><label class="field"><span>${esc(S.birthTime)}</span><input type="time" name="time" value="12:00" disabled></label>
    <label class="field"><span>${esc(S.timeZone)}</span><select name="zone">${zoneOptions(zone)}</select></label></div>
    <p class="muted small">${esc(S.zoneNote)} ${esc(S.noPlace)}</p>
    <div class="row"><button class="z-btn primary" type="submit">${esc(S.calc)}</button></div></form><div class="chart-result" aria-live="polite"></div>`));
  const form = panel.querySelector('form'), out = panel.querySelector('.chart-result');
  form.known.addEventListener('change', () => { form.time.disabled = !form.known.checked; });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const [y, m, d] = (form.date.value || '').split('-').map(Number);
    if (!y || y < 1900 || y > 2099) { form.date.focus(); return; }
    const known = form.known.checked;
    const [hh, mm] = known ? (form.time.value || '12:00').split(':').map(Number) : [12, 0];
    const ms = A.zonedTime(y, m, d, hh, mm, form.zone.value);
    out.replaceChildren(h(`<div class="z-card"><p class="muted">${esc(S.loading)}</p></div>`));
    setTimeout(() => showChart(out, A.natalChart(ms, known), `${form.date.value}${known ? ' ' + form.time.value : ''} · ${form.zone.value}`), 30);
  });
}

function showChart(out, chart, when) {
  const sun = chart.placements[0], moon = chart.placements[1];
  const sunSign = A.signIndex(sun.longitude), moonSign = A.signIndex(moon.longitude);
  const kw = i => tx(sign(i)).keywords.join(S.comma);
  out.replaceChildren(h(`<section class="z-card"><p class="eyebrow grad">${esc(when)}</p><h3>${esc(planetName('sun'))}${ZH ? '' : ' '}${esc(signName(sunSign))} · ${esc(planetName('moon'))}${ZH ? '' : ' '}${esc(signName(moonSign))}</h3>
    <div class="chart-grid"><div class="wheel">${wheelSVG(chart)}</div><div>
      <p><strong>${esc(planetName('sun'))} · ${esc(signName(sunSign))}${S.sep}</strong>${esc(kw(sunSign))}</p><p class="muted">${esc(tx(sign(sunSign)).description)}</p>
      <p><strong>${esc(planetName('moon'))} · ${esc(signName(moonSign))}${S.sep}</strong>${esc(kw(moonSign))}</p>
      ${chart.timeKnown ? '' : `<p class="muted small">${esc(S.noTime)}</p>`}</div></div>
    <h4>${esc(S.placements)}</h4><table class="ptable"><tbody>${chart.placements.map(p => { const hs = chart.house(p.longitude); return `<tr><td class="pg">${A.GLYPHS[p.id]}</td><td>${esc(planetName(p.id))}</td><td>${esc(signName(A.signIndex(p.longitude)))}</td><td class="num">${deg(p.longitude)}</td><td class="num">${hs ? esc(S.house(hs)) : ''}</td><td>${p.retrograde ? `<span title="${esc(S.retroMark)}">℞</span>` : ''}</td></tr>`; }).join('')}</tbody></table>
    <h4>${esc(S.aspects)}</h4><ul class="asplist">${chart.aspects.slice(0, 16).map(a => `<li><span>${A.GLYPHS[a.a]} ${esc(planetName(a.a))}</span><span class="asym">${a.type.symbol} ${esc(S.aspectNames[a.type.id])}</span><span>${A.GLYPHS[a.b]} ${esc(planetName(a.b))}</span><em>${esc(S.orb(a.orb.toFixed(1)))}</em></li>`).join('')}</ul>
    <p class="muted small">${esc(S.disclaimer)}</p></section>`));
  const places = chart.placements.map(p => { const hs = chart.house(p.longitude); return `${S.planets[p.id]}: ${A.SIGNS[A.signIndex(p.longitude)]} ${Math.floor(A.norm(p.longitude) % 30)}°${hs ? `, house ${hs}` : ''}${p.retrograde ? ', retrograde' : ''}`; });
  const aspects = chart.aspects.slice(0, 12).map(a => `${S.planets[a.a]} ${S.aspectNames[a.type.id]} ${S.planets[a.b]} (orb ${a.orb.toFixed(1)}°)`);
  out.append(promptBlock(`${CORE}\n\nInterpret this birth chart as a portrait: temperament (Sun, Moon), how they love and act (Venus, Mars), how they think (Mercury), and the two or three aspects that define the chart. Be specific to these placements; no generic sign blurbs.\nHouse system: ${chart.timeKnown ? 'none (birthplace not given; ignore houses and the Ascendant)' : 'solar whole sign (birth time unknown: ignore the Ascendant)'}\nPlacements:\n${places.join('\n')}\nMajor aspects:\n${aspects.join('\n')}`));
  out.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ---------- Tabs ----------
const RENDER = { tarot: renderTarot, iching: renderIChing, horoscope: renderHoroscope, chart: renderChart, tools: renderTools };
const tabs = [...root.querySelectorAll('[role=tab][data-tab]')];
const panel = root.querySelector('.app-panel');
let ready = false;

async function open(tab, focus) {
  if (!RENDER[tab]) tab = 'tarot';
  tabs.forEach(b => { const on = b.dataset.tab === tab; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; if (on && focus) b.focus(); });
  panel.setAttribute('aria-labelledby', 'tab-' + tab);
  dropStages();
  panel.replaceChildren(h(`<div class="z-card"><p class="muted">${esc(S.loading)}</p></div>`));
  try {
    if (!ready && (tab === 'horoscope' || tab === 'chart')) { await A.loadEphemeris(DATA); }
    await RENDER[tab](panel);
  } catch (err) {
    console.error(err);
    panel.replaceChildren(h(`<div class="z-card"><p>${esc(S.failed)}</p></div>`));
  }
}

tabs.forEach((b, i) => {
  b.addEventListener('click', () => { history.replaceState(null, '', '#' + b.dataset.tab); open(b.dataset.tab); });
  b.addEventListener('keydown', e => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const next = tabs[(i + d + tabs.length) % tabs.length];
    history.replaceState(null, '', '#' + next.dataset.tab);
    open(next.dataset.tab, true);
  });
});
addEventListener('hashchange', () => open(location.hash.slice(1)));
open(location.hash.slice(1) || 'tarot');
