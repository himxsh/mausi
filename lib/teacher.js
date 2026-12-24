// The lesson itself: what is said, in which order, and how the teacher reacts.
import { ALIASES, COGNATES, LANGUAGES, LINES, PHRASES, SITUATIONS, STALL } from './content.js';
import { judge, words } from './judge.js';

const situationOf = (topic) => Object.keys(SITUATIONS).find((id) => SITUATIONS[id].topics.includes(topic));
export const MAX_TRIES = 3;
const STAND_IN_QUESTION = { 'hi-IN': 'इसका मतलब क्या है?', 'en-IN': 'What does that mean?' };
const SLOW = 0.8;
const SLOWER = 0.65;

export function createTeacher({ sarvam, cache }) {
  const live = Boolean(sarvam);

  // The lines every lesson shares, plus those of one situation. Each is
  // translated once, and only when a lesson needs it.
  async function linesFor(lang, situation) {
    if (LINES[lang]) return LINES[lang];
    const { topics } = SITUATIONS[situation];
    const needed = Object.entries(LINES['en-IN']).filter(([k]) => {
      const [, kind, name] = k.match(/^(hello|scene|finish|lead)_(.+)$/) ?? [];
      return !kind || (kind === 'lead' ? topics.includes(name) : name === situation);
    });
    return Object.fromEntries(await Promise.all(needed.map(async ([k, text]) =>
      [k, await cache.json(`line-${lang}-${text}`, () => sarvam.translate({ text, from: 'en-IN', to: lang }))])));
  }

  // `part` tells the page what a line is for, so it can draw it: the meaning of
  // the sentence, or one side of a pair of shared words.
  const own = (lang, text, part) => ({ who: 'teacher', kind: 'own', lang, text, pace: 1, part });
  const target = (lang, text, pace = SLOW, part) => ({ who: 'teacher', kind: 'target', lang, text, pace, part });
  const stall = (from, to, line) => ({ who: 'stall', kind: 'target', lang: to, text: STALL[to][line], gloss: STALL[from][line], pace: 0.9 });

  function bridge(L, from, to, topic) {
    const shared = (COGNATES[topic] ?? []).filter((c) => c[from] && c[to]);
    return shared.flatMap((c, i) => [
      ...(i === 0 ? [own(from, L.known, 'known')] : []),
      own(from, c[from], 'word-from'), own(from, L.becomes, 'becomes'), target(to, c[to], SLOW, 'word-to'),
    ]);
  }

  async function lesson(from, to, situation) {
    const L = await linesFor(from, situation);
    const { topics, place, speaker, done } = SITUATIONS[situation];
    const phrase = (topic) => ({ ...PHRASES[to][topic], meaning: PHRASES[from][topic].text });
    const teach = topics.map((topic, i) => ({
      id: `teach-${topic}`, kind: 'teach', phrase: phrase(topic),
      say: [
        ...(i === 0 ? [own(from, L[`hello_${situation}`]), own(from, L.how)] : []),
        own(from, L[`lead_${topic}`]), own(from, PHRASES[from][topic].text, 'meaning'),
        own(from, L.here, 'here'), target(to, PHRASES[to][topic].text),
        ...bridge(L, from, to, topic),
        target(to, PHRASES[to][topic].text), own(from, L.now),
      ],
    }));
    const scene = topics.map((topic, i) => ({
      id: `scene-${topic}`, kind: 'scene', phrase: phrase(topic),
      say: [...(i === 0 ? [own(from, L[`scene_${situation}`])] : []), stall(from, to, topic)],
    }));
    return {
      from, to, situation, place, speaker, done, steps: [...teach, ...scene],
      end: [stall(from, to, `${situation}_end`), own(from, L[`finish_${situation}`])],
    };
  }

  // What the teacher says when the learner asked something instead of repeating.
  async function answer({ from, to, topic, question, history }) {
    const p = PHRASES[to][topic];
    const mine = LANGUAGES[from].english, theirs = LANGUAGES[to].english;
    const reply = await sarvam.chat([
      {
        role: 'system',
        content: [
          `You are a warm language teacher on a voice call. The learner speaks ${mine} and is learning ${theirs}.`,
          `Right now you are teaching: ${p.text} (${p.roman || p.text}), which means "${PHRASES[from][topic].text}".`,
          `Answer the learner in spoken ${mine}, in at most two short sentences. Your words are read aloud, so use no lists, brackets, emoji or Latin spellings of ${theirs} words.`,
          `Write every ${theirs} word in its own script between double square brackets, like [[${p.text}]].`,
          `If you are not sure about a fact of ${theirs}, say so. If the learner goes off topic, answer in one short sentence.`,
        ].join('\n'),
      },
      ...history,
      { role: 'user', content: question },
    ]);
    return { reply, say: splitReply(reply, from, to) };
  }

  function splitReply(reply, from, to) {
    return reply.split(/(\[\[.+?\]\])/s).flatMap((part) => {
      const inner = part.match(/^\[\[(.+?)\]\]$/s);
      const text = (inner ? inner[1] : part.replace(/\[\[|\]\]/g, '')).trim();
      if (!/[\p{L}\p{N}]/u.test(text)) return [];
      return [inner ? target(to, text) : own(from, text)];
    });
  }

  // One turn: the learner spoke. Decide what happened and how to react.
  async function turn({ from, to, step, tries, history, audio, type, pretend }) {
    const [kind, topic] = step.split('-');
    const p = PHRASES[to][topic];
    const situation = situationOf(topic);
    const { topics } = SITUATIONS[situation];
    const L = await linesFor(from, situation);
    const heard = live ? await hear({ audio, type, to }) : standIn(pretend, { from, to, topic });

    if (!words(heard.target).length && !words(heard.free).length) {
      return { result: 'unheard', heard: '', next: false, counts: false, say: [own(from, L.unheard)] };
    }

    const verdict = judge(p.text, heard.target, ALIASES[to]);
    if (verdict.pass) {
      const praise = L[`praise_${1 + topics.indexOf(topic)}`];
      return {
        result: 'pass', heard: heard.target, words: verdict.words, next: true, counts: true,
        say: kind === 'teach' ? [own(from, praise)] : [],
      };
    }

    const isQuestion = heard.freeLang === from && from !== to && verdict.score < 0.6 && words(heard.free).length > 0;
    if (isQuestion) {
      const { reply, say } = live
        ? await answer({ from, to, topic, question: heard.free, history })
        : { reply: PHRASES[from][topic].text, say: [own(from, PHRASES[from][topic].text)] };
      return {
        result: 'question', heard: heard.free, next: false, counts: false, say: [...say, own(from, L.back), target(to, p.text)],
        history: [{ role: 'user', content: heard.free }, { role: 'assistant', content: reply }],
      };
    }

    if (tries + 1 >= MAX_TRIES) {
      return {
        result: 'moveon', heard: heard.target, words: verdict.words, next: true, counts: true,
        say: [own(from, L.moveon), target(to, p.text)],
      };
    }

    const missed = verdict.words.filter((w) => !w.ok).map((w) => w.text).join(' ');
    const close = verdict.score >= 0.45 && missed;
    return {
      result: close ? 'almost' : 'retry', heard: heard.target, words: verdict.words, next: false, counts: true,
      say: close
        ? [own(from, L.almost), target(to, missed, SLOWER), own(from, L.whole), target(to, p.text), own(from, L.now)]
        : [own(from, L.retry), target(to, p.text, SLOWER), own(from, L.now)],
    };
  }

  // Listen twice at once: once as the language being learnt, to check the
  // sentence, and once with the language left open, to catch a question.
  async function hear({ audio, type, to }) {
    const [asTarget, open] = await Promise.all([
      sarvam.listen({ audio, type, lang: to, mode: 'verbatim' }),
      sarvam.listen({ audio, type, lang: 'unknown', mode: 'codemix' }),
    ]);
    return { target: asTarget.text, free: open.text, freeLang: open.lang };
  }

  // No API key: pretend to have heard something, so the flow can be tried.
  function standIn(pretend, { from, to, topic }) {
    const text = PHRASES[to][topic].text;
    if (pretend === 'right') return { target: text, free: text, freeLang: to };
    if (pretend === 'almost') {
      const part = text.split(' ').slice(0, -1).join(' ');
      return { target: part, free: part, freeLang: to };
    }
    if (pretend === 'question') return { target: '', free: STAND_IN_QUESTION[from], freeLang: from };
    return { target: '', free: '', freeLang: null };
  }

  return { lesson, turn, live, learnerLanguages: live ? Object.keys(LANGUAGES) : Object.keys(LINES) };
}
