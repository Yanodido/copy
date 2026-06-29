// Copy templates. Each template defines the form the UI renders and the
// instructions that shape Claude's output for that copy type.
//
// A template is intentionally small: a system persona, a builder that turns
// the user's brief into a task prompt, and the shape of one variation. The
// server is generic over these — adding a new copy type is just a new entry.

/** Tone options shared across every template. */
export const TONES = [
  "Punchy & bold",
  "Warm & friendly",
  "Professional & polished",
  "Playful & witty",
  "Luxury & refined",
  "Urgent & direct",
  "Empathetic & reassuring",
  "Technical & precise",
];

const BASE_SYSTEM = `You are a world-class direct-response copywriter. You write copy that is specific, vivid, and free of filler. You never use hollow marketing clichés ("revolutionary", "game-changing", "unlock", "elevate", "in today's fast-paced world"), never invent facts, statistics, or testimonials, and never use em-dashes as a crutch. You lead with the reader's benefit, you respect the requested tone exactly, and you make every word earn its place.`;

/**
 * Build the shared brief block that every template prepends to its task.
 * @param {Record<string, string>} input
 */
function brief(input) {
  const lines = [`Product / subject: ${input.subject}`];
  if (input.audience?.trim()) lines.push(`Target audience: ${input.audience.trim()}`);
  if (input.keyPoints?.trim()) lines.push(`Key points to weave in:\n${input.keyPoints.trim()}`);
  lines.push(`Tone: ${input.tone}`);
  return lines.join("\n");
}

/** @typedef {{ id: string, label: string, tagline: string, fields: object, build: (input: object, count: number) => string }} Template */

/** @type {Record<string, Template>} */
export const TEMPLATES = {
  facebook_ad: {
    id: "facebook_ad",
    label: "Facebook / Instagram Ad",
    tagline: "Scroll-stopping social ads with a hook and a CTA.",
    build: (input, count) =>
      `${brief(input)}\n\nWrite ${count} distinct Facebook/Instagram ad variation(s). For each, the "headline" is a short scroll-stopping hook (max 8 words) and the "body" is 2-4 punchy sentences that build desire and end with a clear call to action. Vary the angle across variations (e.g. problem-first, benefit-first, social-proof, curiosity).`,
  },
  google_ad: {
    id: "google_ad",
    label: "Google Search Ad",
    tagline: "High-intent search ads built for clicks.",
    build: (input, count) =>
      `${brief(input)}\n\nWrite ${count} Google Search ad variation(s). For each, "headline" must be a single headline under 30 characters, and "body" must contain a description line under 90 characters. Front-load the keyword and the value proposition. Be concrete; avoid vague superlatives.`,
  },
  product_description: {
    id: "product_description",
    label: "Product Description",
    tagline: "E-commerce copy that sells the outcome.",
    build: (input, count) =>
      `${brief(input)}\n\nWrite ${count} product description variation(s). For each, "headline" is a benefit-driven product title and "body" is 3-5 sentences that paint the outcome of owning it, address one likely objection, and close with desire. Sell the transformation, not the spec sheet.`,
  },
  cold_email: {
    id: "cold_email",
    label: "Cold Outreach Email",
    tagline: "B2B emails that earn a reply, not the trash.",
    build: (input, count) =>
      `${brief(input)}\n\nWrite ${count} cold outreach email variation(s). For each, "headline" is the subject line (under 50 chars, no spammy punctuation) and "body" is a short email of 60-90 words: a personalised-feeling opener, one crisp value statement, and a low-friction ask (e.g. a 15-minute call). No "I hope this email finds you well".`,
  },
  landing_hero: {
    id: "landing_hero",
    label: "Landing Page Hero",
    tagline: "The headline + subhead that converts the fold.",
    build: (input, count) =>
      `${brief(input)}\n\nWrite ${count} landing-page hero variation(s). For each, "headline" is a bold value proposition (max 10 words) and "body" is a single supporting subheadline (max 25 words) that clarifies what it is, who it's for, and why it's better. Make the headline impossible to misread.`,
  },
  blog_intro: {
    id: "blog_intro",
    label: "Blog Post Intro",
    tagline: "Openers that make people keep reading.",
    build: (input, count) =>
      `${brief(input)}\n\nWrite ${count} blog post introduction variation(s). For each, "headline" is a compelling article title and "body" is an opening paragraph (3-5 sentences) that hooks with a tension, stakes, or surprising claim, then promises what the reader will get. No "in this article we will".`,
  },
  social_post: {
    id: "social_post",
    label: "Social Post (X / LinkedIn)",
    tagline: "Native posts built to stop the scroll and spark replies.",
    build: (input, count) =>
      `${brief(input)}\n\nWrite ${count} social media post variation(s). For each, "headline" is the opening line that must work as a standalone hook, and "body" is the rest of the post (under 60 words), written to feel native to the platform and to invite engagement. No hashtag spam — at most two relevant tags.`,
  },
  taglines: {
    id: "taglines",
    label: "Taglines & Slogans",
    tagline: "Memorable one-liners that stick to the brand.",
    build: (input, count) =>
      `${brief(input)}\n\nWrite ${count} tagline/slogan variation(s). For each, "headline" is the tagline itself (max 7 words, memorable and rhythmic) and "body" is one sentence explaining the idea behind it. Aim for lines a brand would be proud to put on a billboard.`,
  },
};

export const SYSTEM_PROMPT = BASE_SYSTEM;

/** JSON schema for the structured response — an array of {headline, body}. */
export const OUTPUT_SCHEMA = {
  type: "object",
  properties: {
    variations: {
      type: "array",
      description: "The generated copy variations.",
      items: {
        type: "object",
        properties: {
          headline: { type: "string", description: "Headline, subject line, title, or hook." },
          body: { type: "string", description: "The supporting body copy." },
        },
        required: ["headline", "body"],
        additionalProperties: false,
      },
    },
  },
  required: ["variations"],
  additionalProperties: false,
};

/** Public, UI-facing catalog (no prompt internals). */
export function catalog() {
  return Object.values(TEMPLATES).map((t) => ({
    id: t.id,
    label: t.label,
    tagline: t.tagline,
  }));
}
