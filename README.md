# InboxIQ — AI Message Triage

> Paste any inbound customer message — Claude Opus 4.7 returns structured triage (sentiment, urgency, category, intent, routing, red flags) and drafts a reply. Built with Next.js + Tailwind + Anthropic SDK. Deploys to Vercel.

## Features

- **Smart Triage** — structured output (JSON Schema) with sentiment, urgency, category, intent, recommended routing, SLA, language detection, key points, and red flags for human review
- **Auto Reply Drafter** — streams a polished, on-brand reply with selectable tone (friendly / formal / apologetic) and length
- **Live Activity Feed** — real-time stream of automation events as messages flow through the pipeline
- **Stats bar** — processed count, average AI latency, prompt-cache hit rate, flagged count

## Stack

- Next.js 14 (App Router)
- TypeScript (strict)
- Tailwind CSS
- `@anthropic-ai/sdk` — Claude Opus 4.7 with structured outputs (`output_config.format`) + adaptive thinking + prompt caching
- Lucide icons

## Quick start (local)

```bash
cd inbox-iq
cp .env.example .env.local
# Edit .env.local and set ANTHROPIC_API_KEY

npm install
npm run dev
# Open http://localhost:3000
```

## Deploy to Vercel — 5 clicks

1. Push this folder to a new GitHub repo (e.g. `webamz007/inbox-iq`):
   ```bash
   git init
   git add .
   git commit -m "initial"
   git branch -M main
   git remote add origin https://github.com/webamz007/inbox-iq.git
   git push -u origin main
   ```
2. Go to [vercel.com/new](https://vercel.com/new) → **Import** the repo
3. Framework preset auto-detects **Next.js** — leave defaults
4. **Environment Variables** — add:
   - `ANTHROPIC_API_KEY` = `sk-ant-...`
   - `CLAUDE_MODEL` = `claude-opus-4-7` *(optional, defaults to this)*
5. Click **Deploy**. You get a URL like `inbox-iq.vercel.app`.

## How it adapts to any vertical

The triage prompt and JSON schema in `app/api/triage/route.ts` are vertical-neutral. To specialize:

- **Healthcare** — change category enum to `appointment_request`, `prescription_refill`, `lab_result_query`, etc., and `routeTo` becomes `Reception`, `Dr. <Name>`, `Lab`. The structured-output pattern stays identical.
- **E-commerce** — categories like `order_status`, `return_request`, `size_question`; routes to `Logistics`, `Returns`, `Sizing`.
- **Real estate** — `viewing_request`, `price_inquiry`, `mortgage_question`; routes to specific agents.

## Author

[Saif Ur Rehman](https://linkedin.com/in/miansaif) · miansaif395@gmail.com
