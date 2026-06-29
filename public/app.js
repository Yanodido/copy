const $ = (sel) => document.querySelector(sel);

const state = { templateId: null, maxVariations: 6 };

async function boot() {
  // Surface whether the server has an API key configured.
  try {
    const health = await fetch("/api/health").then((r) => r.json());
    if (!health.configured) {
      const s = $("#status");
      s.hidden = false;
      s.classList.add("warn");
      s.textContent = "Demo mode — no API key set on the server";
    }
  } catch {
    /* non-fatal */
  }

  const { templates, tones, maxVariations } = await fetch("/api/templates").then((r) => r.json());
  state.maxVariations = maxVariations;

  // Copy-type chips.
  const types = $("#types");
  templates.forEach((t, i) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "type-chip" + (i === 0 ? " active" : "");
    btn.dataset.id = t.id;
    btn.setAttribute("role", "radio");
    btn.setAttribute("aria-checked", i === 0 ? "true" : "false");
    btn.innerHTML = `<strong>${t.label}</strong><small>${t.tagline}</small>`;
    btn.addEventListener("click", () => selectType(t.id));
    types.appendChild(btn);
  });
  state.templateId = templates[0]?.id ?? null;

  // Tone select.
  const tone = $("#tone");
  tones.forEach((t) => tone.append(new Option(t, t)));

  // Variations select.
  const count = $("#count");
  for (let i = 1; i <= maxVariations; i++) count.append(new Option(String(i), String(i)));
  count.value = "3";

  $("#brief-form").addEventListener("submit", onSubmit);
}

function selectType(id) {
  state.templateId = id;
  document.querySelectorAll(".type-chip").forEach((c) => {
    const active = c.dataset.id === id;
    c.classList.toggle("active", active);
    c.setAttribute("aria-checked", active ? "true" : "false");
  });
}

function showSkeletons(n) {
  $("#placeholder").hidden = true;
  const list = $("#results");
  list.hidden = false;
  list.innerHTML = "";
  for (let i = 0; i < n; i++) {
    const sk = document.createElement("div");
    sk.className = "skeleton";
    list.appendChild(sk);
  }
}

function showError(msg) {
  $("#placeholder").hidden = true;
  const list = $("#results");
  list.hidden = false;
  list.innerHTML = `<div class="banner error">${msg}</div>`;
}

function render(variations) {
  const list = $("#results");
  list.innerHTML = "";
  if (!variations.length) {
    showError("No variations came back. Try again with a clearer brief.");
    return;
  }
  variations.forEach((v) => {
    const card = document.createElement("div");
    card.className = "card";

    const head = document.createElement("div");
    head.className = "card-head";
    const h = document.createElement("h3");
    h.className = "headline";
    h.textContent = v.headline || "";
    const copyBtn = document.createElement("button");
    copyBtn.className = "copy-btn";
    copyBtn.textContent = "Copy";
    const full = [v.headline, v.body].filter(Boolean).join("\n\n");
    copyBtn.addEventListener("click", async () => {
      await navigator.clipboard.writeText(full);
      copyBtn.textContent = "Copied";
      copyBtn.classList.add("copied");
      setTimeout(() => {
        copyBtn.textContent = "Copy";
        copyBtn.classList.remove("copied");
      }, 1400);
    });
    head.append(h, copyBtn);

    const body = document.createElement("p");
    body.className = "body";
    body.textContent = v.body || "";

    card.append(head, body);
    list.appendChild(card);
  });
}

async function onSubmit(e) {
  e.preventDefault();
  const btn = $("#generate");
  const count = parseInt($("#count").value, 10);

  const payload = {
    templateId: state.templateId,
    subject: $("#subject").value,
    audience: $("#audience").value,
    keyPoints: $("#keyPoints").value,
    tone: $("#tone").value,
    count,
  };

  if (!payload.subject.trim()) {
    $("#subject").focus();
    return;
  }

  btn.disabled = true;
  btn.textContent = "Writing…";
  showSkeletons(count);

  try {
    const res = await fetch("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      showError(data.error || "Something went wrong.");
    } else {
      render(data.variations || []);
    }
  } catch {
    showError("Network error. Is the server running?");
  } finally {
    btn.disabled = false;
    btn.textContent = "Generate copy";
  }
}

boot();
