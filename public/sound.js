// Playing lines, and recording the learner.
const pause = (ms) => new Promise((r) => setTimeout(r, ms));

let context, stream;
let stopPlaying = null;
let stopRecording = null;

// Must be called from a tap, or the browser keeps sound off.
export async function openMic() {
  context ??= new AudioContext();
  await context.resume();
  stream ??= await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
}
export function closeMic() {
  stopRecording?.(false);
  stream?.getTracks().forEach((t) => t.stop());
  stream = null;
}

export function hush() {
  stopPlaying?.();
  stopPlaying = null;
}

// Missing audio is not fatal: the browser's own voice or the text stands in.
export const fetchSound = (id) => fetch(`/api/audio/${id}`)
  .then((r) => (r.status === 200 ? r.arrayBuffer() : null)).catch(() => null);

// Plays bytes, or reads the text with the browser's voice when there are none.
// `began` is told how long it will take, in ms.
export async function play(bytes, { text, lang, slow }, began) {
  const buffer = bytes && context && await context.decodeAudioData(bytes.slice(0)).catch(() => null);
  await new Promise((done) => {
    if (buffer) {
      const node = context.createBufferSource();
      node.buffer = buffer;
      node.connect(context.destination);
      node.onended = done;
      stopPlaying = () => { node.onended = null; node.stop(); done(); };
      node.start();
      began?.(buffer.duration * 1000);
      return;
    }
    const readable = 600 + text.length * 45;
    const synth = window.speechSynthesis;
    const voice = synth?.getVoices().find((v) => v.lang.replace('_', '-') === lang);
    const timer = setTimeout(done, voice ? readable * 4 : readable);
    const finish = () => { clearTimeout(timer); done(); };
    stopPlaying = () => { synth?.cancel(); finish(); };
    if (voice) {
      const u = new SpeechSynthesisUtterance(text);
      u.voice = voice; u.lang = lang; u.rate = slow ? 0.8 : 1;
      u.onend = u.onerror = finish;
      synth.speak(u);
    }
    began?.(readable);
  });
  stopPlaying = null;
  await pause(120);
}

const SILENCE_MS = 1300, LONGEST_MS = 15000, NOTHING_MS = 8000, LOUD = 0.02;

export const recording = () => Boolean(stopRecording);
export const finishRecording = () => stopRecording?.(true);
export const dropRecording = () => stopRecording?.(false);

// Records until the learner stops talking. Resolves to { audio, levels, ms },
// to 'silence' if nothing was said, or to null if it was dropped.
export function record(onLevel) {
  return new Promise((resolve) => {
    const type = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus'].find((t) => MediaRecorder.isTypeSupported(t));
    const recorder = new MediaRecorder(stream, type ? { mimeType: type } : undefined);
    const chunks = [], levels = [];
    const source = context.createMediaStreamSource(stream);
    const meter = context.createAnalyser();
    const wave = new Float32Array(meter.fftSize);
    source.connect(meter);

    const began = performance.now();
    let spokeAt = 0, firstLoud = 0, keep = true;
    const timer = setInterval(() => {
      meter.getFloatTimeDomainData(wave);
      const level = Math.sqrt(wave.reduce((n, v) => n + v * v, 0) / wave.length);
      const now = performance.now();
      const shown = Math.min(1, level * 6);
      onLevel(shown);
      if (level > LOUD) { spokeAt = now; firstLoud ||= now; }
      if (firstLoud) levels.push(shown);
      if ((spokeAt && now - spokeAt > SILENCE_MS) || now - began > LONGEST_MS || (!spokeAt && now - began > NOTHING_MS)) stopRecording?.(true);
    }, 80);

    recorder.ondataavailable = (e) => chunks.push(e.data);
    recorder.onstop = () => {
      if (!keep) return resolve(null);
      if (!spokeAt) return resolve('silence');
      resolve({ audio: new Blob(chunks, { type: recorder.mimeType }), levels, ms: performance.now() - firstLoud });
    };
    stopRecording = (wanted) => {
      keep = wanted;
      stopRecording = null;
      clearInterval(timer);
      source.disconnect();
      recorder.stop();
    };
    recorder.start();
  });
}
