let settings = {};

function applyChanges() {
  const {
    itemsPerRow: ITEMS_PER_ROW = 4,
    hideShorts: HIDE_SHORTS = true,
    hideNews: HIDE_NEWS = true,
    hidePlayables: HIDE_PLAYABLES = true,
    highlightUploadDate: shouldHighlightUploadDate = true,
    highlightViewCounts: shouldHighlightViewCounts = true,
  } = settings;

  // =============================
  // 🔒 PREVENT FLASH: Inject CSS to hide unwanted content *before* it renders visibly
  // =============================
  let style = document.getElementById("better-youtube-style");
  if (!style) {
    style = document.createElement("style");
    style.id = "better-youtube-style";
    document.head.appendChild(style);
  }

  let css = "";
  if (HIDE_SHORTS) {
    css += `
      ytd-rich-shelf-renderer:has(#title:contains("Shorts" i)),
      ytd-rich-section-renderer:has(#title:contains("Shorts" i)),
      ytd-rich-item-renderer:has(a[href^="/shorts/"]) {
        display: none !important;
      }
    `;
  }
  if (HIDE_NEWS) {
    css += `
      ytd-rich-shelf-renderer:has(#title:contains("news" i)),
      ytd-rich-section-renderer:has(#title:contains("news" i)) {
        display: none !important;
      }
    `;
  }
  if (HIDE_PLAYABLES) {
    css += `
      ytd-rich-shelf-renderer:has(#title:contains("Playables" i)) {
        display: none !important;
      }
    `;
  }
  style.textContent = css;

  // =============================
  // UTILITY FUNCTIONS
  // =============================

  function setGridItemsPerRow() {
    const contents = document.querySelector("#contents");
    if (contents) {
      contents.style.setProperty(
        "--ytd-rich-grid-items-per-row",
        ITEMS_PER_ROW
      );
    }

    document
      .querySelectorAll(
        "ytd-rich-item-renderer.style-scope.ytd-rich-grid-renderer"
      )
      .forEach((el) => {
        el.setAttribute("items-per-row", ITEMS_PER_ROW);
      });

    document.querySelectorAll("ytd-rich-shelf-renderer").forEach((el) => {
      el.setAttribute("elements-per-row", ITEMS_PER_ROW);
      el.style.setProperty("--ytd-rich-grid-items-per-row", ITEMS_PER_ROW);
    });
  }

  function highlightUploadDate() {
    if (!shouldHighlightUploadDate) return;
    document.querySelectorAll('span[role="text"]').forEach((el) => {
      const text = el.textContent.trim();
      if (text.includes("views") || text.includes("•") || !text.includes("ago"))
        return;
      if (el.dataset.uploadProcessed) return;

      const match = text.match(
        /^(\d+)\s+(second|minute|hour|day|week|month|year)s?\s+ago$/i
      );
      if (!match) return;

      const amount = parseInt(match[1], 10);
      const unit = match[2].toLowerCase();

      let daysAgo = 0;
      switch (unit) {
        case "second":
        case "minute":
        case "hour":
          daysAgo = 0;
          break;
        case "day":
          daysAgo = amount;
          break;
        case "week":
          daysAgo = amount * 7;
          break;
        case "month":
          daysAgo = amount * 30;
          break;
        case "year":
          daysAgo = amount * 365;
          break;
        default:
          return;
      }

      let symbol = "";
      let color = "";

      if (daysAgo <= 1) {
        symbol = "▲";
        color = "#00ff00";
      } else if (daysAgo <= 7) {
        symbol = "▲";
        color = "#ffff00";
      } else if (daysAgo <= 30) {
        symbol = "●";
        color = "#ffa500";
      } else {
        symbol = "▼";
        color = "#ff4444";
      }

      const symbolEl = document.createElement("span");
      symbolEl.textContent = symbol;
      symbolEl.style.fontWeight = "bold";
      symbolEl.style.color = color;
      symbolEl.style.marginRight = "6px";
      symbolEl.style.fontSize = "1.4em";
      symbolEl.style.lineHeight = "1";
      symbolEl.style.verticalAlign = "middle";

      el.parentNode.insertBefore(symbolEl, el);
      el.dataset.uploadProcessed = "true";
    });
  }

  function hideUnwantedSectionsJSFallback() {
    // Fallback JS hiding (for browsers without :has() support or missed elements)
    if (HIDE_SHORTS) {
      document
        .querySelectorAll("ytd-rich-shelf-renderer, ytd-rich-section-renderer")
        .forEach((shelf) => {
          const title = shelf
            .querySelector("#title")
            ?.textContent?.trim()
            .toLowerCase();
          if (title === "shorts") shelf.style.display = "none";
        });
      document.querySelectorAll("ytd-rich-item-renderer").forEach((item) => {
        if (item.querySelector('a[href^="/shorts/"]'))
          item.style.display = "none";
      });
    }

    if (HIDE_NEWS) {
      document
        .querySelectorAll("ytd-rich-shelf-renderer, ytd-rich-section-renderer")
        .forEach((shelf) => {
          const title =
            shelf.querySelector("#title")?.textContent?.trim().toLowerCase() ||
            "";
          if (title.includes("news") || title === "top news") {
            shelf.style.display = "none";
          }
        });
    }

    // ✅ NEW: Hide Playables via JS fallback
    if (HIDE_PLAYABLES) {
      document
        .querySelectorAll("ytd-rich-shelf-renderer")
        .forEach((shelf) => {
          const title =
            shelf.querySelector("#title")?.textContent?.trim() || "";
          if (title.toLowerCase().includes("playables")) {
            shelf.style.display = "none";
          }
        });
    }
  }

  function highlightViewCounts() {
    if (!shouldHighlightViewCounts) return;
    document.querySelectorAll('span[role="text"]').forEach((el) => {
      if (!el.textContent.includes("views")) return;

      let views = 0;
      const clean = el.textContent.replace(/[^0-9.kmKM]/g, "").toLowerCase();

      if (clean.endsWith("k")) {
        views = parseFloat(clean) * 1_000;
      } else if (clean.endsWith("m")) {
        views = parseFloat(clean) * 1_000_000;
      } else {
        views = parseFloat(clean) || 0;
      }

      if (views > 100_000) {
        el.style.color = "cyan";
      } else if (views >= 10_000) {
        el.style.color = "red";
      } else {
        el.style.color = "green";
      }

      el.style.fontWeight = "bold";
    });
  }

  function applyAll() {
    setGridItemsPerRow();
    hideUnwantedSectionsJSFallback();
    highlightViewCounts();
    highlightUploadDate();
  }

  applyAll();
}

// =============================
// OBSERVER — Optimized for minimal flash
// =============================
const observer = new MutationObserver(() => {
  requestAnimationFrame(applyChanges);
});

observer.observe(document.body, { childList: true, subtree: true });

// =============================
// Message Listener
// =============================
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'updateSettings') {
    settings = request.settings;
    applyChanges();
  }
});

// Initial load of settings
chrome.storage.sync.get(null, (loadedSettings) => {
  settings = loadedSettings;
  applyChanges();
});
