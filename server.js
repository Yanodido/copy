import express from "express";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import Anthropic from "@anthropic-ai/sdk";
import { TEMPLATES, TONES, SYSTEM_PROMPT, OUTPUT_SCHEMA, catalog } from "./templates.js";

const __dirname = dirname(fileURLToPath(import.meta.url));

const PORT = process.env.PORT || 3000;
const MODEL = process.env.COPY_MODEL || "claude-opus-4-8";
const MAX_VARIATIONS = 6;

// The client reads ANTHROPIC_API_KEY from the environment. We construct it
// lazily so the server still boots (and the UI still loads) without a key —
// the /api/generate route returns a clear, actionable error instead.
let client = null;
function getClient() {
  if (!process.env.ANTHROPIC_API_KEY) return null;
  if (!client) client = new Anthropic();
  return client;
}

const app = express();
app.use(express.json({ limit: "64kb" }));
app.use(express.static(join(__dirname, "public")));

// --- Lightweight in-memory rate limit (per IP): 30 generations / 5 min. ---
const WINDOW_MS = 5 * 60 * 1000;
const LIMIT = 30;
const hits = new Map();
function rateLimited(ip) {
  const now = Date.now();
  const fresh = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  if (fresh.length >= LIMIT) {
    hits.set(ip, fresh);
    return true;
  }
  fresh.push(now);
  hits.set(ip, fresh);
  return false;
}

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, model: MODEL, configured: Boolean(process.env.ANTHROPIC_API_KEY) });
});

app.get("/api/templates", (_req, res) => {
  res.json({ templates: catalog(), tones: TONES, maxVariations: MAX_VARIATIONS });
});

app.post("/api/generate", async (req, res) => {
  const anthropic = getClient();
  if (!anthropic) {
    return res.status(503).json({
      error:
        "No API key configured. Set ANTHROPIC_API_KEY (copy .env.example to .env) and restart the server.",
    });
  }

  if (rateLimited(req.ip)) {
    return res.status(429).json({ error: "Rate limit reached. Give it a minute and try again." });
  }

  const { templateId, subject, audience, keyPoints, tone, count } = req.body ?? {};
  const template = TEMPLATES[templateId];
  if (!template) return res.status(400).json({ error: "Unknown copy type." });
  if (!subject || !subject.trim()) {
    return res.status(400).json({ error: "Tell me what to write about (the product or subject)." });
  }

  const n = Math.min(Math.max(parseInt(count, 10) || 3, 1), MAX_VARIATIONS);
  const chosenTone = TONES.includes(tone) ? tone : TONES[0];
  const userPrompt = template.build(
    { subject: subject.trim(), audience, keyPoints, tone: chosenTone },
    n,
  );

  try {
    // Structured outputs guarantee clean JSON; no thinking keeps it snappy and,
    // since the schema constrains the response, no reasoning leaks into output.
    const response = await anthropic.messages.create({
      model: MODEL,
      max_tokens: 3000,
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: userPrompt }],
      output_config: { format: { type: "json_schema", schema: OUTPUT_SCHEMA } },
    });

    if (response.stop_reason === "refusal") {
      return res.status(422).json({
        error: "That brief was declined by the safety system. Try rephrasing the subject.",
      });
    }

    const text = response.content.find((b) => b.type === "text")?.text ?? "{}";
    const parsed = JSON.parse(text);
    const variations = Array.isArray(parsed.variations) ? parsed.variations : [];
    return res.json({ variations, model: response.model });
  } catch (err) {
    if (err instanceof Anthropic.AuthenticationError) {
      return res.status(401).json({ error: "Invalid API key. Check ANTHROPIC_API_KEY." });
    }
    if (err instanceof Anthropic.RateLimitError) {
      return res.status(429).json({ error: "Anthropic rate limit hit. Wait a moment and retry." });
    }
    console.error("generate failed:", err?.message || err);
    return res.status(500).json({ error: "Generation failed. Please try again." });
  }
});

app.listen(PORT, () => {
  const ready = process.env.ANTHROPIC_API_KEY ? "ready" : "running WITHOUT an API key (UI only)";
  console.log(`Copy is ${ready} on http://localhost:${PORT}  (model: ${MODEL})`);
});
