// Draws the conversation: bubbles, voice notes, the typing dots and the petals.
import { avatars, icons } from './art.js';

export const el = (tag, cls, ...kids) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  n.append(...kids);
  return n;
};
export const art = (html, cls) => { const n = el('span', cls); n.innerHTML = html; return n; };
const inLang = (n, lang) => { n.lang = lang; return n; };
const calm = matchMedia('(prefers-reduced-motion: reduce)');

const BARS = 26;
// A steady made-up shape for a line that has no recording to measure.
function shape(text) {
  let seed = [...text].reduce((n, c) => (n * 31 + c.codePointAt(0)) >>> 0, 7);
  return Array.from({ length: BARS }, (_, i) => {
    seed = (seed * 1103515245 + 12345) >>> 0;
    const swell = 0.45 + 0.55 * Math.abs(Math.sin((i / BARS) * Math.PI * 3 + (seed % 7) / 7));
    return Math.max(0.16, swell * (0.45 + ((seed >>> 8) % 100) / 180));
  });
}
const squeeze = (levels) => Array.from({ length: BARS }, (_, i) => {
  const part = levels.slice(Math.floor((i * levels.length) / BARS), Math.max(1, Math.ceil(((i + 1) * levels.length) / BARS)));
  return Math.max(0.14, ...part);
});
function wave(heights) {
  const bars = (cls) => el('span', cls, ...heights.map((h) => { const b = el('i'); b.style.height = `${Math.round(h * 100)}%`; return b; }));
  return el('span', 'wave', bars('dim'), bars('lit'));
}

export function createThread(root, { onReplay }) {
  let last = null;   // { side, node } of the newest row, for grouping
  let typing = null;
  let playing = null;

  // Glides after the newest message. It aims at wherever the end is now, so
  // messages that arrive during a glide are followed too. Scrolling stops it.
  let gliding = 0;
  function toEnd() {
    const end = () => root.scrollHeight - root.clientHeight;
    cancelAnimationFrame(gliding);
    if (calm.matches || document.hidden) { root.scrollTop = end(); return; }
    let before = performance.now(), at = root.scrollTop;
    const glide = (t) => {
      at += (end() - at) * (1 - Math.exp(-(t - before) / 90));
      before = t;
      const there = end() - at < 1;
      root.scrollTop = there ? end() : at;
      if (!there) gliding = requestAnimationFrame(glide);
    };
    gliding = requestAnimationFrame(glide);
  }
  for (const e of ['wheel', 'touchstart']) root.addEventListener(e, () => cancelAnimationFrame(gliding), { passive: true });

  function add(side, bubble, { who = 'mausi', name } = {}) {
    stopTyping();
    const key = side === 'in' ? who : side;
    const row = el('div', `row ${side}`);
    if (side === 'in' && who !== 'mausi') {
      if (last?.key !== key) row.append(el('span', 'sender', name));
      row.classList.add('other');
      row.append(art(avatars[who], 'face'));
    }
    row.append(bubble);
    if (last?.key === key) last.row.classList.remove('tail');
    else row.classList.add('first');
    row.classList.add('tail', 'new');
    root.append(row);
    last = { key, row };
    toEnd();
    return row;
  }

  function button(cls, segments, label) {
    const b = el('button', `bubble ${cls}`);
    b.type = 'button';
    b.setAttribute('aria-label', `Play again: ${label}`);
    b.segments = segments;
    b.onclick = () => onReplay(b);
    return b;
  }

  // Plain speech. Tap to hear it again.
  function text(seg, from) {
    const b = button('text', [seg], seg.text);
    b.append(inLang(el('span', 'part', seg.text), seg.lang));
    add('in', b, from);
    return b;
  }
  function extend(b, seg) {
    b.segments.push(seg);
    b.append(inLang(el('span', `part ${seg.part ?? ''}`, seg.text), seg.lang));
    b.setAttribute('aria-label', `Play again: ${b.segments.map((s) => s.text).join(' ')}`);
    toEnd();
    return b;
  }

  // A sentence in the language being learnt.
  function note(seg, { roman, meaning, from } = {}) {
    const b = button('note', [seg], seg.text);
    b.append(
      el('span', 'player', art(icons.play + icons.pause, 'knob'), wave(shape(seg.text))),
      inLang(el('span', 'phrase', seg.text), seg.lang),
    );
    if (roman) b.append(el('span', 'roman', roman));
    if (meaning) b.append(inLang(el('span', 'gloss', meaning.text), meaning.lang));
    add('in', b, from);
    return b;
  }

  // Words the two languages share, side by side.
  function pairs(seg) {
    const b = button('pairs', [seg], seg.text);
    b.append(inLang(el('span', 'part', seg.text), seg.lang));
    add('in', b);
    return b;
  }
  function pairPart(b, seg) {
    b.segments.push(seg);
    if (seg.part === 'word-from') b.append(el('span', 'pair', inLang(el('b', '', seg.text), seg.lang)));
    if (seg.part === 'becomes') b.lastElementChild.append(art(icons.arrow, 'turns'));
    if (seg.part === 'word-to') b.lastElementChild.append(inLang(el('b', 'theirs', seg.text), seg.lang));
    toEnd();
    return b;
  }

  function divider(...kids) {
    stopTyping();
    const d = el('p', 'divider', ...kids);
    root.append(d);
    last = null;
    toEnd();
    return d;
  }

  // What the learner said. It starts as a bare voice note and is filled in
  // when Sarvam has heard it.
  function mine({ levels, clip }) {
    const b = button('note mine', [], 'what you said');
    b.clip = clip;
    b.append(el('span', 'player', art(icons.play + icons.pause, 'knob'), wave(levels?.length ? squeeze(levels) : shape('mine'))));
    const row = add('out', b);
    const status = el('span', 'status', 'Sending');
    root.querySelectorAll('.row.out .status:not(.keep)').forEach((s) => s.remove());
    row.append(status);
    toEnd();
    return {
      bubble: b,
      fill({ heard, lang, marks, note: word, keep }) {
        const words = marks
          ? marks.flatMap((w) => [w.ok ? w.text : el('mark', '', w.text), ' '])
          : [heard];
        if (heard || marks) {
          b.append(inLang(el('span', 'phrase', ...words), lang));
          b.segments = [{ text: heard, lang, kind: 'own' }];
          b.setAttribute('aria-label', `Play again what you said: ${heard}`);
        }
        status.textContent = word;
        status.classList.toggle('keep', Boolean(keep));
        toEnd();
      },
      praise() {
        b.append(art(icons.marigold, 'badge'));
      },
      fail(message, retry) {
        row.classList.add('failed');
        const again = el('button', 'again', 'Try again');
        again.type = 'button';
        again.onclick = retry;
        status.replaceChildren(message, ' ', again);
        status.classList.add('keep');
        toEnd();
      },
    };
  }

  function card(title, items, face) {
    const b = el('div', 'bubble card', art(avatars[face], `cover ${face}`), el('h2', '', title));
    for (const { phrase, seg, meaningLang } of items) {
      const line = button('line', [seg], phrase.text);
      line.classList.remove('bubble');
      line.append(
        art(icons.play + icons.pause, 'knob'),
        el('span', 'words', inLang(el('b', '', phrase.text), seg.lang), el('span', '', ...(phrase.roman ? [phrase.roman] : [])), inLang(el('span', '', phrase.meaning), meaningLang)),
      );
      b.append(line);
    }
    add('in', b);
    return b;
  }

  function startTyping(from = { who: 'mausi' }) {
    if (typing?.dataset.who === from.who) return;
    stopTyping();
    const dots = el('div', 'bubble dots', el('i'), el('i'), el('i'));
    dots.setAttribute('aria-hidden', 'true');
    typing = el('div', 'row in tail typing');
    typing.dataset.who = from.who;
    if (from.who !== 'mausi') { typing.classList.add('other'); typing.append(art(avatars[from.who], 'face')); }
    typing.append(dots);
    root.append(typing);
    toEnd();
  }
  function stopTyping() { typing?.remove(); typing = null; }

  function setPlaying(b, ms) {
    playing?.classList.remove('playing');
    playing = b ?? null;
    if (!b) return;
    b.style.setProperty('--ms', `${Math.round(ms)}ms`);
    void b.offsetWidth; // restart the sweep when the same bubble plays twice
    b.classList.add('playing');
  }

  function clear() { root.replaceChildren(); last = typing = playing = null; }

  return { text, extend, note, pairs, pairPart, divider, mine, card, startTyping, stopTyping, setPlaying, clear };
}

// Marigold petals over the whole screen, once, at the end of a lesson.
export function petals() {
  if (calm.matches) return;
  const sky = el('div', 'petals');
  sky.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 34; i++) {
    const p = el('i');
    const set = (k, v) => p.style.setProperty(k, v);
    set('--x', `${Math.random() * 100}%`);
    set('--drift', `${(Math.random() - 0.5) * 160}px`);
    set('--turn', `${360 + Math.random() * 540}deg`);
    set('--size', `${9 + Math.random() * 9}px`);
    set('--wait', `${Math.random() * 1100}ms`);
    set('--fall', `${2200 + Math.random() * 1500}ms`);
    p.style.background = ['#FF9F1C', '#FFC53D', '#F2790F', '#D61F69'][i % 4];
    sky.append(p);
  }
  document.body.append(sky);
  setTimeout(() => sky.remove(), 5200);
}
