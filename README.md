<p align="center">
  <img src="assets/icon.svg" width="72" alt="">
</p>

<h1 align="center">Yaya</h1>

<p align="center">
  <b>A daily phone call for a parent who lives alone, and a short note for their family.</b><br>
  An AI voice that chats with them for ten minutes, reminds them of their pills and tells you if something changes.
</p>

<p align="center">
  <a href="https://maydamv.github.io/yaya/"><img src="https://img.shields.io/badge/live_demo-maydamv.github.io%2Fyaya-3D5A3A?style=flat-square" alt="Live demo"></a>
  <img src="https://img.shields.io/badge/AI-Claude-B8821A?style=flat-square" alt="Claude">
  <img src="https://img.shields.io/badge/stack-HTML_·_CSS_·_JS_·_Node-1C2620?style=flat-square" alt="Stack">
  <img src="https://img.shields.io/badge/status-class_prototype-C9C4B5?style=flat-square" alt="Status">
</p>

<p align="center">
  <a href="https://maydamv.github.io/yaya/"><img src="docs/readme/web.png" alt="Yaya website: a sample call between Yaya and Carmen plays on the right"></a>
</p>

## The problem

About two million people over 65 live alone in Spain (INE). Their children worry every day: *has she eaten, did she take her pills, is she all right?* They can't call every day, and their parents won't install or learn an app.

Yaya calls the parent on their **usual phone**, every day at the same time, with the **same voice**. It talks about what they like, asks how they slept and what they ate, reminds them of their medication, and sends the family a two-line summary. If something is wrong, the family hears about it that same day.

## Try it

| | |
| --- | --- |
| **Website** | [maydamv.github.io/yaya](https://maydamv.github.io/yaya/) |
| **Sign up** (5 steps, test payment, QR) | [/alta.html](https://maydamv.github.io/yaya/alta.html) |
| **Talk to Yaya** (you play the parent) | [/llamada.html](https://maydamv.github.io/yaya/llamada.html) |
| **Family app** | [/app.html](https://maydamv.github.io/yaya/app.html) |

> Every page is in Spanish and English: use the ES · EN selector at the top, or add `?lang=es|en` to the link. The choice carries over between pages. The family summary is written in the language of the site. Step-by-step test guide: [docs/Yaya-HW2-Prototype.pdf](docs/Yaya-HW2-Prototype.pdf), section 4. Use Chrome or Safari with the sound on: the voices are real.

<p align="center">
  <img src="docs/readme/pantallas.png" alt="Four phone screens: choosing a voice, a test call, the call summary and the week">
</p>
<p align="center"><sub>Screens with sample data.</sub></p>

## How a call works

```mermaid
sequenceDiagram
    participant F as Family (Laura)
    participant Y as Yaya
    participant C as Claude
    participant P as Parent (Carmen)
    F->>Y: Sign up: who, when, topics, pills, voice
    Y->>P: 11:30 · "Hola, Carmen. Soy Elena, de Yaya…"
    loop each turn
        P->>Y: answers by voice
        Y->>C: profile + conversation so far
        C-->>Y: next line, and whether to hang up
        Y->>P: says it with the chosen voice
    end
    Y->>C: full transcript
    C-->>Y: summary: mood, food, pills, quote, alert
    Y->>F: "Carmen is in good spirits, but isn't hungry today."
```

- **Conversation** (`api/conversar.js`): Claude plays the chosen voice, in the chosen language, with what the family told us. Short spoken sentences, one question at a time. It says it is an AI, never gives medical advice and, if the parent mentions a fall or chest pain, tells them to call 112 and flags it.
- **Summary** (`api/resumen.js`): Claude turns the transcript into a structured note (mood, food, each medication, topics, a literal quote, what to ask tomorrow, and an alert level). The schema is enforced with structured outputs.
- **Memory**: the next call gets what to remember from the last three, so Yaya can ask *"how did Lucía's driving test go?"*.
- **Voices** (`api/voz.js`): with an ElevenLabs key (or an Azure AI Speech key), Yaya speaks with natural voices that sound like a person, a man's voice for Antonio and a woman's for Elena, Marta and Rosa, in all five languages. Without it, the page picks the best voice the browser has, always of the right gender, and says which one is playing. Times are read the way people say them ("a las once y media").
- **Email to the family** (`api/aviso.js`): when the call ends, the summary goes to the family by email (Resend). An urgent alert goes in the subject line. Without a Resend key the email is built and shown on screen but not sent.
- **Evals** (`evals/`): 16 test calls with what the summary must get right: falls, chest pain, a scam, confusion, no appetite, forgotten pills, no false alarm for "I nearly died laughing", no made-up facts, and the right language for the family. `npm run evals` scores Claude and prints the cost of one summary; `npm run evals:demo` scores the demo rules (6/16).
- **Demo mode**: without a Claude key (for example on GitHub Pages), the call follows a short script and the summary uses simple rules. The page says which mode it is in.

## What is real and what is simulated

| Real | Simulated, for now |
| --- | --- |
| Sign-up flow with validation | Phone calls: you talk in the browser instead |
| Voices you can hear (ElevenLabs or Azure, or the browser's) and the parent's answers by microphone | Payment: read-only test card, nothing is charged |
| Conversation and summary written by Claude, when the server has a key | Without Supabase keys, data lives only in your browser (`localStorage`) |
| QR that opens the family app with the sign-up data | WhatsApp and push notifications (email is real) |
| Family app with every test call, its summary and transcript | The sample week in the app |

## Run it locally

```bash
npm install
export GEMINI_API_KEY=...             # optional: calls with Gemini (free tier). Or ANTHROPIC_API_KEY for Claude.
                                      # Without either, calls run in demo mode
export ELEVENLABS_API_KEY=...          # optional: natural voices (ElevenLabs)
export SUPABASE_URL=https://xxxx.supabase.co   # optional: accounts with Google sign-in
export SUPABASE_ANON_KEY=...                   # (run supabase/schema.sql in the project first)
export RESEND_API_KEY=re_...           # optional: send the summary email (otherwise it is only shown)
npm run dev
```

Open http://localhost:4173. The same server serves the pages and the `/api` functions.

Evals of the summary:

```bash
npm run evals:demo   # demo rules, no key needed
npm run evals        # the real model: needs GEMINI_API_KEY (free) or ANTHROPIC_API_KEY, 16 requests
```

## Deploy

- **GitHub Pages** serves the static site (demo mode). It is what the live link above uses.
- **Vercel** runs the site and the `/api` functions with no changes: import the repository, add `GEMINI_API_KEY` (or `ANTHROPIC_API_KEY`; and optionally `ELEVENLABS_API_KEY`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `RESEND_API_KEY` and `AVISO_FROM`) as environment variables, deploy. Calls then use Gemini or Claude, ElevenLabs voices, Google sign-in with data saved in Supabase, and real emails. The step-by-step guide, in Spanish, is in [docs/PUESTA-EN-MARCHA.md](docs/PUESTA-EN-MARCHA.md). With Resend's test sender (`onboarding@resend.dev`) emails only reach the address of the Resend account; to email anyone, verify a domain and set `AVISO_FROM`. Azure's free tier covers 500,000 characters a month.

## Project structure

```
index.html          website
alta.html           sign-up: 5 steps, plan and test payment, QR
llamada.html        test call: voice in, voice out, summary
app.html            family app: week, calls, alerts, settings
assets/yaya.js      shared state, voices, demo script
assets/base.css     design tokens and components
api/                serverless functions (Vercel): conversar, resumen, voz, aviso
evals/              test calls for the summary, runner, results
lib/yaya-ai.mjs     prompts, schemas and Claude calls
lib/voz.mjs         natural voices (ElevenLabs, or Azure AI Speech)
assets/cuenta.js    account: Google sign-in and cloud save (Supabase)
supabase/schema.sql the table and its access rules
lib/email.mjs       the family email (Resend)
dev/servidor.mjs    local server for pages + /api
vercel.json         tells Vercel: static pages + functions in /api
docs/               HW2 deliverable (PDF) and Paper designs
```

## Roadmap

- [x] Website, sign-up and family app
- [x] Test call with Claude, voice in and out, structured summary
- [ ] Real phone calls at the scheduled time (telephony API + speech-to-text)
- [x] Accounts with Google sign-in and a database (Supabase), so the family sees calls from any device
- [ ] Real payments in test mode
- [x] Email summary after each call, urgent alert in the subject
- [ ] WhatsApp summary and urgent alerts
- [ ] Own voices, the same every day, in Spanish, Catalan, Galician, Basque and English

## Privacy and safety

This is a class prototype. Don't enter real health data. In the browser version everything stays on your device except the conversation and profile sent to Claude to produce each reply and the summary. Yaya always says it is an AI, the parent can say no and stop the calls, and the family only sees what the parent agreed to share.

---

<sub>Made by Mayda Morales Viera for the Technical Product Management course, December 2026. Designs in Paper · HW2 deliverable in <a href="docs/Yaya-HW2-Prototype.pdf">docs/</a>.</sub>
