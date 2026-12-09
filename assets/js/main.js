window.App = (function () {
  const { $, $$, copy, toast } = window.UI;

  // Yhteydenottolomakkeen vastaanottaja. GitHub Pages ei aja palvelinkoodia,
  // joten lomake avaa käyttäjän sähköpostiohjelman valmiiksi täytetyllä viestillä.
  const CONTACT_EMAIL = "info@wintime.fi";

  function openTool(name, { scroll = true, updateHash = true } = {}) {
    const panel = $("#tool-" + name);
    if (!panel) return;
    $$(".panel").forEach((p) => (p.hidden = p !== panel));
    $$(".tool-card[data-tool]").forEach((c) => c.setAttribute("aria-selected", c.dataset.tool === name));
    if (updateHash) history.replaceState(null, "", "#tool-" + name);
    if (scroll) panel.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function sendToChat(text) {
    openTool("chat");
    window.Chat.prefill(text);
    toast("Kehote siirretty AI-chattiin 💬");
  }

  function initNav() {
    const toggle = $(".nav-toggle");
    const nav = $("#main-nav");
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open);
    });
    nav.addEventListener("click", (e) => {
      if (e.target.closest("a")) {
        nav.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
    document.addEventListener("click", (e) => {
      const opener = e.target.closest("[data-open-tool]");
      if (opener) {
        e.preventDefault();
        openTool(opener.dataset.openTool);
      }
      const card = e.target.closest(".tool-card[data-tool]");
      if (card) openTool(card.dataset.tool);
      const copyBtn = e.target.closest("[data-copy]");
      if (copyBtn) copy($(copyBtn.dataset.copy).textContent);
    });
  }

  function initContact() {
    $("#contact-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const f = e.target;
      const subject = `Yhteydenotto AI-asemalta: ${f.name.value}`;
      const body = `${f.message.value}\n\n--\n${f.name.value}\n${f.email.value}`;
      window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      $("#contact-status").textContent = "Sähköpostiohjelmasi avautuu – lähetä viesti sieltä. Kiitos! 🚀";
    });
  }

  function init() {
    $("#year").textContent = new Date().getFullYear();
    window.Tools.initLibrary();
    window.Tools.initBuilder();
    window.Tools.initTokens();
    window.Tools.initAnon();
    window.Tools.initGuide();
    window.Chat.init();
    initNav();
    initContact();

    const m = location.hash.match(/^#tool-(\w+)$/);
    openTool(m ? m[1] : "library", { scroll: !!m, updateHash: !!m });
  }

  return { init, openTool, sendToChat };
})();

document.addEventListener("DOMContentLoaded", window.App.init);
