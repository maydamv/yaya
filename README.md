# Yaya

A daily phone call for a parent who lives alone, and a short summary for their family.

This is a class prototype (Technical Product Management, HW2). It makes no real phone calls and charges nothing.

## What is here

| File | What it is |
| --- | --- |
| `index.html` | Website: what Yaya does, a sample call, voices, price |
| `alta.html` | Sign-up: who to call, topics, language and voice, consent, test payment, QR |
| `app.html` | Family app: week summary, alert, calls, settings |
| `assets/` | Shared styles (`base.css`) and logic (`yaya.js`) |
| `docs/` | HW2 deliverable (PDF and its source) and the screen designs |

## Run it

No build step. Serve the folder and open it:

```bash
python3 -m http.server 4173
```

Then go to http://localhost:4173.

## How it works

- Plain HTML, CSS and JavaScript.
- What you enter is kept in the browser (`localStorage`); nothing is sent to a server.
- Voices use the browser's Web Speech API, so they sound best in Chrome or Safari. The real product would use its own voices.
- The QR on the last sign-up step opens `app.html` with the data in the URL fragment.
- The payment step shows a read-only test card.
