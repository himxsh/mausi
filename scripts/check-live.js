// Run this once after adding your key: npm run check
// It says one Kannada sentence with Sarvam, plays the recording back to
// Sarvam's speech to text, and checks that the app would accept it.
import { ALIASES, PHRASES } from '../lib/content.js';
import { judge } from '../lib/judge.js';
import { createSarvam } from '../lib/sarvam.js';

const key = process.env.SARVAM_API_KEY?.trim();
if (!key) {
  console.error('No SARVAM_API_KEY found. Put it in the .env file first.');
  process.exit(1);
}
const sarvam = createSarvam({ key, base: process.env.SARVAM_BASE_URL || undefined, ttsModel: process.env.TTS_MODEL || undefined, chatModel: process.env.CHAT_MODEL || undefined });
const lang = 'kn-IN', { text } = PHRASES[lang].coffee;
let failed = false;
async function step(name, work) {
  const began = performance.now();
  try {
    console.log(`ok    ${name}: ${await work()} (${Math.round(performance.now() - began)} ms)`);
  } catch (err) {
    failed = true;
    console.log(`FAIL  ${name}: ${err.message}`);
  }
}
let audio;
await step('speaking', async () => {
  audio = await sarvam.speak({ text, lang, voice: process.env.TEACHER_VOICE || 'ishita', pace: 0.8 });
  return `${audio.length} bytes`;
});
if (audio) {
  await step('listening', async () => {
    const heard = await sarvam.listen({ audio, type: 'audio/mpeg', lang, mode: 'verbatim' });
    const { pass, score } = judge(text, heard.text, ALIASES[lang]);
    if (!pass) throw new Error(`heard "${heard.text}", score ${score.toFixed(2)}, expected "${text}"`);
    return heard.text;
  });
}
await step('translating', () => sarvam.translate({ text: 'Now you say it.', from: 'en-IN', to: 'ta-IN' }));
await step('answering', () => sarvam.chat([{ role: 'user', content: 'Say hello in Hindi, in three words.' }]));
process.exit(failed ? 1 : 0);
