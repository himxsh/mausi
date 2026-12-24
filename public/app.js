const $ = (id) => document.getElementById(id);
const pause = (ms) => new Promise((r) => setTimeout(r, ms));

let config, lesson, index, tries, history, stream, context;
let run = 0;            // goes up whenever the current line of play is dropped
let stopSound = null;   // stops what is being said
let stopRecording = null;

async function api(path, options) {
  const res = await fetch(path, options);
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error || 'Could not reach the teacher. Check your connection.');
  return body;
}

function show(id) {
  for (const s of ['start', 'lesson', 'done']) $(s).hidden = s !== id;
}

// ---- Start screen ----

function fillPickers() {
  const option = (code) => new Option(config.languages[code].name, code);
  $('from').replaceChildren(...config.learner.map(option));
  $('to').replaceChildren(...Object.keys(config.languages).map(option));
  $('situation').replaceChildren(...config.situations.map((s) => new Option(s.name, s.id)));
  $('from').value = config.pair.from;
  $('to').value = config.pair.to;
  keepApart();
}
function keepApart() {
  const from = $('from').value;
  for (const o of $('to').options) o.disabled = o.value === from;
  if ($('to').value === from || !$('to').value) $('to').value = [...$('to').options].find((o) => !o.disabled).value;
}

async function start() {
  $('startError').textContent = '';
  $('go').disabled = true;
  try {
    if (config.live) {
      context ??= new AudioContext();
      await context.resume();
      stream ??= await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    }
    lesson = await api(`/api/lesson?from=${$('from').value}&to=${$('to').value}&situation=${$('situation').value}`);
    show('lesson');
    play(0);
  } catch (err) {
    $('startError').textContent = ['NotAllowedError', 'NotFoundError'].includes(err.name)
      ? 'The teacher needs your microphone. Allow it in your browser, then start again.'
      : !navigator.mediaDevices && config.live ? 'Open this page on https or localhost, so the browser allows the microphone.' : err.message;
  } finally {
    $('go').disabled = false;
  }
}

// ---- Lesson ----

async function play(i) {
  index = i;
  tries = 0;
  history = [];
  const step = lesson.steps[i];
  drawProgress();
  drawBoard(step, { hidden: step.kind === 'scene' });
  $('heard').textContent = '';
  await sayThenListen(step.say);
}

async function sayThenListen(segments) {
  const mine = ++run;
  if (!(await say(segments, mine))) return;
  yourTurn();
}

function yourTurn() {
  controls(true);
  $('status').textContent = config.live ? 'Your turn' : 'Your turn. Pick what the learner does:';
  if (config.live) record();
}

function drawProgress() {
  $('progress').replaceChildren(...lesson.steps.map((_, i) => {
    const li = document.createElement('li');
    li.className = i < index ? 'done' : i === index ? 'now' : '';
    return li;
  }));
}

function drawBoard(step, { hidden = false, marks } = {}) {
  const { phrase } = step;
  $('place').textContent = step.kind === 'scene' ? lesson.place : '';
  $('phrase').lang = lesson.to;
  $('phrase').replaceChildren(...(hidden ? [] : marks
    ? marks.flatMap((w) => {
      const span = document.createElement('span');
      span.className = w.ok ? 'ok' : 'miss';
      span.textContent = w.text;
      return [span, ' '];
    })
    : [phrase.text]));
  $('roman').textContent = hidden ? '' : phrase.roman;
  $('meaning').lang = lesson.from;
  $('meaning').textContent = phrase.meaning;
  $('peek').hidden = !hidden;
}

function controls(on) {
  $('mic').disabled = !on;
  for (const b of $('pretend').children) b.disabled = !on;
}

// ---- Speaking ----

// Says each segment in turn. Resolves false if the learner cut in or left.
async function say(segments, mine) {
  controls(true); // the learner can always cut in
  $('status').textContent = config.live ? 'Tap the button to cut in' : '';
  const sounds = config.live ? segments.map((s) => fetchSound(s.id)) : [];
  for (const [i, s] of segments.entries()) {
    if (mine !== run) return false;
    $('speaker').textContent = s.who === 'stall' ? lesson.speaker : 'Mausi';
    $('caption').lang = s.lang;
    $('caption').textContent = s.text;
    const sound = await sounds[i];
    if (mine !== run) return false;
    if (sound) await playSound(sound);
    else await browserVoice(s);
  }
  return mine === run;
}

// Missing audio is not fatal: the browser's own voice or the caption stands in.
const fetchSound = (id) => fetch(`/api/audio/${id}`)
  .then((r) => (r.status === 200 ? r.arrayBuffer() : null)).catch(() => null);

async function playSound(bytes) {
  const buffer = await context.decodeAudioData(bytes).catch(() => null);
  if (!buffer) return;
  await new Promise((done) => {
    const node = context.createBufferSource();
    node.buffer = buffer;
    node.connect(context.destination);
    node.onended = done;
    stopSound = () => { node.onended = null; node.stop(); done(); };
    node.start();
  });
  stopSound = null;
  await pause(120);
}

async function browserVoice(s) {
  const readable = 600 + s.text.length * 45;
  const synth = window.speechSynthesis;
  const voice = synth?.getVoices().find((v) => v.lang.replace('_', '-') === s.lang);
  await new Promise((done) => {
    const timer = setTimeout(done, voice ? readable * 4 : readable);
    const finish = () => { clearTimeout(timer); done(); };
    stopSound = () => { synth?.cancel(); finish(); };
    if (voice) {
      const u = new SpeechSynthesisUtterance(s.text);
      u.voice = voice; u.lang = s.lang; u.rate = s.kind === 'target' ? 0.8 : 1;
      u.onend = u.onerror = finish;
      synth.speak(u);
    }
  });
  stopSound = null;
}

function hush() {
  run++;
  stopSound?.();
  stopSound = null;
}

// ---- Listening ----

const SILENCE_MS = 1300, LONGEST_MS = 15000, NOTHING_MS = 8000, LOUD = 0.02;

function record() {
  const mine = run;
  const type = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus'].find((t) => MediaRecorder.isTypeSupported(t));
  const recorder = new MediaRecorder(stream, type ? { mimeType: type } : undefined);
  const chunks = [];
  const source = context.createMediaStreamSource(stream);
  const meter = context.createAnalyser();
  const wave = new Float32Array(meter.fftSize);
  source.connect(meter);

  const began = performance.now();
  let spokeAt = 0, keep = true;
  const timer = setInterval(() => {
    meter.getFloatTimeDomainData(wave);
    const level = Math.sqrt(wave.reduce((n, v) => n + v * v, 0) / wave.length);
    const now = performance.now();
    $('mic').style.setProperty('--level', Math.min(1, level * 8).toFixed(2));
    if (level > LOUD) spokeAt = now;
    if ((spokeAt && now - spokeAt > SILENCE_MS) || now - began > LONGEST_MS || (!spokeAt && now - began > NOTHING_MS)) stopRecording?.(true);
  }, 80);

  recorder.ondataavailable = (e) => chunks.push(e.data);
  recorder.onstop = () => {
    if (!keep || mine !== run) return;
    if (!spokeAt) { controls(true); $('status').textContent = 'Tap the button when you want to speak'; return; }
    send(new Blob(chunks, { type: recorder.mimeType }));
  };
  stopRecording = (wanted) => {
    keep = wanted;
    stopRecording = null;
    clearInterval(timer);
    source.disconnect();
    $('mic').classList.remove('on');
    $('mic').setAttribute('aria-label', 'Speak now');
    recorder.stop();
  };
  recorder.start();
  $('mic').classList.add('on');
  $('mic').setAttribute('aria-label', 'Finish speaking');
  $('status').textContent = 'Listening. Repeat it, or ask a question.';
}

function micTapped() {
  if (stopRecording) return stopRecording(true);
  hush();
  record();
}

async function send(audio, pretend) {
  const mine = ++run;
  controls(false);
  $('status').textContent = 'Thinking';
  const form = new FormData();
  form.append('state', JSON.stringify({ from: lesson.from, to: lesson.to, step: lesson.steps[index].id, tries, history }));
  if (audio) form.append('audio', audio, 'speech');
  if (pretend) form.append('pretend', pretend);
  let out;
  try {
    out = await api('/api/turn', { method: 'POST', body: form });
  } catch (err) {
    if (mine !== run) return;
    controls(true);
    $('status').textContent = `${err.message} Tap the button to try again.`;
    return;
  }
  if (mine !== run) return;

  if (out.counts) tries++;
  if (out.history) history = [...history, ...out.history].slice(-6);
  $('heard').textContent = out.heard ? `I heard: ${out.heard}` : '';
  if (out.words) drawBoard(lesson.steps[index], { marks: out.words });

  if (!out.next) {
    if (out.result !== 'unheard') return sayThenListen(out.say);
    if (await say(out.say, mine)) { controls(true); $('status').textContent = 'Tap the button when you want to speak'; }
    return;
  }
  if (!(await say(out.say, mine))) return;
  await pause(out.say.length ? 300 : 900);
  if (mine !== run) return;
  if (index + 1 < lesson.steps.length) return play(index + 1);
  if (!(await say(lesson.end, mine))) return;
  finish();
}

// ---- End ----

function finish() {
  $('doneTitle').textContent = lesson.done;
  $('learnt').replaceChildren(...lesson.steps.filter((s) => s.kind === 'teach').map(({ phrase }) => {
    const li = document.createElement('li'), b = document.createElement('b'), span = document.createElement('span');
    b.textContent = phrase.text;
    b.lang = lesson.to;
    span.textContent = [phrase.roman, phrase.meaning].filter(Boolean).join(' · ');
    li.append(b, span);
    return li;
  }));
  show('done');
}

function leave() {
  stopRecording?.(false);
  hush();
  stream?.getTracks().forEach((t) => t.stop());
  stream = null;
  show('start');
}

$('from').onchange = keepApart;
$('go').onclick = start;
$('mic').onclick = micTapped;
$('leave').onclick = leave;
$('other').onclick = leave;
$('again').onclick = () => { show('lesson'); play(0); };
$('peek').onclick = () => drawBoard(lesson.steps[index]);
$('pretend').onclick = (e) => {
  const how = e.target.dataset.pretend;
  if (how) { hush(); send(null, how); }
};

try {
  config = await api('/api/config');
  $('practice').hidden = config.live;
  $('mic').hidden = !config.live;
  $('pretend').hidden = config.live;
  fillPickers();
} catch (err) {
  $('startError').textContent = err.message;
  $('go').disabled = true;
}
