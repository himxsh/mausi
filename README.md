# Mausi

You know your mother tongue. Now meet her sister.

Mausi is a language teacher built for Sarvam's Year-End Hackathon. It speaks in the learner's own language and teaches them another language by voice. The learner picks both languages in the app.

## What a lesson is like

A lesson looks like a chat and works by voice. Every line is a message you can tap to hear again.

1. You choose the language you speak, the language you want, and where you are: a coffee stall, an auto or a vegetable shop.
2. Mausi teaches you three sentences out loud. Where the two languages share a word, she points it out: Hindi "shakkar kam" is Kannada "sakkare kammi".
3. You repeat each one. If a word gets lost, she plays that word back slowly.
4. You can ask a question in your own language at any point, and then carry on.
5. The stall owner, driver or seller takes over the chat, and you use the sentences on them. If you get stuck, "Show me" says the sentence for you.

Lessons are available between any two of Hindi, Kannada, Tamil, Telugu, Marathi, Bengali, Gujarati, Malayalam, Punjabi, Odia and English.

## Run it

You need Node 22.9 or newer. There is nothing else to install.

```bash
npm start
```

Then open http://localhost:3000. Set `PORT` to use another port.

With no key, Mausi opens in practice mode: buttons stand in for your voice, the voices are your browser's, and only Hindi and English speakers are offered. Nothing is sent to Sarvam.

To use real voices, copy `.env.example` to `.env` and put your key after `SARVAM_API_KEY=`. Git ignores `.env`. Never commit the key.

```bash
npm run check
```

This tries each Sarvam tool once with your key, and uses a small amount of credit.

```bash
npm test
```

The tests need no key.

## Sarvam tools

See [Sarvam's docs](https://docs.sarvam.ai).

| Job | Tool |
|---|---|
| Hear the learner | Saaras v4, called twice at once: set to the new language to check the sentence, and left open to catch a question |
| Speak | Bulbul v3 |
| Answer questions | Sarvam 105B Conversations |
| Teach through languages other than Hindi and English | Mayura translation |

Finished audio and translations are kept in `.cache/`, so a repeated line costs nothing.

## What is not tested yet

- Live Sarvam calls. The tests use a stand-in written from Sarvam's documentation.
- A real voice through a real microphone. The recording code has only been tried with a generated sound, in desktop Chrome, and on no phones.
- Whether speech to text hears a beginner well enough. `PASS` and `WORD_OK` in `lib/judge.js` set how strict Mausi is.
- The sentences. They were drafted with AI, and no native speaker has checked them yet.

Mausi checks that your words were understood. It does not grade your accent.

## How it was made

Built with Claude. The first version was drafted shortly before this repo was created and then committed in parts, so the first commits show the parts, not the order they were written in.
