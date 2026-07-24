(() => {
  const SITE_CONFIG = {
    "chatgpt.com": {
      container: '[data-message-author-role="assistant"][data-turn-start-message="true"]',
      mode: "indicator",
      streamingIndicator: '[data-testid="stop-button"], button[aria-label="Stop streaming"]',
    },
    "chat.openai.com": {
      container: '[data-message-author-role="assistant"][data-turn-start-message="true"]',
      mode: "indicator",
      streamingIndicator: '[data-testid="stop-button"], button[aria-label="Stop streaming"]',
    },
    "claude.ai": {
      container: '[data-testid="assistant-message"]',
      mode: "quiet",
    },
  };

  const hostname = location.hostname.replace(/^www\./, "");
  const config = Object.entries(SITE_CONFIG).find(([k]) => hostname.includes(k))?.[1];
  if (!config) return;

  const managed = new WeakSet();
  const managedIds = new Set();

  function buildOverlay(container) {
    const overlay = document.createElement("div");
    overlay.className = "steadyai-overlay";
    overlay.innerHTML = `
      <span class="steadyai-status">Generating response…</span>
      <span class="steadyai-toggle" role="button" tabindex="0">&gt; Show live output</span>
    `;
    function reveal() {
      container.classList.remove("steadyai-hidden");
      overlay.remove();
    }
    overlay.querySelector(".steadyai-toggle").addEventListener("click", reveal);
    overlay.querySelector(".steadyai-toggle").addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") reveal();
    });
    return { overlay, reveal };
  }

  function attachIndicator(container) {
    if (managed.has(container)) return;
    const msgId = container.dataset.messageId;
    if (msgId) { if (managedIds.has(msgId)) return; managedIds.add(msgId); }
    managed.add(container);
    container.classList.add("steadyai-hidden");
    const { overlay, reveal } = buildOverlay(container);
    container.parentNode.insertBefore(overlay, container);
    const interval = setInterval(() => {
      if (!document.querySelector(config.streamingIndicator)) {
        clearInterval(interval);
        if (container.classList.contains("steadyai-hidden")) reveal();
      }
    }, 500);
    setTimeout(() => { clearInterval(interval); if (container.classList.contains("steadyai-hidden")) reveal(); }, 60000);
  }

  function attachQuiet(container) {
    if (managed.has(container)) return;
    managed.add(container);
    container.classList.add("steadyai-hidden");
    const { overlay, reveal } = buildOverlay(container);
    container.parentNode.insertBefore(overlay, container);
    let quietTimer = null;
    const mo = new MutationObserver(() => {
      if (quietTimer) clearTimeout(quietTimer);
      quietTimer = setTimeout(() => { mo.disconnect(); if (container.classList.contains("steadyai-hidden")) reveal(); }, 1500);
    });
    mo.observe(container, { childList: true, subtree: true, characterData: true });
    quietTimer = setTimeout(() => { mo.disconnect(); if (container.classList.contains("steadyai-hidden")) reveal(); }, 1500);
  }

  // Only watch for nodes being ADDED to the DOM — never scan existing content
  const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      for (const node of mutation.addedNodes) {
        if (node.nodeType !== 1) continue;
        const matches = node.matches(config.container)
          ? [node]
          : [...node.querySelectorAll(config.container)];
        for (const el of matches) {
          if (config.mode === "indicator") {
            if (document.querySelector(config.streamingIndicator)) attachIndicator(el);
          } else {
            attachQuiet(el);
          }
        }
      }
    }
  });

  // Only start observing after full page load
  window.addEventListener("load", () => {
    observer.observe(document.body, { childList: true, subtree: true });
  });
})();
