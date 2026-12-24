import test, { before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createApp } from '../server.js';
import { startFakeSarvam } from './fake-sarvam.js';
import { LANGUAGES, LINES, PHRASES, SITUATIONS } from '../lib/content.js';

let fake, dir, live, practice;
const listen = async (app) => {
  await new Promise((r) => app.listen(0, '127.0.0.1', r));
  return { app, url: `http://127.0.0.1:${app.address().port}` };
};
before(async () => {
  fake = await startFakeSarvam();
  dir = await mkdtemp(join(tmpdir(), 'teacher-'));
  live = await listen(createApp({ SARVAM_API_KEY: 'test-key', SARVAM_BASE_URL: fake.url }, { cacheDir: dir, retryMs: 1 }));
  practice = await listen(createApp({}, { cacheDir: dir }));
});
after(async () => {
  for (const s of [live, practice]) { s.app.closeAllConnections(); s.app.close(); }
  fake.close();
  await rm(dir, { recursive: true });
});
beforeEach(() => { fake.calls = []; fake.failNext = []; });

const PAIR = { from: 'hi-IN', to: 'kn-IN' };
const get = async (s, path) => { const r = await fetch(s.url + path); return { status: r.status, body: await r.json() }; };
async function turn(s, state, { audio = new Blob(['voice'], { type: 'audio/webm;codecs=opus' }), pretend } = {}) {
  const form = new FormData();
  form.append('state', typeof state === 'string' ? state : JSON.stringify({ ...PAIR, step: 'teach-coffee', tries: 0, history: [], ...state }));
  if (audio) form.append('audio', audio, 'speech');
  if (pretend) form.append('pretend', pretend);
  const r = await fetch(`${s.url}/api/turn`, { method: 'POST', body: form });
  return { status: r.status, body: await r.json() };
}

test('every situation has a lesson for every pair of languages, and every line can be spoken', async () => {
  for (const situation of Object.keys(SITUATIONS)) {
  for (const from of Object.keys(LANGUAGES)) for (const to of Object.keys(LANGUAGES)) {
    if (from === to) continue;
    const { status, body } = await get(live, `/api/lesson?from=${from}&to=${to}&situation=${situation}`);
    assert.equal(status, 200, `${from} to ${to}, ${situation}`);
    assert.equal(body.steps.length, 6);
    for (const s of [...body.steps.flatMap((x) => x.say), ...body.end]) assert.ok(s.text && [from, to].includes(s.lang));
  }
  const { body } = await get(live, `/api/lesson?from=hi-IN&to=kn-IN&situation=${situation}`);
  for (const s of [...body.steps.flatMap((x) => x.say), ...body.end]) {
    const r = await fetch(`${live.url}/api/audio/${s.id}`);
    assert.equal(r.status, 200);
    assert.equal(await r.text(), `sound:${s.text}`);
  }
  }
});
test('Hindi speakers are told which Kannada words they already know', async () => {
  const { body } = await get(live, '/api/lesson?from=hi-IN&to=kn-IN');
  const said = body.steps[1].say.map((s) => s.text);
  for (const w of ['शक्कर', 'ಸಕ್ಕರೆ', 'कम', 'ಕಮ್ಮಿ']) assert.ok(said.includes(w));
});
test('repeated lines are paid for once, translations included', async () => {
  const { body } = await get(live, '/api/lesson?from=ta-IN&to=kn-IN');
  await fetch(`${live.url}/api/audio/${body.steps[0].say[0].id}`);
  fake.calls = [];
  await get(live, '/api/lesson?from=ta-IN&to=kn-IN');
  await fetch(`${live.url}/api/audio/${body.steps[0].say[0].id}`);
  assert.equal(fake.calls.length, 0);
});
test('the right sentence passes, listening once in Kannada and once openly', async () => {
  fake.says = { target: 'ಒಂದು coffee ಕೊಡಿ', free: 'ಒಂದು coffee ಕೊಡಿ', freeLang: 'kn-IN' };
  const { body } = await turn(live);
  assert.equal(body.result, 'pass');
  assert.equal(body.next, true);
  assert.deepEqual(fake.calls.map((c) => [c.language_code, c.mode]).sort(), [['kn-IN', 'verbatim'], ['unknown', 'codemix']]);
});
test('a missed word is played back slowly', async () => {
  fake.says = { target: 'ಒಂದು ಕಾಫಿ', free: 'ಒಂದು ಕಾಫಿ', freeLang: 'kn-IN' };
  const { body } = await turn(live);
  assert.equal(body.result, 'almost');
  assert.equal(body.next, false);
  const missed = body.say.find((s) => s.text === 'ಕೊಡಿ');
  fake.calls = [];
  await fetch(`${live.url}/api/audio/${missed.id}`);
  assert.equal(fake.calls[0].pace, 0.65);
});
test('a question in Hindi gets an answer, with Kannada words in the Kannada voice', async () => {
  fake.says = { target: 'ಕೊಡಿ ಕಾ ಮತ್ಲಬ್ ಕ್ಯಾ ಹೇ', free: 'कोडी का मतलब क्या है', freeLang: 'hi-IN' };
  fake.reply = '[[ಕೊಡಿ]] का मतलब है दीजिए।';
  const { body } = await turn(live, { history: [{ role: 'user', content: 'पहला' }, { role: 'assistant', content: 'जवाब' }] });
  assert.equal(body.result, 'question');
  assert.equal(body.next, false);
  assert.equal(body.counts, false);
  assert.deepEqual(body.say.slice(0, 2).map((s) => [s.lang, s.text]), [['kn-IN', 'ಕೊಡಿ'], ['hi-IN', 'का मतलब है दीजिए।']]);
  const chat = fake.calls.find((c) => c.messages);
  assert.deepEqual(chat.messages.map((m) => m.role), ['system', 'user', 'assistant', 'user']);
});
test('after three tries the lesson moves on, and silence costs no try', async () => {
  fake.says = { target: 'ಎಷ್ಟು', free: 'ಎಷ್ಟು', freeLang: 'kn-IN' };
  assert.equal((await turn(live, { tries: 1 })).body.next, false);
  assert.equal((await turn(live, { tries: 2 })).body.result, 'moveon');
  fake.says = { target: '', free: '', freeLang: null };
  const { body } = await turn(live, { tries: 2 });
  assert.equal(body.result, 'unheard');
  assert.equal(body.counts, false);
});
test('busy answers are retried, and lasting ones are explained without the key', async () => {
  fake.says = { target: PHRASES['kn-IN'].coffee.text, free: '', freeLang: null };
  fake.failNext = [429, 503];
  assert.equal((await turn(live)).status, 200);
  fake.failNext = [402, 402];
  const out = await turn(live);
  assert.equal(out.status, 502);
  assert.match(out.body.error, /out of credits/);
});
test('bad requests are refused', async () => {
  assert.equal((await get(live, '/api/lesson?from=hi-IN&to=hi-IN')).status, 400);
  assert.equal((await get(live, '/api/lesson?from=constructor&to=hi-IN')).status, 400);
  assert.equal((await get(live, '/api/lesson?from=hi-IN&to=kn-IN&situation=toString')).status, 400);
  assert.equal((await turn(live, 'not json')).status, 400);
  assert.equal((await turn(live, 'null')).status, 400);
  assert.equal((await turn(live, { step: 'teach-toString' })).status, 400);
  assert.equal((await turn(live, {}, { audio: null })).status, 400);
  assert.equal((await turn(live, {}, { audio: new Blob([new Uint8Array(3_100_000)]) })).status, 413);
  assert.equal((await fetch(`${live.url}/api/audio/${'0'.repeat(32)}`)).status, 404);
  assert.equal((await fetch(`${live.url}/.env`)).status, 404);
});
test('with no key the whole lesson runs and nothing reaches Sarvam', async () => {
  const { body: config } = await get(practice, '/api/config');
  assert.equal(config.live, false);
  assert.deepEqual(config.learner.sort(), Object.keys(LINES).sort());
  for (const from of config.learner) for (const pretend of ['right', 'almost', 'question']) {
    const { body } = await turn(practice, { from }, { audio: null, pretend });
    assert.equal(body.result, { right: 'pass', almost: 'almost', question: 'question' }[pretend]);
  }
  assert.equal(fake.calls.length, 0);
});
test('a turn in another situation is judged against that situation', async () => {
  fake.says = { target: 'station ಹೋಗಬೇಕು', free: 'station ಹೋಗಬೇಕು', freeLang: 'kn-IN' };
  const { body } = await turn(live, { step: 'teach-go' });
  assert.equal(body.result, 'pass');
  assert.equal(body.say[0].text, LINES['hi-IN'].praise_1);
  fake.says = { target: PHRASES['kn-IN'].coffee.text, free: PHRASES['kn-IN'].coffee.text, freeLang: 'kn-IN' };
  assert.equal((await turn(live, { step: 'scene-kilo' })).body.next, false);
});
test('a new situation only translates the lines it adds', async () => {
  await get(live, '/api/lesson?from=te-IN&to=kn-IN&situation=coffee');
  fake.calls = [];
  await get(live, '/api/lesson?from=te-IN&to=kn-IN&situation=auto');
  assert.ok(fake.calls.length <= 6, `${fake.calls.length} translations`);
});
test('practice costs nothing, so it is never limited', async () => {
  for (let i = 0; i < 65; i++) assert.equal((await turn(practice, {}, { audio: null, pretend: 'right' })).status, 200);
});
