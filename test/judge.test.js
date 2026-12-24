import test from 'node:test';
import assert from 'node:assert/strict';
import { judge } from '../lib/judge.js';
import { ALIASES, COGNATES, LANGUAGES, PHRASES, STALL } from '../lib/content.js';
import { normalise } from '../lib/judge.js';

const kn = (heard, topic = 'coffee') => judge(PHRASES['kn-IN'][topic].text, heard, ALIASES['kn-IN']);

test('the exact sentence passes in every language', () => {
  for (const code of Object.keys(LANGUAGES)) {
    for (const { text } of Object.values(PHRASES[code])) assert.ok(judge(text, text, ALIASES[code]).pass, text);
  }
});
test('Latin loanwords, digits, punctuation and joined words still pass', () => {
  for (const heard of ['ಒಂದು coffee ಕೊಡಿ', '1 ಕಾಫಿ ಕೊಡಿ.', 'ಒಂದು ಕಾಫಿಕೊಡಿ', 'ಆ ಒಂದು ಕಾಫಿ ಕೊಡಿ']) assert.ok(kn(heard).pass, heard);
});
test('spelling with or without the nukta dot is the same word', () => {
  assert.ok(judge('एक कॉफ़ी दीजिए', 'एक कॉफी दीजिए').pass);
});
test('a missing word is named and does not pass', () => {
  const v = kn('ಒಂದು ಕಾಫಿ');
  assert.equal(v.pass, false);
  assert.deepEqual(v.words.map((w) => w.ok), [true, true, false]);
});
test('a different sentence and silence do not pass', () => {
  assert.ok(kn(PHRASES['kn-IN'].price.text).score < 0.45);
  assert.equal(kn('').score, 0);
});
test('no two sentences in one language can be mistaken for each other', () => {
  for (const code of Object.keys(LANGUAGES)) {
    const all = Object.values(PHRASES[code]).map((p) => p.text);
    for (const a of all) for (const b of all) if (a !== b) assert.equal(judge(a, b, ALIASES[code]).pass, false, `${a} / ${b}`);
  }
});
test('every language has all its content, and shared words appear in its sentences', () => {
  for (const code of Object.keys(LANGUAGES)) {
    for (const t of ['coffee', 'sugar', 'price']) assert.ok(PHRASES[code][t].text && STALL[code][t]);
    assert.ok(STALL[code].end && ALIASES[code]);
  }
  for (const [topic, list] of Object.entries(COGNATES)) {
    for (const c of list) for (const [code, word] of Object.entries(c)) {
      assert.ok(normalise(PHRASES[code][topic].text).includes(normalise(word)), `${code} ${word}`);
    }
  }
});
