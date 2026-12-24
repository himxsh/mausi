import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createCache } from './lib/cache.js';
import { DEFAULT_PAIR, LANGUAGES, SITUATIONS, STALL } from './lib/content.js';
import { createSarvam, SarvamError } from './lib/sarvam.js';
import { createTeacher } from './lib/teacher.js';

const here = fileURLToPath(new URL('.', import.meta.url));
const MAX_BODY = 3_000_000; // 30 seconds of speech is far below this
const MAX_READ = 20_000_000; // past this we hang up instead of answering
const PAGES = { '/': 'index.html', ...Object.fromEntries(['app.js', 'art.js', 'sound.js', 'thread.js', 'style.css'].map((f) => [`/${f}`, f])) };
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8' };
const STEPS = new Set(Object.values(SITUATIONS).flatMap((s) => s.topics.flatMap((t) => [`teach-${t}`, `scene-${t}`])));

class BadRequest extends Error { constructor(m, status = 400) { super(m); this.status = status; } }

export function createApp(env = process.env, { cacheDir = join(here, '.cache'), retryMs } = {}) {
  const key = env.SARVAM_API_KEY?.trim();
  const ttsModel = env.TTS_MODEL || 'bulbul:v3';
  const voices = { teacher: env.TEACHER_VOICE || 'ishita', stall: env.STALL_VOICE || 'shubh' };
  const cache = createCache(cacheDir);
  const sarvam = key && createSarvam({
    key, ttsModel, retryMs,
    base: env.SARVAM_BASE_URL || undefined,
    chatModel: env.CHAT_MODEL || undefined,
  });
  const teacher = createTeacher({ sarvam, cache });

  // The browser can only ask for audio of lines the teacher has produced, so a
  // public copy of this app is not an open text-to-speech service on your key.
  const lines = new Map();
  function publish(segments) {
    return segments.map((s) => {
      const id = cache.name(JSON.stringify([ttsModel, voices[s.who], s.lang, s.pace, s.text]));
      lines.delete(id);
      lines.set(id, s);
      if (lines.size > 3000) lines.delete(lines.keys().next().value);
      return { id, who: s.who, kind: s.kind, lang: s.lang, text: s.text, part: s.part, gloss: s.gloss };
    });
  }

  // A plain brake on how fast one visitor can spend credits.
  const seen = new Map();
  function limit(ip) {
    const now = Date.now();
    const recent = (seen.get(ip) ?? []).filter((t) => now - t < 600_000);
    if (recent.length >= 60) throw new BadRequest('Too many tries in a short time. Wait a few minutes.', 429);
    seen.set(ip, [...recent, now]);
    if (seen.size > 5000) seen.delete(seen.keys().next().value);
  }

  function pair(from, to) {
    if (!teacher.learnerLanguages.includes(from) || !Object.hasOwn(LANGUAGES, to) || from === to) {
      throw new BadRequest('That language pair is not available.');
    }
    return { from, to };
  }

  async function readForm(req) {
    const chunks = [];
    let size = 0;
    for await (const c of req) {
      size += c.length;
      // Leaving this loop early closes the connection, often before the browser
      // sees the answer. So read on without keeping the data, up to a limit.
      if (size > MAX_READ) break;
      if (size <= MAX_BODY) chunks.push(c);
    }
    if (size > MAX_BODY) throw new BadRequest('That recording is too long.', 413);
    try {
      return await new Response(Buffer.concat(chunks), { headers: { 'content-type': req.headers['content-type'] ?? '' } }).formData();
    } catch { throw new BadRequest('Could not read that recording.'); }
  }

  function readState(raw) {
    let s;
    try { s = JSON.parse(raw); } catch { throw new BadRequest('Bad state.'); }
    if (!s || !STEPS.has(s.step)) throw new BadRequest('Unknown step.');
    const history = (Array.isArray(s.history) ? s.history : [])
      .filter((h) => ['user', 'assistant'].includes(h?.role) && typeof h.content === 'string')
      .slice(-6).map((h) => ({ role: h.role, content: h.content.slice(0, 600) }));
    return { ...pair(s.from, s.to), step: s.step, tries: Math.max(0, Number(s.tries) || 0), history };
  }

  const routes = {
    'GET /api/config': async () => ({
      live: teacher.live, pair: DEFAULT_PAIR, learner: teacher.learnerLanguages, languages: LANGUAGES,
      situations: Object.entries(SITUATIONS).map(([id, s]) => ({
        id, name: s.name, done: s.done,
        opening: Object.fromEntries(Object.keys(LANGUAGES).map((lang) => [lang, STALL[lang][s.topics[0]]])),
      })),
    }),
    'GET /api/lesson': async (req, url) => {
      const { from, to } = pair(url.searchParams.get('from'), url.searchParams.get('to'));
      const situation = url.searchParams.get('situation') ?? 'coffee';
      if (!Object.hasOwn(SITUATIONS, situation)) throw new BadRequest('That situation is not available.');
      const l = await teacher.lesson(from, to, situation);
      return { ...l, steps: l.steps.map((s) => ({ ...s, say: publish(s.say) })), end: publish(l.end) };
    },
    'POST /api/turn': async (req) => {
      if (teacher.live) limit(req.socket.remoteAddress);
      const form = await readForm(req);
      const state = readState(form.get('state'));
      const file = form.get('audio');
      if (teacher.live && !(file instanceof Blob && file.size)) throw new BadRequest('No recording arrived.');
      const out = await teacher.turn({
        ...state,
        audio: teacher.live ? await file.arrayBuffer() : null,
        type: file?.type || 'audio/webm',
        pretend: form.get('pretend'),
      });
      return { ...out, say: publish(out.say) };
    },
  };

  return createServer(async (req, res) => {
    const url = new URL(req.url, 'http://localhost');
    const send = (status, body, type, extra) => {
      res.writeHead(status, { 'content-type': type, 'x-content-type-options': 'nosniff', ...extra });
      res.end(body);
    };
    const json = (status, body) => send(status, JSON.stringify(body), 'application/json; charset=utf-8', { 'cache-control': 'no-store' });
    try {
      const route = routes[`${req.method} ${url.pathname}`];
      if (route) return json(200, await route(req, url));

      const audio = req.method === 'GET' && url.pathname.match(/^\/api\/audio\/([0-9a-f]{32})$/);
      if (audio) {
        const s = lines.get(audio[1]);
        if (!s) throw new BadRequest('Unknown line. Start the lesson again.', 404);
        if (!teacher.live) return send(204);
        const sound = await cache.bytes(`audio-${audio[1]}`, () =>
          sarvam.speak({ text: s.text, lang: s.lang, voice: voices[s.who], pace: s.pace }));
        return send(200, sound, 'audio/mpeg', { 'cache-control': 'private, max-age=86400' });
      }

      if (req.method === 'GET' && Object.hasOwn(PAGES, url.pathname)) {
        const file = PAGES[url.pathname];
        return send(200, await readFile(join(here, 'public', file)), TYPES[extname(file)]);
      }
      json(404, { error: 'Not found.' });
    } catch (err) {
      if (err instanceof BadRequest) return json(err.status, { error: err.message });
      console.error(err.message);
      if (err instanceof SarvamError) {
        const why = { 402: 'The Sarvam account is out of credits.', 403: 'Sarvam did not accept the API key.', 429: 'Sarvam is busy. Try again in a moment.' };
        return json(502, { error: why[err.status] ?? `Sarvam's ${err.api} did not work this time. Try again.` });
      }
      json(500, { error: 'Something went wrong. Try again.' });
    }
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT) || 3000;
  // Only this computer can reach it unless HOST says otherwise.
  createApp().listen(port, process.env.HOST || '127.0.0.1', () => {
    console.log(`Open http://localhost:${port}`);
    console.log(process.env.SARVAM_API_KEY ? 'Live: using your Sarvam key.' : 'Practice mode: no SARVAM_API_KEY found, so nothing is sent to Sarvam.');
  });
}
