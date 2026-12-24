// Thin client for the Sarvam APIs this app uses. Fields follow
// docs.sarvam.ai as read on 24 Dec 2026.

export class SarvamError extends Error {
  constructor(status, message, api) {
    super(`Sarvam ${api} answered ${status}: ${message}`);
    this.status = status;
    this.api = api;
  }
}

const RETRY = new Set([429, 502, 503]);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export function createSarvam({
  key,
  base = 'https://api.sarvam.ai',
  ttsModel = 'bulbul:v3',
  chatModel = 'sarvam-105b-conversations',
  retryMs = 400,
  timeoutMs = 20000,
}) {
  async function call(api, path, init) {
    for (let attempt = 0; ; attempt++) {
      const res = await fetch(base + path, {
        method: 'POST',
        ...init,
        headers: { 'api-subscription-key': key, ...init.headers },
        signal: AbortSignal.timeout(timeoutMs),
      });
      if (res.ok) return res.json();
      if (RETRY.has(res.status) && attempt < 2) {
        await wait(retryMs * 2 ** attempt);
        continue;
      }
      const body = await res.json().catch(() => null);
      throw new SarvamError(res.status, body?.error?.message ?? res.statusText, api);
    }
  }
  const json = (api, path, body) =>
    call(api, path, { headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });

  return {
    async speak({ text, lang, voice, pace = 1 }) {
      const out = await json('text to speech', '/text-to-speech', {
        text, language_code: lang, model: ttsModel, speaker: voice, pace,
        output_audio_codec: 'mp3', speech_sample_rate: 24000,
      });
      if (!out.audios?.length) throw new SarvamError(200, 'no audio in the answer', 'text to speech');
      return Buffer.concat(out.audios.map((a) => Buffer.from(a, 'base64')));
    },

    // lang 'unknown' lets Saaras detect the language.
    async listen({ audio, type, lang, mode }) {
      const form = new FormData();
      const mime = type.split(';')[0];
      form.append('file', new Blob([audio], { type: mime }), `speech.${mime.split('/')[1] || 'webm'}`);
      form.append('model', 'saaras:v4');
      form.append('mode', mode);
      form.append('language_code', lang);
      const out = await call('speech to text', '/speech-to-text', { body: form });
      return { text: (out.transcript ?? '').trim(), lang: out.language_code ?? null };
    },

    async translate({ text, from, to }) {
      const out = await json('translation', '/translate', {
        input: text, source_language_code: from, target_language_code: to,
        model: 'mayura:v1', mode: 'modern-colloquial', speaker_gender: 'Female',
      });
      return out.translated_text;
    },

    async chat(messages) {
      const out = await json('chat', '/v2/chat/completions', {
        model: chatModel, messages, temperature: 0.4, max_tokens: 300,
      });
      return (out.choices?.[0]?.message?.content ?? '').trim();
    },
  };
}
