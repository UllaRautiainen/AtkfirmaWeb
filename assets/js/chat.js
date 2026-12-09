window.Chat = (function () {
  const { $, $$, escapeHtml, toast } = window.UI;
  const SETTINGS_KEY = "wintime-chat-settings";
  const KEY_KEY = "wintime-chat-key";
  let history = [];
  let busy = false;
  let controller = null;

  const el = {
    provider: () => $("#chat-provider"),
    endpoint: () => $("#chat-endpoint"),
    model: () => $("#chat-model"),
    deployment: () => $("#chat-deployment"),
    apiversion: () => $("#chat-apiversion"),
    key: () => $("#chat-key"),
    remember: () => $("#chat-remember"),
    system: () => $("#chat-system"),
    temp: () => $("#chat-temp"),
    log: () => $("#chat-log"),
    input: () => $("#chat-input"),
    send: () => $("#chat-send"),
  };

  function renderMarkdown(text) {
    const blocks = [];
    let html = escapeHtml(text).replace(/```[\w-]*\n?([\s\S]*?)```/g, (_, code) => {
      blocks.push(`<pre><code>${code.replace(/\n$/, "")}</code></pre>`);
      return `\u0000${blocks.length - 1}\u0000`;
    });
    html = html
      .replace(/`([^`\n]+)`/g, "<code>$1</code>")
      .replace(/\*\*([^*\n]+)\*\*/g, "<strong>$1</strong>")
      .replace(/^#{1,6} (.+)$/gm, "<strong>$1</strong>");
    return html.replace(/\u0000(\d+)\u0000/g, (_, i) => blocks[i]);
  }

  function addMessage(role, text = "") {
    const msg = document.createElement("div");
    msg.className = "msg " + role;
    const bubble = document.createElement("div");
    bubble.className = "bubble";
    bubble.innerHTML = renderMarkdown(text);
    msg.appendChild(bubble);
    el.log().appendChild(msg);
    el.log().scrollTop = el.log().scrollHeight;
    return bubble;
  }

  function saveSettings() {
    const s = {
      provider: el.provider().value,
      endpoint: el.endpoint().value.trim(),
      model: el.model().value.trim(),
      deployment: el.deployment().value.trim(),
      apiversion: el.apiversion().value.trim(),
      system: el.system().value,
      temp: el.temp().value,
      remember: el.remember().checked,
    };
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
    const key = el.key().value.trim();
    localStorage.removeItem(KEY_KEY);
    sessionStorage.removeItem(KEY_KEY);
    if (key) (s.remember ? localStorage : sessionStorage).setItem(KEY_KEY, key);
  }

  function loadSettings() {
    try {
      const s = JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}");
      if (s.provider) el.provider().value = s.provider;
      if (s.endpoint) el.endpoint().value = s.endpoint;
      if (s.model) el.model().value = s.model;
      if (s.deployment) el.deployment().value = s.deployment;
      if (s.apiversion) el.apiversion().value = s.apiversion;
      if (s.system) el.system().value = s.system;
      if (s.temp) el.temp().value = s.temp;
      el.remember().checked = !!s.remember;
    } catch {
      /* ignore corrupt settings */
    }
    el.key().value = localStorage.getItem(KEY_KEY) || sessionStorage.getItem(KEY_KEY) || "";
    $("#chat-temp-out").textContent = el.temp().value;
  }

  function updateVisibility() {
    const p = el.provider().value;
    $$("[data-for]", $(".chat-settings")).forEach((node) => {
      node.hidden = !node.dataset.for.split(" ").includes(p);
    });
  }

  function buildRequest(messages) {
    const p = el.provider().value;
    const key = el.key().value.trim();
    const body = { messages, temperature: parseFloat(el.temp().value), stream: true };
    if (!key) throw new Error("Syötä API-avain asetuksiin.");

    if (p === "openai") {
      return {
        url: "https://api.openai.com/v1/chat/completions",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
        body: { ...body, model: el.model().value.trim() || "gpt-4o-mini" },
      };
    }
    const endpoint = el.endpoint().value.trim().replace(/\/+$/, "");
    if (!/^https:\/\//i.test(endpoint)) throw new Error("Endpointin tulee alkaa https://");
    if (p === "azure") {
      const dep = el.deployment().value.trim();
      if (!dep) throw new Error("Syötä Azure-deploymentin nimi.");
      const ver = encodeURIComponent(el.apiversion().value.trim() || "2024-10-21");
      return {
        url: `${endpoint}/openai/deployments/${encodeURIComponent(dep)}/chat/completions?api-version=${ver}`,
        headers: { "Content-Type": "application/json", "api-key": key },
        body,
      };
    }
    const url = /\/chat\/completions$/.test(endpoint) ? endpoint : `${endpoint}/chat/completions`;
    return {
      url,
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: { ...body, model: el.model().value.trim() },
    };
  }

  async function streamCompletion(req, onDelta, signal) {
    const res = await fetch(req.url, { method: "POST", headers: req.headers, body: JSON.stringify(req.body), signal });
    if (!res.ok) {
      let detail = "";
      try {
        const j = await res.json();
        detail = j.error?.message || JSON.stringify(j);
      } catch {
        detail = res.statusText;
      }
      throw new Error(`Palvelin vastasi ${res.status}: ${detail}`);
    }
    if (!res.body) {
      const j = await res.json();
      onDelta(j.choices?.[0]?.message?.content || "");
      return;
    }
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop();
      for (const line of lines) {
        const t = line.trim();
        if (!t.startsWith("data:")) continue;
        const payload = t.slice(5).trim();
        if (payload === "[DONE]") return;
        try {
          const delta = JSON.parse(payload).choices?.[0]?.delta?.content;
          if (delta) onDelta(delta);
        } catch {
          /* partial or non-JSON line */
        }
      }
    }
  }

  function demoReply(text) {
    const t = text.toLowerCase();
    if (/^(hei|moi|terve|hello|hi)\b/.test(t))
      return "Hei ja tervetuloa AI-asemalle! 🚀 Olen demotilassa, joten vastaukseni ovat valmiiksi kirjoitettuja. Kytke oma OpenAI- tai Azure OpenAI -avain asetuksista, niin pääset keskustelemaan oikean kielimallin kanssa.";
    if (t.includes("token"))
      return "**Token** on tekstin palanen, jota kielimalli käsittelee – suomeksi noin 3 merkkiä. Kokeile **Token-laskuria**, niin näet paljonko tekstisi maksaisi eri malleilla. 🧮";
    if (t.includes("kehote") || t.includes("prompt"))
      return "Hyvä kehote sisältää neljä osaa:\n1. **Rooli** – kuka tekoäly on\n2. **Tehtävä** – mitä tehdään\n3. **Konteksti** – taustatiedot\n4. **Muoto** – miltä vastauksen pitää näyttää\n\n**Kehoterakentaja** kokoaa nämä puolestasi. 🛠️";
    if (t.includes("tietoturva") || t.includes("henkilötie") || t.includes("anonym") || t.includes("gdpr"))
      return "Älä koskaan syötä henkilötunnuksia, salasanoja tai asiakastietoja julkisiin chatbotteihin. Käytä **Anonymisoijaa**: se korvaa tunnisteet paikkamerkeillä ja osaa palauttaa ne myöhemmin. 🛡️";
    if (t.includes("copilot"))
      return "Microsoft 365 Copilot toimii organisaatiosi tietoturvarajojen sisällä ja hyödyntää sinun dokumenttejasi, sähköpostejasi ja Teams-keskustelujasi. Wintime auttaa käyttöönotossa ja koulutuksessa – ota yhteyttä! 💼";
    if (t.includes("hinta") || t.includes("maksaa") || t.includes("kustannus"))
      return "Kielimallien hinnoittelu perustuu tokeneihin: syötteestä ja vastauksesta maksetaan erikseen. Arvioi kuukausikulut **Token-laskurilla**. 💰";
    return "📡 Demotilassa osaan vastata vain muutamiin aiheisiin (kehotteet, tokenit, tietoturva, Copilot, hinnat). Valitse vasemmalta OpenAI tai Azure OpenAI ja syötä API-avain, niin saat oikeita vastauksia.\n\nSait kysymyksen kuitenkin turvallisesti kiertoradalle:\n> " + text.slice(0, 200);
  }

  async function fakeStream(text, onDelta, signal) {
    for (const chunk of text.match(/.{1,4}/gs) || []) {
      if (signal.aborted) return;
      onDelta(chunk);
      await new Promise((r) => setTimeout(r, 18));
    }
  }

  function setBusy(state) {
    busy = state;
    el.send().textContent = state ? "Pysäytä ⏹" : "Lähetä 🚀";
  }

  async function send(text) {
    text = text.trim();
    if (!text) return;
    addMessage("user", text);
    history.push({ role: "user", content: text });
    el.input().value = "";

    const bubble = addMessage("assistant", "");
    bubble.classList.add("typing");
    let answer = "";
    const onDelta = (d) => {
      answer += d;
      bubble.innerHTML = renderMarkdown(answer);
      el.log().scrollTop = el.log().scrollHeight;
    };

    controller = new AbortController();
    setBusy(true);
    try {
      if (el.provider().value === "demo") {
        await fakeStream(demoReply(text), onDelta, controller.signal);
      } else {
        const sys = el.system().value.trim();
        const messages = (sys ? [{ role: "system", content: sys }] : []).concat(history.slice(-20));
        await streamCompletion(buildRequest(messages), onDelta, controller.signal);
      }
      history.push({ role: "assistant", content: answer });
    } catch (err) {
      if (err.name !== "AbortError") {
        bubble.parentElement.classList.add("error");
        const hint = err instanceof TypeError ? " (Verkkovirhe tai CORS – tarkista endpoint ja että palvelu sallii selainkutsut.)" : "";
        bubble.textContent = "⚠️ " + err.message + hint;
        history.pop();
      } else if (answer) {
        history.push({ role: "assistant", content: answer });
      }
    } finally {
      bubble.classList.remove("typing");
      setBusy(false);
      controller = null;
    }
  }

  function init() {
    loadSettings();
    updateVisibility();
    el.provider().addEventListener("change", () => {
      updateVisibility();
      saveSettings();
    });
    $(".chat-settings").addEventListener("change", saveSettings);
    el.temp().addEventListener("input", () => ($("#chat-temp-out").textContent = el.temp().value));

    $("#chat-form").addEventListener("submit", (e) => {
      e.preventDefault();
      if (busy) return controller?.abort();
      send(el.input().value);
    });
    el.input().addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        $("#chat-form").requestSubmit();
      }
    });
    $("#chat-clear").addEventListener("click", () => {
      controller?.abort();
      history = [];
      el.log().innerHTML = "";
      addMessage("assistant", "Keskustelu tyhjennetty. Uusi lähtölaskenta alkaa! 🌌");
      toast("Keskustelu tyhjennetty");
    });
  }

  function prefill(text) {
    el.input().value = text;
    el.input().focus();
  }

  return { init, prefill, renderMarkdown };
})();
