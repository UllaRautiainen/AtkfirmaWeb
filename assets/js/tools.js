window.UI = (function () {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  let toastTimer;
  function toast(msg) {
    const el = $("#toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2200);
  }

  async function copy(text) {
    if (!text.trim()) return toast("Ei kopioitavaa 🌑");
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    toast("Kopioitu leikepöydälle ✨");
  }

  return { $, $$, escapeHtml, toast, copy };
})();

window.Tools = (function () {
  const { $, $$, escapeHtml, copy } = window.UI;
  const data = window.AIData;
  const fmtNum = (n, d = 0) => n.toLocaleString("fi-FI", { minimumFractionDigits: d, maximumFractionDigits: d });

  /* ---------- Kehotekirjasto ---------- */
  function initLibrary() {
    const cats = ["Kaikki", ...new Set(data.prompts.map((p) => p.cat))];
    let activeCat = "Kaikki";
    const catBox = $("#lib-cats");
    const list = $("#lib-list");
    const search = $("#lib-search");

    catBox.innerHTML = cats
      .map((c) => `<button type="button" class="chip" aria-pressed="${c === activeCat}" data-cat="${escapeHtml(c)}">${escapeHtml(c)}</button>`)
      .join("");

    function render() {
      const q = search.value.trim().toLowerCase();
      const items = data.prompts
        .map((p, i) => ({ ...p, i }))
        .filter((p) => activeCat === "Kaikki" || p.cat === activeCat)
        .filter((p) => !q || (p.title + " " + p.text + " " + p.cat).toLowerCase().includes(q));
      list.innerHTML = items.length
        ? items
            .map(
              (p) => `
          <div class="prompt-card">
            <span class="cat">${escapeHtml(p.cat)}</span>
            <h4>${escapeHtml(p.title)}</h4>
            <pre>${escapeHtml(p.text)}</pre>
            <div class="actions">
              <button class="btn btn-primary" data-lib-copy="${p.i}">Kopioi</button>
              <button class="btn btn-ghost" data-lib-chat="${p.i}">Avaa chatissa</button>
            </div>
          </div>`
            )
            .join("")
        : `<p class="empty">Ei osumia tästä galaksista 🔭</p>`;
    }

    catBox.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-cat]");
      if (!btn) return;
      activeCat = btn.dataset.cat;
      $$("[data-cat]", catBox).forEach((b) => b.setAttribute("aria-pressed", b === btn));
      render();
    });
    search.addEventListener("input", render);
    list.addEventListener("click", (e) => {
      const c = e.target.closest("[data-lib-copy]");
      const ch = e.target.closest("[data-lib-chat]");
      if (c) copy(data.prompts[c.dataset.libCopy].text);
      if (ch) window.App.sendToChat(data.prompts[ch.dataset.libChat].text);
    });
    render();
  }

  /* ---------- Kehoterakentaja ---------- */
  function buildPrompt(v) {
    const parts = [];
    if (v.role) parts.push(`Toimi roolissa: ${v.role}.`);
    if (v.task) parts.push(`\nTehtävä:\n${v.task}`);
    if (v.context) parts.push(`\nKonteksti:\n${v.context}`);
    const req = [];
    if (v.format) req.push(`Muoto: ${v.format}`);
    if (v.tone) req.push(`Sävy: ${v.tone}`);
    if (v.length) req.push(`Pituus: ${v.length}`);
    if (v.lang) req.push(`Kieli: ${v.lang}`);
    if (v.extra) req.push(v.extra);
    if (v.steps) req.push("Perustele päättelysi vaihe vaiheelta ennen lopullista vastausta.");
    if (v.ask) req.push("Jos jokin on epäselvää, kysy tarkentavia kysymyksiä ennen vastaamista.");
    if (req.length) parts.push(`\nVaatimukset:\n${req.map((r) => "- " + r).join("\n")}`);
    return parts.join("\n").trim();
  }

  function scorePrompt(v) {
    let s = 0;
    if (v.task) s += v.task.length > 40 ? 3 : 2;
    if (v.role) s += 1;
    if (v.context) s += 2;
    if (v.format) s += 1;
    if (v.tone || v.length) s += 1;
    if (v.extra) s += 1;
    if (!v.task) return { label: "Laatu: lisää tehtävä", cls: "" };
    if (s >= 7) return { label: "Laatu: ⭐⭐⭐ erinomainen", cls: "good" };
    if (s >= 4) return { label: "Laatu: ⭐⭐ hyvä", cls: "mid" };
    return { label: "Laatu: ⭐ perus", cls: "" };
  }

  function initBuilder() {
    const form = $("#builder-form");
    const out = $("#builder-output");
    const badge = $("#builder-quality");

    function values() {
      const fd = new FormData(form);
      const v = {};
      for (const [k, val] of fd.entries()) v[k] = String(val).trim();
      v.ask = form.ask.checked;
      v.steps = form.steps.checked;
      return v;
    }
    function update() {
      const v = values();
      const text = buildPrompt(v);
      out.textContent = v.task || v.role || v.context ? text : "Kehote ilmestyy tähän, kun aloitat kirjoittamisen… 🛰️";
      const q = scorePrompt(v);
      badge.textContent = q.label;
      badge.className = "badge " + q.cls;
    }
    form.addEventListener("input", update);
    form.addEventListener("change", update);
    $("#builder-reset").addEventListener("click", () => {
      form.reset();
      update();
    });
    $("#builder-to-chat").addEventListener("click", () => {
      const v = values();
      if (!v.task) return window.UI.toast("Kirjoita ensin tehtävä 🛠️");
      window.App.sendToChat(buildPrompt(v));
    });
    update();
  }

  /* ---------- Token-laskuri ---------- */
  function initTokens() {
    const el = (id) => $("#tok-" + id);
    const modelSel = el("model");
    modelSel.innerHTML = data.models.map((m, i) => `<option value="${i}">${escapeHtml(m.name)}</option>`).join("");

    function applyModel() {
      const m = data.models[modelSel.value];
      el("pin").value = m.in;
      el("pout").value = m.out;
      calc();
    }

    function calc() {
      const text = el("input").value;
      const chars = text.length;
      const words = (text.trim().match(/\S+/g) || []).length;
      const ratio = parseFloat(el("lang").value);
      const tokIn = chars ? Math.ceil(chars / ratio) : 0;
      const tokOut = Math.max(0, parseInt(el("output").value, 10) || 0);
      const pin = Math.max(0, parseFloat(el("pin").value) || 0);
      const pout = Math.max(0, parseFloat(el("pout").value) || 0);
      const daily = Math.max(0, parseInt(el("daily").value, 10) || 0);
      const cost = (tokIn * pin + tokOut * pout) / 1e6;
      const ctx = data.models[modelSel.value].ctx;
      const total = tokIn + tokOut;

      el("chars").textContent = fmtNum(chars);
      el("words").textContent = fmtNum(words);
      el("in").textContent = fmtNum(tokIn);
      el("total").textContent = fmtNum(total);
      el("cost").textContent = fmtNum(cost, 4) + " $";
      el("month").textContent = fmtNum(cost * daily * 30, 2) + " $";
      const pct = Math.min(100, (total / ctx) * 100);
      el("meter").style.width = pct + "%";
      el("ctx").textContent = `${fmtNum(total)} / ${fmtNum(ctx)} tokenia (${fmtNum(pct, 1)} %)`;
    }

    modelSel.addEventListener("change", applyModel);
    ["input", "lang", "output", "pin", "pout", "daily"].forEach((id) => el(id).addEventListener("input", calc));
    el("lang").addEventListener("change", calc);
    applyModel();
  }

  /* ---------- Anonymisoija ---------- */
  const HETU_CHARS = "0123456789ABCDEFHJKLMNPRSTUVWXY";
  const validators = {
    hetu(m) {
      const num = parseInt(m.slice(0, 6) + m.slice(7, 10), 10);
      return HETU_CHARS[num % 31] === m[10].toUpperCase();
    },
    ytunnus(m) {
      const w = [7, 9, 10, 5, 8, 4, 2];
      const sum = m.slice(0, 7).split("").reduce((a, d, i) => a + d * w[i], 0);
      const r = sum % 11;
      if (r === 1) return false;
      return (r === 0 ? 0 : 11 - r) === parseInt(m[8], 10);
    },
    iban(m) {
      const s = m.replace(/\s/g, "");
      const re = (s.slice(4) + s.slice(0, 4)).replace(/[A-Z]/g, (c) => c.charCodeAt(0) - 55);
      let rem = 0;
      for (const ch of re) rem = (rem * 10 + Number(ch)) % 97;
      return rem === 1;
    },
    card(m) {
      const digits = m.replace(/\D/g, "");
      if (digits.length < 13 || digits.length > 19) return false;
      let sum = 0;
      for (let i = 0; i < digits.length; i++) {
        let d = Number(digits[digits.length - 1 - i]);
        if (i % 2 === 1) {
          d *= 2;
          if (d > 9) d -= 9;
        }
        sum += d;
      }
      return sum % 10 === 0;
    },
  };

  const PATTERNS = [
    { key: "email", label: "SÄHKÖPOSTI", name: "Sähköpostit", re: /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g },
    { key: "iban", label: "IBAN", name: "IBAN", re: /\b[A-Z]{2}\d{2}(?: ?[A-Z0-9]{4}){2,7}(?: ?[A-Z0-9]{1,4})?\b/g, validate: validators.iban },
    { key: "hetu", label: "HETU", name: "Henkilötunnukset", re: /\b\d{6}[-+A-FU-Y]\d{3}[0-9A-Y]\b/gi, validate: validators.hetu },
    { key: "ytunnus", label: "Y-TUNNUS", name: "Y-tunnukset", re: /\b\d{7}-\d\b/g, validate: validators.ytunnus },
    { key: "card", label: "KORTTI", name: "Maksukortit", re: /\b(?:\d[ -]?){12,18}\d\b/g, validate: validators.card },
    { key: "ip", label: "IP", name: "IP-osoitteet", re: /\b(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)\b/g },
    { key: "phone", label: "PUHELIN", name: "Puhelinnumerot", re: /(?:\+358|\b0)[ -]?\d{1,3}(?:[ -]?\d){5,8}\b/g },
  ];

  function escapeRegex(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function anonymize(text, enabled, names) {
    const map = new Map();
    const counters = {};
    const placeholderFor = (label, value) => {
      const k = label + "|" + value.toLowerCase();
      if (!map.has(k)) {
        counters[label] = (counters[label] || 0) + 1;
        map.set(k, { placeholder: `[${label}_${counters[label]}]`, value });
      }
      return map.get(k).placeholder;
    };
    let out = text;
    for (const p of PATTERNS) {
      if (!enabled.has(p.key)) continue;
      out = out.replace(p.re, (m) => (p.validate && !p.validate(m) ? m : placeholderFor(p.label, m)));
    }
    const terms = names.sort((a, b) => b.length - a.length);
    for (const n of terms) {
      const re = new RegExp(`(?<![\\p{L}\\d])${escapeRegex(n)}(?![\\p{L}\\d])`, "giu");
      out = out.replace(re, (m) => placeholderFor("NIMI", m));
    }
    return { out, entries: Array.from(map.values()) };
  }

  function initAnon() {
    const typesBox = $("#anon-types");
    typesBox.insertAdjacentHTML(
      "beforeend",
      PATTERNS.map((p) => `<label class="chip"><input type="checkbox" value="${p.key}" checked> ${p.name}</label>`).join("")
    );
    const input = $("#anon-input");
    const output = $("#anon-output");
    const count = $("#anon-count");
    let lastEntries = [];

    function run() {
      const enabled = new Set($$("input:checked", typesBox).map((c) => c.value));
      const names = $("#anon-names").value.split(",").map((s) => s.trim()).filter(Boolean);
      const { out, entries } = anonymize(input.value, enabled, names);
      lastEntries = entries;
      output.innerHTML = escapeHtml(out).replace(/\[[A-ZÄÖ-]+_\d+\]/g, (m) => `<mark>${m}</mark>`);
      count.textContent = `${entries.length} ${entries.length === 1 ? "korvaus" : "korvausta"}`;
      count.className = "badge" + (entries.length ? " good" : "");
    }

    $("#anon-run").addEventListener("click", run);
    $("#anon-sample").addEventListener("click", () => {
      input.value =
        "Hei,\n\nasiakkaamme Matti Meikäläinen (hetu 131052-308T) otti yhteyttä. Hänen sähköpostinsa on matti.meikalainen@esimerkki.fi ja puhelin 040 123 4567.\n" +
        "Laskutus: Esimerkki Oy, Y-tunnus 1572860-0, tili FI21 1234 5600 0007 85.\n" +
        "Palvelin 192.168.10.25 kaatui klo 14.";
      $("#anon-names").value = "Matti Meikäläinen, Esimerkki Oy";
      run();
    });
    $("#anon-restore").addEventListener("click", () => {
      let txt = $("#anon-restore-in").value;
      for (const e of lastEntries) txt = txt.split(e.placeholder).join(e.value);
      $("#anon-restore-out").textContent = lastEntries.length ? txt : "Anonymisoi ensin teksti, jotta avain on muistissa.";
    });
  }

  /* ---------- Pikaopas ---------- */
  function initGuide() {
    $("#guide-do").innerHTML = data.guideDo.map((t) => `<li>${escapeHtml(t)}</li>`).join("");
    $("#guide-dont").innerHTML = data.guideDont.map((t) => `<li>${escapeHtml(t)}</li>`).join("");
    $("#faq").innerHTML = data.faq
      .map((f) => `<details><summary>${escapeHtml(f.q)}</summary><p>${escapeHtml(f.a)}</p></details>`)
      .join("");
    const gl = $("#glossary");
    const search = $("#glossary-search");
    function render() {
      const q = search.value.trim().toLowerCase();
      const items = data.glossary.filter(([t, d]) => !q || (t + " " + d).toLowerCase().includes(q));
      gl.innerHTML = items.length
        ? items.map(([t, d]) => `<div><dt>${escapeHtml(t)}</dt><dd>${escapeHtml(d)}</dd></div>`).join("")
        : `<p class="empty">Termiä ei löytynyt 🪐</p>`;
    }
    search.addEventListener("input", render);
    render();
  }

  return { initLibrary, initBuilder, initTokens, initAnon, initGuide, anonymize };
})();
