// Did the learner say the sentence? We compare what speech to text heard with
// what we asked for, word by word. This checks that the words were
// understandable. It does not grade accent.

const NUKTA = /[\u093C\u09BC\u0A3C\u0ABC\u0B3C\u0CBC]/g;
const JOINERS = /[\u200B-\u200D\uFEFF]/g;

export const normalise = (s) =>
  s.normalize('NFD').replace(NUKTA, '').normalize('NFC').replace(JOINERS, '')
    .toLowerCase().replace(/[\p{P}\p{S}]/gu, ' ').replace(/\s+/g, ' ').trim();

export const words = (s) => normalise(s).split(' ').filter(Boolean);

export function similarity(a, b) {
  const x = [...a], y = [...b];
  if (!x.length && !y.length) return 1;
  let row = y.map((_, j) => j + 1);
  row.unshift(0);
  for (let i = 1; i <= x.length; i++) {
    const next = [i];
    for (let j = 1; j <= y.length; j++) {
      next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1));
    }
    row = next;
  }
  return 1 - row[y.length] / Math.max(x.length, y.length);
}

// Best in-order match of each expected word to a heard word.
function align(expected, heard) {
  const n = expected.length, m = heard.length;
  const best = Array.from({ length: n + 1 }, () => Array(m + 1).fill(0));
  const sim = expected.map((e) => heard.map((h) => similarity(e, h)));
  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      best[i][j] = Math.max(best[i - 1][j], best[i][j - 1], best[i - 1][j - 1] + sim[i - 1][j - 1]);
    }
  }
  const got = Array(n).fill(0);
  for (let i = n, j = m; i && j;) {
    if (best[i][j] === best[i - 1][j]) i--;
    else if (best[i][j] === best[i][j - 1]) j--;
    else { got[i - 1] = sim[i - 1][j - 1]; i--; j--; }
  }
  return got;
}

const WORD_OK = 0.6;
const PASS = 0.78;

export function judge(expected, heardText, aliases = {}) {
  const map = new Map(Object.entries(aliases).map(([k, v]) => [normalise(k), normalise(v)]));
  const heard = words(heardText).map((w) => map.get(w) ?? w);
  const shown = expected.split(/\s+/).filter((w) => normalise(w));
  const want = shown.map(normalise);

  // Speech to text sometimes joins or splits words, so also compare with no spaces.
  const joined = similarity(want.join(''), heard.join(''));
  const got = joined >= 0.85 ? want.map(() => 1) : align(want, heard);
  const size = want.reduce((n, w) => n + [...w].length, 0);
  const score = Math.max(joined, want.reduce((n, w, i) => n + got[i] * [...w].length, 0) / size);
  const marks = shown.map((text, i) => ({ text, ok: got[i] >= WORD_OK }));
  return { score, words: marks, pass: score >= PASS && marks.every((w) => w.ok) };
}
