/* Interatividade Site ISS v2.1 — Abas, Dedicatória e Termos */
document.addEventListener("DOMContentLoaded", () => {
  const tabs = document.querySelectorAll(".tab");
  const panels = document.querySelectorAll(".tab-panel");
  tabs.forEach(t => {
    t.addEventListener("click", () => {
      tabs.forEach(b => { b.classList.remove("active"); b.setAttribute("aria-selected", "false"); });
      panels.forEach(p => p.classList.remove("active"));
      t.classList.add("active");
      t.setAttribute("aria-selected", "true");
      document.querySelector(`[data-panel="${t.dataset.tab}"]`)?.classList.add("active");
    });
  });

  const bindModal = (openIds, modalId, closeId) => {
    const m = document.getElementById(modalId);
    openIds.forEach(id => document.getElementById(id)?.addEventListener("click", () => m?.classList.add("open")));
    document.getElementById(closeId)?.addEventListener("click", () => m?.classList.remove("open"));
    m?.addEventListener("click", e => { if (e.target === m) m.classList.remove("open"); });
  };
  bindModal(["open-gift", "open-gift-2"], "gift-modal", "close-gift");
  bindModal(["open-terms"], "terms-modal", "close-terms");
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") document.querySelectorAll(".modal-bg.open").forEach(m => m.classList.remove("open"));
  });
});
