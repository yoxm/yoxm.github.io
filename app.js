"use strict";

function normalizeSearch(value) {
  return value.normalize("NFKC").toLowerCase();
}

function filterTools(tools, category = "", query = "") {
  const terms = normalizeSearch(query).match(/\S+/g) || [];

  return tools.filter((tool) => {
    if (category && tool.category !== category) return false;
    if (!terms.length) return true;

    const searchable = normalizeSearch([tool.title, tool.episode, tool.hook, ...tool.tags].join(" "));
    return terms.every((term) => searchable.includes(term));
  });
}

async function copyText(text) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Some browsers deny clipboard access to local files or restrict it in settings.
  }

  const previousFocus = document.activeElement;
  const source = document.createElement("textarea");
  source.value = text;
  source.readOnly = true;
  source.className = "clipboard-source";
  document.body.append(source);
  source.focus({ preventScroll: true });
  source.select();

  try {
    return Boolean(document.execCommand?.("copy"));
  } catch {
    return false;
  } finally {
    source.remove();
    previousFocus?.focus({ preventScroll: true });
  }
}

function initHub() {
  const toolbar = document.querySelector("#toolbar");
  const filters = document.querySelector("#category-filters");
  const search = document.querySelector("#tool-search");
  const clearSearch = document.querySelector("#clear-search");
  const resultCount = document.querySelector("#result-count");
  const grid = document.querySelector("#tool-grid");
  const template = document.querySelector("#tool-card-template");
  const emptyState = document.querySelector("#empty-state");
  const resetFilters = document.querySelector("#reset-filters");
  const copyStatus = document.querySelector("#copy-status");
  const copyDialog = document.querySelector("#copy-dialog");
  const manualUrl = document.querySelector("#manual-url");
  const closeCopyDialog = document.querySelector("#close-copy-dialog");
  let activeCategory = "";

  closeCopyDialog.addEventListener("click", () => copyDialog.close());

  const cards = TOOLS.map((tool) => {
    const card = template.content.firstElementChild.cloneNode(true);
    card.querySelector(".episode").textContent = tool.episode;
    card.querySelector(".card-category").textContent = tool.category;
    card.querySelector(".card-title").textContent = tool.title;
    card.querySelector(".card-hook").textContent = tool.hook;

    const openLink = card.querySelector(".button-primary");
    openLink.href = tool.url;
    openLink.setAttribute("aria-label", `Open Tool for ${tool.title} (opens in a new tab)`);

    const copyButton = card.querySelector(".copy-button");
    const copyLabel = card.querySelector(".copy-label");
    const copyName = `Copy URL for ${tool.title}`;
    copyButton.setAttribute("aria-label", copyName);
    let resetTimer;

    copyButton.addEventListener("click", async () => {
      copyStatus.textContent = "";
      const copied = await copyText(tool.url);
      clearTimeout(resetTimer);
      copyButton.toggleAttribute("data-copied", copied);
      copyLabel.textContent = copied ? "Copied" : "Copy URL";
      copyButton.setAttribute("aria-label", copied ? `Copied URL for ${tool.title}` : copyName);

      if (copied) {
        copyStatus.textContent = `Copied URL for ${tool.title}.`;
        resetTimer = setTimeout(() => {
          copyButton.removeAttribute("data-copied");
          copyLabel.textContent = "Copy URL";
          copyButton.setAttribute("aria-label", copyName);
        }, 2000);
      } else {
        manualUrl.value = tool.url;
        if (!copyDialog.open) copyDialog.showModal();
        manualUrl.focus();
        manualUrl.select();
      }
    });

    return card;
  });

  const filterButtons = new Map(["", ...TOOL_CATEGORIES].map((category) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "filter";
    button.textContent = category || `All (${TOOLS.length})`;
    button.addEventListener("click", () => {
      activeCategory = category;
      updateResults();
    });
    return [category, button];
  }));

  function updateResults() {
    const visibleTools = new Set(filterTools(TOOLS, activeCategory, search.value));

    filterButtons.forEach((button, category) => {
      button.setAttribute("aria-pressed", String(category === activeCategory));
    });
    cards.forEach((card, index) => {
      card.hidden = !visibleTools.has(TOOLS[index]);
    });

    clearSearch.hidden = !search.value;
    grid.hidden = visibleTools.size === 0;
    emptyState.hidden = visibleTools.size !== 0;

    const count = `${visibleTools.size} of ${TOOLS.length} tools`;
    if (resultCount.textContent !== count) resultCount.textContent = count;
  }

  function clearQuery() {
    search.value = "";
    updateResults();
    search.focus();
  }

  search.addEventListener("input", updateResults);
  search.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !search.value) return;
    event.preventDefault();
    clearQuery();
  });
  clearSearch.addEventListener("click", clearQuery);
  resetFilters.addEventListener("click", () => {
    activeCategory = "";
    clearQuery();
  });

  filters.append(...filterButtons.values());
  grid.append(...cards);
  updateResults();
  toolbar.hidden = false;
  resultCount.hidden = false;
}

if (typeof document !== "undefined") initHub();
