// A stand-in for api.sarvam.ai. It rejects any request the documentation says
// the real service would reject, so the tests catch a wrong field or value.
import { createServer } from 'node:http';

const TTS_LANGS = ['bn-IN', 'en-IN', 'gu-IN', 'hi-IN', 'kn-IN', 'ml-IN', 'mr-IN', 'od-IN', 'pa-IN', 'ta-IN', 'te-IN'];
const V3_VOICES = ['shubh', 'ishita', 'ritu', 'priya'];
const MODES = ['transcribe', 'translate', 'verbatim', 'translit', 'codemix'];

export async function startFakeSarvam() {
  const fake = { calls: [], says: { target: '', free: '', freeLang: 'kn-IN' }, reply: '', failNext: [] };
  const server = createServer(async (req, res) => {
    const chunks = [];
    for await (const c of req) chunks.push(c);
    const raw = Buffer.concat(chunks);
    const answer = (status, body) => { res.writeHead(status, { 'content-type': 'application/json' }); res.end(JSON.stringify(body)); };
    const reject = (message, status = 400) => answer(status, { error: { message, code: 'invalid_request_error', request_id: null } });

    if (req.headers['api-subscription-key'] !== 'test-key') return reject('bad key', 403);
    if (fake.failNext.length) return reject('made to fail', fake.failNext.shift());

    if (req.url === '/speech-to-text') {
      const form = await new Response(raw, { headers: { 'content-type': req.headers['content-type'] } }).formData();
      const f = Object.fromEntries(form);
      fake.calls.push({ url: req.url, ...f });
      if (!(f.file instanceof Blob) || !f.file.size) return reject('file missing');
      if (!/^audio\/[a-z0-9]+$/.test(f.file.type)) return reject(`bad type ${f.file.type}`);
      if (f.model !== 'saaras:v4' || !MODES.includes(f.mode)) return reject('bad model or mode');
      if (f.language_code !== 'unknown' && !TTS_LANGS.includes(f.language_code)) return reject('bad language');
      const open = f.language_code === 'unknown';
      return answer(200, { request_id: 'r', transcript: open ? fake.says.free : fake.says.target, language_code: open ? fake.says.freeLang : f.language_code });
    }

    const b = JSON.parse(raw);
    fake.calls.push({ url: req.url, ...b });
    if (req.url === '/text-to-speech') {
      if (!b.text || b.text.length > 2500) return reject('text length');
      if (!TTS_LANGS.includes(b.language_code)) return reject('bad language_code');
      if (b.model !== 'bulbul:v3' || !V3_VOICES.includes(b.speaker)) return reject('bad voice');
      if (b.pace < 0.5 || b.pace > 2) return reject('bad pace');
      return answer(200, { request_id: 'r', audios: [Buffer.from(`sound:${b.text}`).toString('base64')] });
    }
    if (req.url === '/translate') {
      if (b.input.length > 1000 || !TTS_LANGS.includes(b.target_language_code)) return reject('bad translate');
      return answer(200, { request_id: 'r', translated_text: `<${b.target_language_code}> ${b.input}`, source_language_code: b.source_language_code });
    }
    if (req.url === '/v2/chat/completions') {
      if (b.model !== 'sarvam-105b-conversations' || b.messages.at(-1).role !== 'user') return reject('bad chat');
      return answer(200, { choices: [{ index: 0, finish_reason: 'stop', message: { role: 'assistant', content: fake.reply } }] });
    }
    reject('no such path', 404);
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  fake.url = `http://127.0.0.1:${server.address().port}`;
  fake.close = () => { server.closeAllConnections(); server.close(); };
  return fake;
}
