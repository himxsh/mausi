import { avatars, icons } from './art.js';
import { closeMic, dropRecording, fetchSound, finishRecording, hush, openMic, play, record, recording } from './sound.js';
import { art, createThread, el, petals } from './thread.js';

const $ = (id) => document.getElementById(id);
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
const wide = matchMedia('(min-width: 820px)');

let config, lesson, situation, index, tries, history_, phraseNote, inScene;
let passed, ending; // the sentence is dealt with; the closing lines are playing
let run = 0; // goes up whenever the current line of play is dropped
const thread = createThread($('log'), { onReplay: replay });

async function api(path, options) {
  const res = await fetch(path, options).catch(() => null);
  const body = await res?.json().catch(() => null);
  if (!res?.ok) throw new Error(body?.error || 'Could not reach Mausi. Check your connection.');
  return body;
}

// ---- Conversations ----

const store = {
  key: () => `mausi:${$('from').value}:${$('to').value}`,
  get() { try { return JSON.parse(localStorage.getItem(this.key())) ?? {}; } catch { return {}; } },
  done(id) { try { localStorage.setItem(this.key(), JSON.stringify({ ...this.get(), [id]: Date.now() })); } catch { /* private window */ } },
};
const clock = (t) => new Date(t).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
function when(t) {
  const days = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(t).setHours(0, 0, 0, 0)) / 864e5);
  return days === 0 ? clock(t) : days === 1 ? 'Yesterday' : new Date(t).toLocaleDateString([], { day: 'numeric', month: 'short' });
}

function fillPickers() {
  const option = (code) => new Option(config.languages[code].name, code);
  $('from').replaceChildren(...config.learner.map(option));
  $('to').replaceChildren(...Object.keys(config.languages).map(option));
  let pair = config.pair;
  try { pair = { ...pair, ...JSON.parse(localStorage.getItem('mausi:pair')) }; } catch { /* first visit */ }
  $('from').value = config.learner.includes(pair.from) ? pair.from : config.pair.from;
  $('to').value = config.languages[pair.to] ? pair.to : config.pair.to;
  pickersChanged();
}
function pickersChanged() {
  const from = $('from').value;
  for (const o of $('to').options) o.disabled = o.value === from;
  if ($('to').value === from || !$('to').value) $('to').value = [...$('to').options].find((o) => !o.disabled).value;
  try { localStorage.setItem('mausi:pair', JSON.stringify({ from, to: $('to').value })); } catch { /* private window */ }
  if (situation) goBack();
  drawRows();
}

function drawRows() {
  const done = store.get(), to = $('to').value;
  $('rows').replaceChildren(...config.situations.map((s) => {
    const b = el('button', `entry${done[s.id] ? '' : ' unread'}${situation === s.id ? ' open' : ''}`);
    b.type = 'button';
    if (situation === s.id) b.setAttribute('aria-current', 'true');
    const preview = el('span', 'preview', done[s.id] ? s.done : s.opening[to]);
    if (!done[s.id]) preview.lang = to;
    b.append(
      el('span', 'dot'), art(avatars[s.id], 'face'),
      el('span', 'about', el('b', '', s.name), preview),
      el('span', 'when', done[s.id] ? when(done[s.id]) : 'New'), art(icons.more, 'more'),
    );
    b.onclick = () => open(s.id);
    return el('li', '', b);
  }));
}

function showPane() {
  const inside = Boolean(situation);
  document.body.classList.toggle('inside', inside);
  $('list').inert = inside && !wide.matches;
  $('thread').inert = !inside;
}

async function open(id) {
  stop();
  if (situation) window.history.replaceState({ id }, '');
  else window.history.pushState({ id }, '');
  situation = id;
  lesson = null;
  showPane();
  drawRows();
  await begin();
}

async function begin() {
  const mine = ++run;
  thread.clear();
  index = 0;
  inScene = passed = ending = false;
  header();
  bar('thinking', '');
  $('name').focus({ preventScroll: true });
  const today = el('b', '', 'Today');
  thread.divider(today, ` ${clock(Date.now())}`);
  thread.startTyping();
  try {
    if (config.live) await openMic();
    const got = await api(`/api/lesson?from=${$('from').value}&to=${$('to').value}&situation=${situation}`);
    if (mine !== run) return;
    lesson = got;
  } catch (err) {
    if (mine !== run) return;
    const why = ['NotAllowedError', 'NotFoundError'].includes(err.name)
      ? 'Mausi needs your microphone. Allow it in your browser, then try again.'
      : config.live && !navigator.mediaDevices ? 'Open this page on https or localhost, so the browser allows the microphone.' : err.message;
    const again = el('button', 'again', 'Try again');
    again.type = 'button';
    again.onclick = begin;
    thread.divider(why, ' ', again).setAttribute('role', 'alert');
    return bar('idle', 'Not started yet', { off: true });
  }
  step(0);
}

function stop() {
  run++;
  hush();
  dropRecording();
  thread.setPlaying(null);
  thread.stopTyping();
}
function leave() {
  stop();
  closeMic();
  const was = situation;
  situation = null;
  showPane();
  drawRows();
  $('rows').children[config.situations.findIndex((s) => s.id === was)]?.firstChild.focus({ preventScroll: true });
}
const goBack = () => window.history.back();

// ---- The lesson ----

function header() {
  const s = config.situations.find((x) => x.id === situation);
  const face = inScene ? situation : 'mausi';
  if ($('face').dataset.who !== face) {
    $('face').dataset.who = face;
    $('face').replaceChildren(art(avatars[face], 'face pop'));
  }
  $('name').textContent = inScene ? lesson.speaker : 'Mausi';
  const total = lesson?.steps.length ?? 6;
  $('face').style.setProperty('--progress', index / total);
  $('sub').textContent = index >= total ? s.name : `${s.name} · ${index + 1} of ${total}`;
}

const SAYS = { speaking: 'Tap to cut in', thinking: 'Thinking', listening: 'Listening', idle: 'Tap to speak' };
function bar(state, words, { off = state === 'thinking' } = {}) {
  $('bar').dataset.state = state;
  $('status').textContent = words ?? (config.live ? SAYS[state] : { speaking: 'Mausi is talking', idle: 'Your turn. Pick a reply.' }[state] ?? SAYS[state]);
  $('mic').disabled = off || !config.live;
  $('mic').replaceChildren(art(state === 'listening' ? icons.send : icons.mic));
  $('mic').setAttribute('aria-label', state === 'listening' ? 'Finish speaking' : 'Speak now');
  for (const b of $('pretend').children) b.disabled = off;
  $('hint').disabled = off;
  $('compose').hidden = state === 'ended';
  $('pretend').hidden = config.live || state === 'ended';
  $('ended').hidden = state !== 'ended';
  if (state === 'ended') $('hint').hidden = true;
}

const now = () => lesson.steps[index];
const phraseSegment = (text) => lesson.steps.flatMap((s) => s.say).find((s) => s.kind === 'target' && s.who === 'teacher' && s.text === text);

async function step(i) {
  index = i;
  tries = 0;
  passed = false;
  history_ = [];
  phraseNote = null;
  header();
  const s = now();
  $('hint').hidden = s.kind !== 'scene';
  if (s.kind === 'scene') {
    const meaning = el('span', 'hint-meaning', s.phrase.meaning);
    meaning.lang = lesson.from;
    $('hint').replaceChildren(meaning, el('span', 'hint-show', 'Show me'));
  }
  await sayThenListen(s.say);
}

async function sayThenListen(segments) {
  const mine = ++run;
  if (await say(segments, mine)) listen();
}

async function listen() {
  if (!config.live) return bar('idle');
  const mine = run;
  bar('listening');
  const got = await record(meter);
  meter(0);
  if (mine !== run || got === null) return;
  if (got === 'silence') return bar('idle');
  send(got);
}

const LIVE_BARS = 30;
const levels = Array(LIVE_BARS).fill(0);
function meter(level) {
  levels.push(level);
  levels.shift();
  [...$('live').children].forEach((b, i) => { b.style.transform = `scaleY(${Math.max(0.08, levels[i])})`; });
  $('mic').style.setProperty('--level', level.toFixed(2));
}

// Shows one line and returns the bubble it is in.
function draw(s, before) {
  if (s.who === 'stall') return thread.note(s, { meaning: s.gloss && { text: s.gloss, lang: lesson.from }, from: speaker(s) });
  if (s.part === 'meaning' || s.part === 'here') return before ? thread.extend(before, s) : thread.text(s);
  if (s.part === 'known') return thread.pairs(s);
  if (['word-from', 'becomes', 'word-to'].includes(s.part)) return thread.pairPart(before, s);
  if (s.kind === 'own') return thread.text(s);
  const { phrase } = now() ?? {};
  if (s.text !== phrase?.text) return thread.note(s);
  phraseNote ??= thread.note(s, { roman: phrase.roman, meaning: { text: phrase.meaning, lang: lesson.from } });
  return phraseNote;
}
const speaker = (s) => (s.who === 'stall' ? { who: situation, name: lesson.speaker } : { who: 'mausi' });

// Says each line in turn. Resolves false if the learner cut in or left.
async function say(segments, mine) {
  bar('speaking');
  const sounds = config.live ? segments.map((s) => fetchSound(s.id)) : [];
  let bubble = null;
  for (const [i, s] of segments.entries()) {
    const stall = s.who === 'stall';
    if (stall !== inScene) {
      inScene = stall;
      header();
      if (stall) thread.divider(lesson.place);
    }
    const joins = bubble && s.part && s.part !== 'known';
    const known = s.kind === 'target' && !stall && phraseNote && s.text === now()?.phrase.text;
    if (!joins && !known) {
      thread.startTyping(speaker(s));
      await pause(i === 0 ? 450 : 220);
    }
    const sound = await sounds[i];
    if (mine !== run) return false;
    thread.stopTyping();
    bubble = draw(s, bubble);
    await play(sound, { text: s.text, lang: s.lang, slow: s.kind === 'target' }, (ms) => thread.setPlaying(bubble, ms));
    if (mine !== run) return false;
    thread.setPlaying(null);
  }
  return true;
}

async function advance() {
  if (index + 1 < lesson.steps.length) return step(index + 1);
  $('hint').hidden = true;
  if (ending) return finish();
  ending = true;
  const mine = ++run;
  if (await say(lesson.end, mine)) finish();
}

// The learner cut in. Resolves false if there was nothing left to answer.
function cutIn() {
  stop();
  if (passed) { advance(); return false; }
  ensurePhrase();
  return true;
}

// The sentence must be on screen before the learner answers, even if they cut in.
function ensurePhrase() {
  const s = lesson && now();
  if (s?.kind === 'teach' && !phraseNote) draw(phraseSegment(s.phrase.text));
}

function micTapped() {
  if (recording()) return finishRecording();
  if (lesson && cutIn()) listen();
}

const RESULT = {
  pass: 'Understood', almost: 'Almost. Listen for the underlined part.', retry: 'Not quite',
  moveon: 'Good try', question: 'You asked a question', unheard: "Couldn't hear that",
};

async function send(clip, pretend) {
  const mine = ++run;
  bar('thinking');
  const message = thread.mine({ levels: clip?.levels, clip: clip?.audio });
  const wait = setTimeout(() => { if (mine === run) thread.startTyping(speaker({ who: inScene ? 'stall' : 'teacher' })); }, 500);
  const form = new FormData();
  form.append('state', JSON.stringify({ from: lesson.from, to: lesson.to, step: now().id, tries, history: history_ }));
  if (clip) form.append('audio', clip.audio, 'speech');
  if (pretend) form.append('pretend', pretend);
  let out;
  try {
    out = await api('/api/turn', { method: 'POST', body: form });
  } catch (err) {
    clearTimeout(wait);
    if (mine !== run) return;
    thread.stopTyping();
    message.fail(err.message, () => { stop(); listen(); });
    return bar('idle');
  }
  clearTimeout(wait);
  if (mine !== run) return;

  if (out.counts) tries++;
  if (out.history) history_ = [...history_, ...out.history].slice(-6);
  const asked = out.result === 'question';
  message.fill({
    heard: out.heard, lang: asked ? lesson.from : lesson.to,
    marks: ['pass', 'almost'].includes(out.result) ? out.words : null,
    note: RESULT[out.result],
  });
  passed = out.next;
  if (out.result === 'pass') message.praise();
  else phraseNote = null; // say it again below, not further up

  if (!out.next) {
    if (out.result !== 'unheard') return sayThenListen(out.say);
    if (await say(out.say, mine)) bar('idle');
    return;
  }
  if (!(await say(out.say, mine))) return;
  await pause(out.say.length ? 300 : 900);
  if (mine !== run) return;
  advance();
}

function finish() {
  index = lesson.steps.length;
  store.done(situation);
  header();
  drawRows();
  thread.card(lesson.done, lesson.steps.filter((s) => s.kind === 'teach').map(({ phrase }) => (
    { phrase, seg: phraseSegment(phrase.text), meaningLang: lesson.from })), situation);
  bar('ended', '');
  petals();
}

// Tapping any bubble plays it again. During a lesson the turn then comes back.
async function replay(bubble) {
  const { state } = $('bar').dataset;
  if (state === 'thinking') return; // a reply is on its way
  stop();
  const mine = run;
  if (state !== 'ended') {
    if (!passed) ensurePhrase();
    bar('speaking');
  }
  for (const s of bubble.segments.length ? bubble.segments : [{ text: '' }]) {
    const sound = bubble.clip ? await bubble.clip.arrayBuffer() : config.live && s.id ? await fetchSound(s.id) : null;
    if (mine !== run) return;
    await play(sound, { text: s.text, lang: s.lang, slow: s.kind === 'target' }, (ms) => thread.setPlaying(bubble, ms));
    if (mine !== run) return;
    thread.setPlaying(null);
    if (bubble.clip) break;
  }
  if (state === 'ended') return;
  if (passed) advance();
  else listen();
}

async function showMe() {
  if (!cutIn()) return;
  phraseNote = null;
  await sayThenListen([phraseSegment(now().phrase.text)]);
}

// ---- Start ----

$('back').append(art(icons.back));
$('nobodyFace').append(art(avatars.mausi, 'face'));
$('live').append(...Array.from({ length: LIVE_BARS }, () => el('i')));
$('from').onchange = $('to').onchange = pickersChanged;
$('mic').onclick = micTapped;
$('back').onclick = $('other').onclick = goBack;
$('again').onclick = begin;
$('hint').onclick = showMe;
$('pretend').onclick = (e) => {
  const how = e.target.dataset.pretend;
  if (how && lesson && cutIn()) send(null, how);
};
window.onpopstate = () => { if (situation) leave(); };
window.onkeydown = (e) => { if (e.key === 'Escape' && situation) goBack(); };
wide.onchange = showPane;
window.history.replaceState(null, '');

showPane();
try {
  config = await api('/api/config');
  $('practice').hidden = config.live;
  fillPickers();
} catch (err) {
  $('listError').textContent = err.message;
}
