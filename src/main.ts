import '@fontsource/big-shoulders-display/800';
import '@fontsource/big-shoulders-display/900';
import '@fontsource/atkinson-hyperlegible/400';
import '@fontsource/atkinson-hyperlegible/700';
import './style.css';
import { agreement, maxPicks, parseList, shuffle, step } from './sorter';
import { decode, encode, LIMITS, type Payload } from './link';
import { PRESETS } from './presets';
import { drawCard } from './card';

interface Opponent {
  name?: string;
  ranking: string[];
}
interface Run {
  title: string;
  items: string[]; // shuffled once at start; the sort runs over indices into this
  answers: boolean[];
  vs?: Opponent; // set when the run came from a friend's challenge link
  source: string; // the link hash this run came from ('' for your own lists)
}

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const RUN_KEY = 'sortoff:run';
const NAME_KEY = 'sortoff:name';
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

let run: Run;
let compareLink: Payload | null = null; // a link holding two finished rankings
let previous: Run | null = null; // the run you just left, so Undo on bout 1 can bring it back

// ---------- persistence ----------
function save() {
  try {
    localStorage.setItem(RUN_KEY, JSON.stringify(run));
  } catch {
    /* private mode or full storage: the run still works, it just won't resume */
  }
}

function loadSaved(): Run | null {
  try {
    const r = JSON.parse(localStorage.getItem(RUN_KEY) ?? 'null');
    const ok =
      r &&
      typeof r.title === 'string' &&
      Array.isArray(r.items) &&
      r.items.length >= LIMITS.minItems &&
      r.items.every((x: unknown) => typeof x === 'string') &&
      Array.isArray(r.answers) &&
      r.answers.every((x: unknown) => typeof x === 'boolean');
    return ok ? { ...r, source: typeof r.source === 'string' ? r.source : '' } : null;
  } catch {
    return null;
  }
}

function newRun(title: string, items: string[], vs?: Opponent, source = ''): Run {
  return { title, items: shuffle(items), answers: [], vs, source };
}

// ---------- duel ----------
function animateIn(el: HTMLElement, i: number) {
  if (reducedMotion.matches) return;
  el.animate(
    [
      { transform: `translateY(${10 + i * 4}px)`, opacity: 0 },
      { transform: 'none', opacity: 1 },
    ],
    { duration: 180, delay: i * 30, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' },
  );
}

function showDuel() {
  compareLink = null;
  const s = step(run.items.length, run.answers);
  if (s.done) return showResult();
  $('duel').hidden = false;
  $('result').hidden = true;
  $('title').textContent = run.title;

  const banner = $('banner');
  banner.hidden = !run.vs;
  if (run.vs) banner.textContent = `${run.vs.name ?? 'Your friend'} ranked this. Their order stays hidden until you finish.`;

  // Alternate sides so neither corner is always the newcomer.
  const challengerLeft = s.asked % 2 === 0;
  const [l, r] = challengerLeft ? [s.challenger, s.incumbent] : [s.incumbent, s.challenger];
  const left = $('left');
  const right = $('right');
  left.textContent = run.items[l];
  right.textContent = run.items[r];
  left.dataset.win = challengerLeft ? '1' : '0';
  right.dataset.win = challengerLeft ? '0' : '1';
  left.setAttribute('aria-label', `${run.items[l]} (left)`);
  right.setAttribute('aria-label', `${run.items[r]} (right)`);
  animateIn(left, 0);
  animateIn(right, 1);

  const total = s.asked + s.remaining;
  $('fill').style.transform = `scaleX(${s.asked / total})`;
  $('count').textContent = `Bout ${s.asked + 1} · up to ${s.remaining - 1} more`;
  ($('undo') as HTMLButtonElement).disabled = s.asked === 0 && !previous;
}

function pick(side: 'left' | 'right') {
  if ($('duel').hidden) return;
  run.answers.push($(side).dataset.win === '1');
  save();
  showDuel();
}

function undo() {
  if (!run.answers.length) {
    if (!previous) return;
    run = previous;
    previous = null;
    save();
    return showDuel();
  }
  run.answers.pop();
  save();
  showDuel();
}

// ---------- result ----------
function rankingOf(r: Run): string[] {
  const s = step(r.items.length, r.answers);
  return s.done ? s.ranking.map((i) => r.items[i]) : [];
}

function listHtml(ranking: string[], heading?: string, highlight?: string) {
  const ol = document.createElement('div');
  ol.className = 'col';
  if (heading) {
    const h = document.createElement('h2');
    h.textContent = heading;
    ol.append(h);
  }
  const list = document.createElement('ol');
  ranking.forEach((item, i) => {
    const li = document.createElement('li');
    if (item === highlight) li.classList.add('split');
    const num = document.createElement('span');
    num.className = 'num';
    num.textContent = String(i + 1);
    const label = document.createElement('span');
    label.className = 'label';
    label.textContent = item;
    li.append(num, label);
    if (!reducedMotion.matches) li.style.animationDelay = `${i * 30}ms`;
    list.append(li);
  });
  ol.append(list);
  return ol;
}

interface View {
  title: string;
  a: string[];
  aName: string;
  b?: string[];
  bName?: string;
}

let currentView: View;

function renderView(v: View) {
  currentView = v;
  $('duel').hidden = true;
  $('result').hidden = false;
  $('status').textContent = '';
  $('fallback').hidden = true;
  const lists = $('lists');
  lists.replaceChildren();
  const score = $('score');

  if (v.b) {
    const { ratio, biggest } = agreement(v.a, v.b);
    const pct = Math.round(ratio * 100);
    $('kicker').textContent = v.title;
    $('verdict').textContent = verdictFor(pct);
    score.hidden = false;
    score.replaceChildren();
    const big = document.createElement('p');
    big.className = 'pct';
    big.textContent = `${pct}%`;
    const line = document.createElement('p');
    line.textContent = `of matchups ${v.aName} and ${v.bName} agree on.`;
    score.append(big, line);
    if (biggest) {
      const split = document.createElement('p');
      split.className = 'muted';
      split.textContent = `Biggest split: ${biggest.item}, #${biggest.rankA} for ${v.aName} and #${biggest.rankB} for ${v.bName}.`;
      score.append(split);
    }
    lists.classList.add('two');
    lists.append(listHtml(v.a, v.aName, biggest?.item), listHtml(v.b, v.bName, biggest?.item));
  } else {
    $('kicker').textContent = `${v.title} · ranked`;
    $('verdict').textContent = `Undisputed: ${v.a[0]}`;
    score.hidden = true;
    lists.classList.remove('two');
    lists.append(listHtml(v.a));
  }
  window.scrollTo({ top: 0 });
  $('verdict').focus({ preventScroll: true });
}

function verdictFor(pct: number) {
  if (pct >= 90) return 'Basically the same brain';
  if (pct >= 70) return 'Strong agreement';
  if (pct >= 50) return 'Split decision';
  if (pct >= 30) return 'This could get heated';
  return 'Total opposites';
}

function showResult() {
  const mine = rankingOf(run);
  const me = 'you';
  if (run.vs) {
    renderView({ title: run.title, a: mine, aName: me, b: run.vs.ranking, bName: run.vs.name ?? 'your friend' });
    $('share').textContent = 'Send This Back';
  } else {
    renderView({ title: run.title, a: mine, aName: me });
    $('share').textContent = 'Challenge a Friend';
  }
  $('share-box').hidden = false;
  $('again').textContent = 'Rank Again';
}

function showCompareLink(p: Payload) {
  compareLink = p;
  const aName = p.n ?? 'Player 1';
  const bName = p.m ?? 'Player 2';
  renderView({ title: p.t, a: p.r, aName, b: p.c, bName });
  $('share-box').hidden = true;
  $('again').textContent = 'Rank It Yourself';
}

// ---------- sharing ----------
function myName() {
  return ($('name') as HTMLInputElement).value.trim().slice(0, LIMITS.nameLen) || undefined;
}

function shareUrl(): { url: string; text: string } {
  const mine = rankingOf(run);
  const name = myName();
  let payload: Payload;
  let text: string;
  if (run.vs) {
    // r = the original challenger, c = you, so they see their own name first.
    payload = { t: run.title, r: run.vs.ranking, n: run.vs.name, c: mine, m: name };
    const pct = Math.round(agreement(run.vs.ranking, mine).ratio * 100);
    text = `We agree on ${pct}% of "${run.title}". See where we split:`;
  } else {
    payload = { t: run.title, r: mine, n: name };
    text = `I ranked "${run.title}" on Sortoff. Rank them yourself and see how much we agree:`;
  }
  return { url: `${location.origin}/#${encode(payload)}`, text };
}

async function share() {
  const { url, text } = shareUrl();
  const status = $('status');
  if (navigator.share && matchMedia('(pointer: coarse)').matches) {
    try {
      await navigator.share({ title: 'Sortoff', text, url });
      return;
    } catch (e) {
      if ((e as DOMException).name === 'AbortError') return;
    }
  }
  try {
    await navigator.clipboard.writeText(`${text} ${url}`);
    status.textContent = 'Link copied. Paste it in your group chat.';
  } catch {
    const fb = $('fallback') as HTMLInputElement;
    fb.hidden = false;
    fb.value = url;
    fb.select();
    status.textContent = 'Copy this link:';
  }
}

async function saveImage() {
  const status = $('status');
  status.textContent = 'Making image…';
  try {
    await document.fonts.ready;
    const v = currentView;
    const pct = v.b ? Math.round(agreement(v.a, v.b).ratio * 100) : undefined;
    const aName = v.aName === 'you' ? (myName() ?? 'you') : v.aName;
    const blob = await drawCard({ title: v.title, ranking: v.a, pct, names: v.b ? [aName, v.bName!] : undefined });
    const file = new File([blob], 'sortoff.png', { type: 'image/png' });
    if (navigator.canShare?.({ files: [file] }) && matchMedia('(pointer: coarse)').matches) {
      try {
        await navigator.share({ files: [file], title: 'Sortoff' });
        status.textContent = '';
        return;
      } catch (e) {
        if ((e as DOMException).name === 'AbortError') {
          status.textContent = '';
          return;
        }
      }
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(file);
    a.download = `sortoff-${v.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40)}.png`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    status.textContent = 'Image saved.';
  } catch {
    status.textContent = 'Could not make the image. Try a screenshot instead.';
  }
}

// ---------- editor ----------
const editor = $('editor') as HTMLDialogElement;
const titleInput = $('list-title') as HTMLInputElement;
const itemsInput = $('list-items') as HTMLTextAreaElement;

function updateHelp() {
  const n = parseList(itemsInput.value, LIMITS.itemLen).length;
  $('list-help').textContent = n ? `${n} item${n === 1 ? '' : 's'} · up to ${maxPicks(n)} picks` : '';
  $('list-error').textContent = '';
}

function openEditor() {
  titleInput.value = run.vs ? '' : run.title;
  itemsInput.value = run.vs ? '' : [...run.items].sort((a, b) => a.localeCompare(b)).join('\n');
  updateHelp();
  editor.showModal();
}

function startFromEditor(e: Event) {
  e.preventDefault();
  const items = parseList(itemsInput.value, LIMITS.itemLen);
  const error = $('list-error');
  if (items.length < LIMITS.minItems) {
    error.textContent = 'Add at least 2 items, one per line.';
    itemsInput.focus();
    return;
  }
  if (items.length > LIMITS.maxItems) {
    error.textContent = `That's ${items.length} items. Keep it to ${LIMITS.maxItems} or fewer so the link fits and the ranking stays quick.`;
    itemsInput.focus();
    return;
  }
  startList(titleInput.value.trim().slice(0, LIMITS.titleLen) || 'My list', items);
}

function startList(title: string, items: string[]) {
  previous = run;
  run = newRun(title, items);
  history.replaceState(null, '', '/');
  save();
  editor.close();
  showDuel();
}

function buildPresets() {
  const wrap = $('presets');
  for (const p of PRESETS) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip';
    b.textContent = p.title;
    b.addEventListener('click', () => startList(p.title, p.items));
    wrap.append(b);
  }
}

// ---------- boot ----------
function boot() {
  buildPresets();
  const savedName = localStorage.getItem(NAME_KEY);
  if (savedName) ($('name') as HTMLInputElement).value = savedName;

  const hash = location.hash.slice(1);
  const saved = loadSaved();
  const fallback = () => saved ?? newRun(PRESETS[0].title, PRESETS[0].items);

  if (hash) {
    const p = decode(hash);
    if (!p) {
      run = fallback();
      showDuel();
      const banner = $('banner');
      banner.hidden = false;
      banner.textContent = "That link looks broken or cut off, so here's a list to rank instead.";
      history.replaceState(null, '', '/');
      return;
    }
    if (p.c) {
      run = fallback();
      showCompareLink(p);
      return;
    }
    run = saved && saved.source === hash ? saved : newRun(p.t, p.r, { name: p.n, ranking: p.r }, hash);
  } else {
    run = fallback();
  }
  save();
  showDuel();
}

$('left').addEventListener('click', () => pick('left'));
$('right').addEventListener('click', () => pick('right'));
$('undo').addEventListener('click', undo);
$('change').addEventListener('click', openEditor);
$('close').addEventListener('click', () => editor.close());
$('editor-form').addEventListener('submit', startFromEditor);
itemsInput.addEventListener('input', updateHelp);
$('share').addEventListener('click', share);
$('image').addEventListener('click', saveImage);
$('name').addEventListener('change', () => {
  const n = myName();
  if (n) localStorage.setItem(NAME_KEY, n);
  else localStorage.removeItem(NAME_KEY);
});
$('again').addEventListener('click', () => {
  previous = compareLink ? null : run;
  if (compareLink) {
    const p = compareLink;
    run = newRun(p.t, p.r, { name: p.n, ranking: p.r }, '');
    history.replaceState(null, '', '/');
  } else {
    run = { ...run, items: shuffle(run.items), answers: [] };
  }
  save();
  showDuel();
});
$('fresh').addEventListener('click', openEditor);

document.addEventListener('keydown', (e) => {
  if (editor.open || e.metaKey || e.ctrlKey || e.altKey) return;
  const t = e.target as HTMLElement;
  if (t.matches('input, textarea')) return;
  if (e.key === 'ArrowLeft' || e.key === '1') pick('left');
  else if (e.key === 'ArrowRight' || e.key === '2') pick('right');
  else if (e.key === 'z' || e.key === 'Z' || e.key === 'Backspace') {
    if (!$('duel').hidden) undo();
  } else return;
  e.preventDefault();
});

// A share link opened in an already-open tab only changes the hash.
window.addEventListener('hashchange', () => location.reload());

boot();
