# Copy

**An AI copywriting studio.** Give it a one-line brief — a product, an audience, a tone — and it returns ready-to-ship marketing copy: ads, cold emails, product descriptions, landing-page heroes, taglines, and more. Built on the Claude API.

This is a real, runnable MVP, not a mockup. It's also the starting point for a business in a category that has already produced near-billion-dollar companies (Jasper, Copy.ai). The honest version of "make a billion-dollar business" is: ship a genuinely useful product in a proven market, then earn the rest. This is the product.

---

## Run it

Requires **Node 22+** and an [Anthropic API key](https://console.anthropic.com/).

```bash
npm install
cp .env.example .env        # then paste your ANTHROPIC_API_KEY into .env
npm start                   # http://localhost:3000
```

The UI loads even without a key (so you can see it), but generation needs `ANTHROPIC_API_KEY` set. You can also export it instead of using a `.env` file:

```bash
ANTHROPIC_API_KEY=sk-ant-... npm start
```

`npm run dev` runs with `--watch` for auto-reload during development.

---

## What's inside

| File | Role |
|------|------|
| `server.js` | Express server: serves the UI, exposes `/api/generate`, `/api/templates`, `/api/health`. |
| `templates.js` | The eight copy types, their prompts, and the structured-output schema. Add a copy type by adding one entry. |
| `public/` | The single-page UI (no build step). |

**How generation works.** Each copy type contributes a system persona and a prompt builder. The server combines the brief with the chosen template and calls Claude (`claude-opus-4-8` by default) with [structured outputs](https://platform.claude.com/docs/en/build-with-claude/structured-outputs) — `output_config.format` with a JSON schema — so every response is a clean `{ variations: [{ headline, body }] }` array with no parsing guesswork. Thinking is left off for low latency; the schema constrains the output, so nothing leaks.

Swap the model with `COPY_MODEL` (e.g. `claude-haiku-4-5` for cheaper/faster, `claude-sonnet-4-6` for a middle tier).

---

## The business thesis (honest version)

**Market.** AI copywriting is a validated category — Jasper and Copy.ai both scaled to nine-figure valuations on essentially this product. Every e-commerce store, agency, and SMB needs a continuous stream of on-brand copy, and writing it is slow and expensive. The wedge here: better defaults (no marketing clichés, tone fidelity, multiple angles per generation) and a frictionless brief-to-copy loop.

**Model.** Freemium SaaS. Free tier with a daily generation cap; paid tiers ($20–$60/mo) for higher limits, brand voice memory, team seats, and integrations (Shopify, HubSpot, Ads). Per-seat plus usage scales revenue with value delivered.

**Where the moat actually comes from** (none of it is the model — anyone can call the same API):
- **Brand voice memory** — learn each customer's voice from their existing copy and past edits, so output gets more on-brand over time. Switching cost grows with every edit.
- **Workflow lock-in** — publish straight to the channels customers already use (ad platforms, CMS, email tools).
- **Proprietary feedback loop** — which variations get shipped/edited is training signal competitors don't have.

**Honest path to scale.** A billion-dollar outcome is years of distribution, retention, and execution — not a code drop. What this repo gives you is the credible v1: a working product in a proven market with clear next steps. The roadmap below is the order I'd build them in.

---

## Roadmap

- [ ] Accounts + persisted brand voice profiles
- [ ] Streaming responses (`messages.stream`) for instant first-token feel
- [ ] Inline editing + regenerate-from-edit (this is the feedback-loop moat)
- [ ] Usage metering, Stripe billing, and tiered limits
- [ ] Channel integrations: Shopify product copy, HubSpot/Mailchimp email, Google/Meta ads
- [ ] Bulk mode: a CSV of products → a CSV of copy
- [ ] Prompt-cache the shared system prompt to cut per-request cost

## License

MIT — do something great with it.
