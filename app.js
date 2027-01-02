"use strict";

function normalizeSearch(value) {
  return value.normalize("NFKC").toLowerCase();
}

function sortIndexTools(tools, mode = "lock") {
  return [...tools].sort((a, b) => {
    if (mode === "lock") {
      const diff = (INDEX_METRICS[b.episode]?.tier || 0) - (INDEX_METRICS[a.episode]?.tier || 0);
      if (diff !== 0) return diff;
    }
    return a.episode.localeCompare(b.episode);
  });
}

function computeHouseholdAudit(items, activeIds) {
  const activeSet = new Set(activeIds);
  const selected = items.filter((item) => activeSet.has(item.id));
  const fiveYearTotal = selected.reduce((sum, item) => sum + item.fiveYear, 0);
  const annualTotal = Math.round(fiveYearTotal / 5);
  const monthlyTotal = Math.round(fiveYearTotal / 60);
  const rankedFixes = [...selected].sort((a, b) => b.fiveYear - a.fiveYear || a.episode.localeCompare(b.episode));
  return {
    count: selected.length,
    totalCount: items.length,
    fiveYearTotal,
    annualTotal,
    monthlyTotal,
    rankedFixes,
  };
}

function buildReceiptSpec(mode, payload) {
  if (mode === "episode") {
    const { tool, metric } = payload;
    return {
      filename: "zero-myth-lab-" + tool.episode.toLowerCase() + "-receipt.png",
      header: "ZERO MYTH LAB · FORENSIC VERDICT RECEIPT",
      badge: tool.episode + " · " + tool.category.toUpperCase(),
      headline: tool.title,
      stamp: metric.verdict,
      lockIn: metric.lockIn,
      tier: metric.tier,
      impactLabel: "MODELED IMPACT",
      impactValue: metric.delta,
      subValue: metric.benchmark,
      lines: [metric.basis, tool.hook],
      footerLeft: "Verified offline in browser · 0 bytes uploaded",
      footerRight: "yoxm.github.io/#" + tool.episode.toLowerCase(),
    };
  }
  const { summary } = payload;
  const topLines = summary.rankedFixes.length
    ? summary.rankedFixes.slice(0, 4).map((item) => item.episode + " " + item.label + " -> " + item.fix + " (+$" + item.fiveYear.toLocaleString("en-US") + ")")
    : ["0 active recurring traps selected. All 8 audited defaults avoided."];
  return {
    filename: "zero-myth-lab-household-receipt.png",
    header: "ZERO MYTH LAB · 60-SECOND HOUSEHOLD CHECKUP",
    badge: summary.count + " OF " + summary.totalCount + " AUDITED TRAPS ACTIVE",
    headline: "Household Fine-Print Audit",
    stamp: summary.fiveYearTotal > 0 ? "RECOVERABLE CASH" : "ZERO LEAKAGE",
    lockIn: "$" + summary.annualTotal.toLocaleString("en-US") + "/yr · $" + summary.monthlyTotal.toLocaleString("en-US") + "/mo",
    tier: summary.fiveYearTotal >= 4000 ? 4 : summary.fiveYearTotal > 0 ? 3 : 1,
    impactLabel: "MODELED 5-YEAR SAVINGS",
    impactValue: "$" + summary.fiveYearTotal.toLocaleString("en-US") + " / 5 yr",
    subValue: summary.rankedFixes.length ? "Top fix: " + summary.rankedFixes[0].fix : "100% local / low-fee baseline",
    lines: topLines,
    footerLeft: "Computed locally in RAM · 0 bytes uploaded",
    footerRight: "yoxm.github.io/#audit",
  };
}

function wrapCanvasLines(ctx, text, maxWidth) {
  const words = String(text || "").split(/\s+/).filter(Boolean);
  const lines = [];
  let line = "";
  for (const word of words) {
    const candidate = line ? line + " " + word : word;
    if (ctx.measureText(candidate).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function downloadReceiptPng(spec, onDone) {
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 630;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const isHigh = spec.tier >= 4;
  ctx.fillStyle = "#121617";
  ctx.fillRect(0, 0, 1200, 630);

  ctx.fillStyle = "#171e20";
  ctx.fillRect(36, 36, 1128, 558);
  ctx.strokeStyle = isHigh ? "#a94452" : "#4e8a6d";
  ctx.lineWidth = 3;
  ctx.strokeRect(36, 36, 1128, 558);

  ctx.fillStyle = "#94efc0";
  ctx.beginPath();
  ctx.moveTo(76, 70);
  ctx.lineTo(108, 70);
  ctx.lineTo(104, 78);
  ctx.lineTo(84, 92);
  ctx.lineTo(106, 92);
  ctx.lineTo(102, 100);
  ctx.lineTo(70, 100);
  ctx.lineTo(74, 92);
  ctx.lineTo(94, 78);
  ctx.lineTo(72, 78);
  ctx.closePath();
  ctx.fill();

  ctx.font = "700 18px ui-monospace, Menlo, monospace";
  ctx.fillStyle = "#94efc0";
  ctx.fillText(spec.header, 124, 91);

  ctx.font = "700 17px ui-monospace, Menlo, monospace";
  ctx.fillStyle = "#a8b2b3";
  ctx.fillText(spec.badge, 74, 146);

  ctx.font = "700 46px -apple-system, BlinkMacSystemFont, Helvetica Neue, Arial, sans-serif";
  ctx.fillStyle = "#f5f5f0";
  ctx.fillText(spec.headline, 74, 202);

  ctx.fillStyle = isHigh ? "#2a171b" : "#262116";
  ctx.strokeStyle = isHigh ? "#a94452" : "#786232";
  ctx.lineWidth = 2;
  ctx.fillRect(74, 228, 300, 44);
  ctx.strokeRect(74, 228, 300, 44);
  ctx.font = "700 19px ui-monospace, Menlo, monospace";
  ctx.fillStyle = isHigh ? "#ff9ea8" : "#ffd479";
  ctx.fillText(spec.stamp, 92, 257);

  ctx.fillStyle = "#1d2627";
  ctx.strokeStyle = "#3c4849";
  ctx.fillRect(390, 228, 330, 44);
  ctx.strokeRect(390, 228, 330, 44);
  ctx.fillStyle = "#d6dfdf";
  ctx.fillText(spec.lockIn, 408, 257);

  ctx.fillStyle = "#131a19";
  ctx.strokeStyle = "#2f443c";
  ctx.fillRect(744, 130, 382, 166);
  ctx.strokeRect(744, 130, 382, 166);
  ctx.font = "700 16px ui-monospace, Menlo, monospace";
  ctx.fillStyle = "#a8b2b3";
  ctx.fillText(spec.impactLabel, 768, 166);
  ctx.font = "700 44px ui-monospace, Menlo, monospace";
  ctx.fillStyle = "#94efc0";
  ctx.fillText(spec.impactValue, 768, 222);
  ctx.font = "600 15px ui-monospace, Menlo, monospace";
  ctx.fillStyle = "#ffd479";
  const subLines = wrapCanvasLines(ctx, spec.subValue, 346);
  ctx.fillText(subLines[0] || "", 768, 264);

  ctx.strokeStyle = "#2b3537";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(74, 322);
  ctx.lineTo(1126, 322);
  ctx.stroke();

  ctx.font = "500 21px ui-monospace, Menlo, monospace";
  ctx.fillStyle = "#d6dedd";
  let y = 364;
  for (const rawLine of spec.lines) {
    const wrapped = wrapCanvasLines(ctx, rawLine, 1040);
    for (const seg of wrapped) {
      if (y > 512) break;
      ctx.fillText(seg, 74, y);
      y += 34;
    }
  }

  ctx.strokeStyle = "#2b3537";
  ctx.beginPath();
  ctx.moveTo(74, 534);
  ctx.lineTo(1126, 534);
  ctx.stroke();

  ctx.font = "600 17px ui-monospace, Menlo, monospace";
  ctx.fillStyle = "#a8b2b3";
  ctx.fillText(spec.footerLeft, 74, 568);
  ctx.fillStyle = "#94efc0";
  const rightWidth = ctx.measureText(spec.footerRight).width;
  ctx.fillText(spec.footerRight, 1126 - rightWidth, 568);

  const finishDownload = (href, revoke) => {
    const link = document.createElement("a");
    link.href = href;
    link.download = spec.filename;
    document.body.append(link);
    link.click();
    link.remove();
    if (revoke) setTimeout(() => URL.revokeObjectURL(href), 1500);
    if (onDone) onDone();
  };

  if (canvas.toBlob) {
    canvas.toBlob((blob) => {
      if (!blob) return;
      finishDownload(URL.createObjectURL(blob), true);
    }, "image/png");
  } else {
    finishDownload(canvas.toDataURL("image/png"), false);
  }
}

function filterTools(tools, category = "", query = "") {
  const terms = normalizeSearch(query)
    .replace(/\bep(?:isode)?\s*0*(\d+)\b/g, (_, number) => "ep" + number.padStart(2, "0"))
    .match(/\S+/g) || [];

  return tools.filter((tool) => {
    if (category && tool.category !== category) return false;
    if (!terms.length) return true;

    const searchable = normalizeSearch([tool.title, tool.episode, tool.hook, topics[tool.episode], ...tool.tags].join(" "));
    return terms.every((term) => /^ep\d+$/.test(term) ? tool.episode.toLowerCase() === term : searchable.includes(term));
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

// Search phrases from the videos, including words that only appear on the covers.
const topics = {
  EP01: "Why editing one line of a PDF costs $240 a year",
  EP02: "Why incognito mode doesn't actually hide you still seen hidden",
  EP03: "Why free Chrome extensions can read your bank tab reads all safe",
  EP04: "Cloud storage vs home NAS the 10-year math $3,599 $715",
  EP05: "Why losing one phone can lock all your passkeys locked safe",
  EP06: "Why a $59 printer costs $600 to keep alive $206",
  EP07: "Why owning your own documents now costs $220 a year $2,200",
  EP08: "Why you don't actually need a $12 monthly VPN $144/yr",
  EP09: "Why your Wi-Fi is still slow on gigabit internet $95 $45",
  EP10: "How a 1.50% advisor and fund fee stack costs $500,000 vs a 0.03% ETF why a 1% investing fee $500k",
  EP11: "Why buying a house takes 10 years to beat rent",
  EP12: "Why $129 data-removal subscriptions never stop billing you bills forever $0 local 0 b uploaded california drop",
  EP13: "Why the 80% battery limit costs 20% today to save $19 in year 3 80% cap 100% now $99 year-3 swap",
  EP14: "Why a 4.5% high-yield savings account loses to 4.3% treasury bills hysa t-bill sgov state tax 1099-int",
  EP15: "Why $60/mo in AI subscriptions costs 8x more than metered API plus local AI chatgpt claude perplexity ollama mlx",
  EP16: "Why a $99 cloud doorbell costs $1,099 over 5 years ring poe nvr reolink microsd no subscription",
  EP17: "Why Roth is always better fails above the 22% tax bracket traditional 401k marginal effective rate",
  EP18: "What $40 pitcher filters leave in your tap water nsf 42 53 58 reverse osmosis tds white dust humidifier",
  EP19: "Why $695 travel credit cards lose to a free 2% cash-back card amex platinum coupon breakage cpp portal",
  EP20: "Why $160 desk UPS units die every 3 years lead acid vs lifepo4 peukert hold-up transfer time atx",
  EP21: "Why a free $1000 carrier phone costs $1521 more than buying unlocked mvno bill credit clawback 36 months",
  EP22: "Pay off a 6.5% mortgage early or invest after-tax math biweekly fee trap 395 setup",
};


const SCENARIOS = {
  EP04: ["How big will your library get?", 0, 10, 5, "Starting at 1,200 GB with 15% annual growth.", n => Math.round(1200 * 1.15 ** n).toLocaleString("en-US") + " GB"],
  EP06: ["How many pages will you print?", 1, 5, 5, "At 100 pages a month. Compare ink and hardware costs in the full tool.", n => (n * 1200).toLocaleString("en-US") + " pages"],
  EP07: ["What do your apps cost?", 1, 10, 10, "Microsoft 365 Personal + Notion Plus at a flat $219.99 a year. Local Markdown costs $0 in subscription fees.", n => (n * 21999 / 100).toLocaleString("en-US", {style:"currency",currency:"USD"})],
  EP09: ["How much extra for the faster plan?", 1, 5, 5, "Comparing $95 and $45 a month, before equipment or other fees.", n => "$" + (n * 600).toLocaleString("en-US")],
  EP10: ["How much goes to fees?", 1, 30, 10, "Example with a fixed $10,000 balance at 1% a year. No returns or compounding.", n => "$" + (n * 100).toLocaleString("en-US")],
  EP12: ["What does $129/yr removal cost?", 1, 10, 5, "DeleteMe Individual at $129/yr (0 credit freezes included). Statutory opt-outs and 5 federal FCRA freezes cost $0.", n => "$" + (n * 129).toLocaleString("en-US")],
  EP13: ["How much top buffer is locked?", 1, 5, 3, "Locking out 20% of a 9.0-hour battery forfeits 1.8 hours/day (~$6.34/yr deferred wear on a $99 swap).", n => Math.round(n * 365 * 1.8).toLocaleString("en-US") + " hrs"],
  EP14: ["What does a 4.3% T-bill beat?", 1, 10, 5, "Compounded after-tax gap on $50,000 at 24% federal + 9.3% California tax: 3.268% T-bill vs. 3.0015% HYSA.", n => "$" + Math.round(50000 * (Math.pow(1.03268, n) - Math.pow(1.030015, n))).toLocaleString("en-US")],
  EP15: ["How much does a $60 AI stack waste?", 1, 5, 5, "$60/mo flat 3-app stack vs. $7.45/mo metered frontier API + $0 local model at 25 prompts/day.", n => "$" + Math.round(n * 12 * (60 - 7.45)).toLocaleString("en-US")],
  EP16: ["What does a $199.99/yr doorbell cost?", 1, 5, 5, "$99.99 cloud doorbell + $199.99/yr 24/7 plan vs. $133 local PoE doorbell + 256GB microSD.", n => "$" + Math.round(99.99 + n * 199.99).toLocaleString("en-US")],
  EP17: ["Traditional lead at equal paycheck?", 5, 35, 25, "$14K/yr take-home cost: $20K Traditional (13.5% exit) vs. $14K Roth at 7% real return.", n => "$" + Math.round(20000 * ((Math.pow(1.07, n) - 1) / 0.07) * 0.865 - 14000 * ((Math.pow(1.07, n) - 1) / 0.07)).toLocaleString("en-US")],
  EP18: ["5-year pitcher refill cost?", 1, 5, 5, "At 2.5 gal/day, a $38 NSF 53/42 pitcher plus replacement cartridges vs. $435 under-sink RO base.", n => "$" + Math.round(38 + n * 168).toLocaleString("en-US")],
  EP19: ["Cash-back lead at 5% APY?", 1, 5, 5, "$36K/yr spend: free 2% cash ($720/yr) vs. $695 travel card ($532.50/yr net at 1.12 cpp).", n => "$" + Math.round(((720 - 532.5) / 12) * ((Math.pow(Math.pow(1.05, 1 / 12), n * 12) - 1) / (Math.pow(1.05, 1 / 12) - 1))).toLocaleString("en-US")],
  EP20: ["10-year SLA battery cost?", 1, 10, 10, "$160 1500VA SLA UPS plus a $70 replacement battery pair every 3 years vs. $229 LiFePO4.", n => "$" + Math.round(160 + Math.floor(n / 3) * 70).toLocaleString("en-US")],
  EP21: ["Carrier vs. unlocked 36-mo gap?", 1, 3, 3, "1 line at $95/mo postpaid vs. $999 unlocked phone + $25/mo MVNO ($1,521 saved over 36 months).", n => "$" + Math.round(Math.max(0, n * 12 * 95 - (999 + n * 12 * 25))).toLocaleString("en-US")],
  EP22: ["Biweekly processor fees wasted?", 5, 30, 24, "$395 setup plus $5/mo middleman fee vs. free 1/12 extra monthly principal auto-pay ($210.69/mo).", n => "$" + Math.round(395 + n * 12 * 5).toLocaleString("en-US")],
};
const CHECKS = {
  EP03: ["Which sites can this permission cover?", ["activeTab", "All URLs"], ["Temporary access to the active tab after a user action.", "Broad access across supported sites, subject to browser restrictions. Check the extension’s requested permissions."]],
  EP05: ["If you lose your phone, what’s left?", ["Phone only", "Backup key"], ["If the only passkey was on that device, you’ll need another recovery method.", "A separately registered security key can provide a second sign-in path."]],
  EP08: ["Which part of the connection changes?", ["Encrypted DNS", "VPN"], ["Encrypts DNS lookups to your resolver. It doesn’t tunnel your web traffic.", "Tunnels traffic to the VPN provider. The provider becomes another party you trust."]],
  EP11: ["When does buying first catch up?", ["5.5%", "6.5%", "7.2%"], ["Month 49", "Month 75", "Month 114"].map(v => v + " in the episode’s baseline model with $2,600 rent and a 7% investment return. Select a mortgage rate.")],
};

function createStage() {
  const $ = selector => document.querySelector(selector);
  const wipe = $("#wipe");
  const toggle = $("#try");
  const demo = $("#demo");
  let id;
  function drawSplit() {
    const x = wipe.valueAsNumber * 8;
    $("#mask").setAttribute("width", x);
    $("#paid").setAttribute("transform", "translate(" + x/2 + " 0)");
    $("#free").setAttribute("transform", "translate(" + (400+x/2) + " 0)");
    $("#divider").setAttribute("transform", "translate(" + x + " 0)");
    wipe.setAttribute("aria-valuetext", wipe.value + "% paid side, " + (100-wipe.value) + "% free side");
  }
  wipe.oninput = drawSplit;
  function element(tag, text = "") {
    const el = document.createElement(tag);
    el.textContent = text;
    demo.append(el);
    return el;
  }
  function makeDemo() {
    demo.replaceChildren();
    if (SCENARIOS[id]) {
      const [question, min, max, initial, note, calculate] = SCENARIOS[id];
      $("#question").textContent = question;
      const output = element("output");
      const label = element("label");
      label.htmlFor = "years";
      const range = element("input");
      Object.assign(range, {id:"years", type:"range", min, max, value:initial});
      range.oninput = () => {
        const n = range.valueAsNumber;
        label.textContent = n + (n === 1 ? " year" : " years");
        output.textContent = calculate(n);
      };
      range.oninput();
      element("p", note);
    } else if (id === "EP02") {
      $("#question").textContent = "What can this page see?";
      const run = element("button", "Check this browser");
      run.className = "demo-action";
      const info = element("p", "Show three browser settings locally. Nothing is saved.");
      info.setAttribute("role", "status");
      run.onclick = () => {
        info.textContent = [navigator.language, screen.width + " × " + screen.height + " screen", Intl.DateTimeFormat().resolvedOptions().timeZone].join(" · ");
        run.textContent = "Check again";
      };
    } else {
      const [question, choices, answers] = CHECKS[id];
      $("#question").textContent = question;
      const buttons = choices.map((label, i) => {
        const button = element("button", label);
        button.className = "demo-action";
        button.onclick = () => {
          buttons.forEach(b => b.setAttribute("aria-pressed", String(b === button)));
          answer.textContent = answers[i];
        };
        return button;
      });
      const answer = element("p");
      answer.setAttribute("role","status");
      buttons[0].click();
    }
  }
  function mode(interactive) {
    $("#poster").hidden = interactive;
    $("#compare").hidden = !interactive || id !== "EP01";
    $("#experiment").hidden = !interactive || id === "EP01";
    toggle.setAttribute("aria-expanded", String(interactive));
    toggle.textContent = interactive ? "View cover" : id === "EP01" ? "Drag to compare" : "Try the demo";
    if (interactive && id !== "EP01") makeDemo();
    else demo.replaceChildren();
    if (interactive && id === "EP01") {
      wipe.value = 50;
      drawSplit();
    }
  }
  toggle.onclick = () => {
    mode(!$("#poster").hidden);
    if ($("#poster").hidden) $(id === "EP01" ? "#wipe" : "#demo input, #demo button")?.focus({preventScroll:true});
  };
  return episode => {
    id = episode;
    mode(id === "EP01");
  };
}

function initHub() {
  const stage = createStage();
  const $ = selector => document.querySelector(selector);
  const search = $("#tool-search");
  const category = $("#category-select");
  const feature = $("#feature");
  const poster = $("#poster");
  const save = $("#save");
  const savedFilter = $("#saved");
  const copy = $("#copy");
  const dialog = $("#copy-dialog");
  const status = $("#copy-status");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");

  const key = "zml-saved-v1";
  let saved = new Set();
  try {
    const ids = JSON.parse(localStorage.getItem(key) || "[]");
    saved = new Set(TOOLS.filter(t => ids.includes(t.episode)).map(t => t.episode));
  } catch { /* When storage is unavailable, keep saves for this tab. */ }
  let savedOnly = false;
  let results = TOOLS;
  let current;
  let copyTimer;
  let copyRequest = 0;
  $("kbd").textContent = /Mac/.test(navigator.platform) ? "⌘ K" : "Ctrl K";
  const options = ["", ...TOOL_CATEGORIES].map(value => {
    const option = new Option("", value);
    category.add(option);
    return option;
  });

  const rows = TOOLS.map(tool => {
    const row = $("#row").content.firstElementChild.cloneNode(true);
    const pick = row.querySelector(".pick");
    const link = row.querySelector("a");
    row.querySelector("img").src = "./covers/" + tool.episode + ".jpg";
    row.querySelector("small").textContent = tool.episode + "  /  " + tool.category;
    row.querySelector("strong").textContent = tool.title;
    link.href = tool.url;
    link.setAttribute("aria-label", "Open " + tool.title + " in a new tab");
    link.title = "Open tool";
    pick.addEventListener("click", () => choose(tool, true));
    pick.addEventListener("keydown", event => {
      if (!["ArrowDown", "ArrowUp", "ArrowLeft", "ArrowRight"].includes(event.key)) return;
      event.preventDefault();
      event.stopPropagation();
      const columns = getComputedStyle($("#episodes")).gridTemplateColumns.split(" ").length;
      const delta = {ArrowDown:columns, ArrowUp:-columns, ArrowLeft:-1, ArrowRight:1};
      const target = results[results.indexOf(tool) + delta[event.key]];
      if (!target) return;
      rows[TOOLS.indexOf(target)].querySelector(".pick").focus();
    });
    $("#episodes").append(row);
    return row;
  });

  function motion(node, frames, duration) {
    node.getAnimations().forEach(animation => animation.cancel());
    if (!reduce.matches) node.animate(frames, {duration, easing: "cubic-bezier(.22,1,.36,1)"});
  }
  reduce.addEventListener("change", () => {
    if (reduce.matches) document.getAnimations().forEach(animation => animation.cancel());
  });

  function syncSaved() {
    const marked = saved.has(current?.episode);
    save.setAttribute("aria-pressed", String(marked));
    save.setAttribute("aria-label", marked ? "Remove from saved" : "Save tool");
    save.title = save.getAttribute("aria-label");
    savedFilter.setAttribute("aria-pressed", String(savedOnly));
    $("#saved-count").textContent = saved.size || "";
  }

  function resetCopy() {
    clearTimeout(copyTimer);
    copy.querySelector("span").textContent = "Copy URL";
    copy.removeAttribute("data-done");
  }

  function display(tool, animate = false) {
    const previous = current;
    current = tool;
    syncSaved();
    feature.hidden = !tool;
    rows.forEach((row, i) => {
      row.hidden = !results.includes(TOOLS[i]);
      row.querySelector(".pick").setAttribute("aria-current", String(TOOLS[i] === tool));
    });
    if (previous !== current) {
      copyRequest++;
      resetCopy();
    }
    if (!tool) return;
    const index = TOOLS.indexOf(tool);
    $("#number").textContent = "EPISODE " + tool.episode.slice(2);
    $("#track").replaceChildren(...results.map(t => {
      const mark = document.createElement("i");
      mark.classList.toggle("active", t === tool);
      return mark;
    }));
    $("#prev").disabled = $("#next").disabled = results.length < 2;
    if (tool === previous) return;
    poster.src = rows[index].querySelector("img").src;
    poster.alt = "Episode " + (index + 1) + " cover — " + tool.title;
    const [headline, ending, hook] = STORIES[tool.episode];
    const em = document.createElement("em");
    em.textContent = ending;
    $("#title").replaceChildren(headline + " ", em);
    $("#topic").textContent = tool.category;
    $("#hook").textContent = hook;
    stage(tool.episode);
    const metric = INDEX_METRICS[tool.episode];
    if (metric && $("#verdict-stamp")) {
      $("#verdict-stamp").dataset.tier = String(metric.tier);
      $("#stamp-verdict").textContent = metric.verdict;
      $("#stamp-lock").textContent = metric.lockIn;
      $("#stamp-delta").textContent = metric.delta;
    }
    document.querySelectorAll("#index-body tr").forEach(tr => {
      tr.setAttribute("aria-current", String(tr.dataset.episode === tool.episode));
    });
    $("#open").href = tool.url;
    $("#open").setAttribute("aria-label", "Open " + tool.title + " in a new tab");
    if (animate) {
      const direction = index > TOOLS.indexOf(previous) ? 1 : -1;
      motion($("#cover"), [{opacity: .55, transform: "translateX(" + direction * 16 + "px) scale(1.04)"}, {opacity: 1, transform: "none"}], 300);
      motion($("#details"), [{opacity: .55, transform: "translateY(5px)"}, {opacity: 1, transform: "none"}], 200);
      status.textContent = tool.episode + ", " + tool.title;
    }
  }

  function choose(tool, fromList = false) {
    display(tool, true);
    history.replaceState(null, "", "#" + tool.episode.toLowerCase());
    if (fromList) {
      feature.focus({preventScroll:true});
      feature.scrollIntoView({behavior: reduce.matches ? "instant" : "smooth", block:"start"});
    }
  }

  function step(delta) {
    if (results.length < 2) return;
    const next = results[(results.indexOf(current) + delta + results.length) % results.length];
    choose(next);
  }

  let otherTopics = false;
  function filter(preferred = current) {
    const anchor = $("#library").getBoundingClientRect().top;
    const editing = document.activeElement === search || document.activeElement === category;
    const pool = savedOnly ? TOOLS.filter(t => saved.has(t.episode)) : TOOLS;
    const matches = filterTools(pool, "", search.value);
    results = matches.filter(t => !category.value || t.category === category.value);
    options.forEach(option => {
      const n = matches.filter(t => !option.value || t.category === option.value).length;
      option.text = (option.value || "All topics") + " (" + n + ")";
    });
    $("#count").textContent = results.length + (results.length === 1 ? " tool" : " tools");
    $("#clear").hidden = !search.value;
    $("kbd").hidden = Boolean(search.value);
    $("#empty").hidden = results.length > 0;
    $(".heading h2").textContent = savedOnly ? "Saved tools" : "Seasons 1–2";
    const noSaves = savedOnly && !saved.size;
    $("#empty h3").textContent = noSaves ? "No saved tools yet" : "No matching tools";
    $("#empty p").textContent = noSaves ? "Use the bookmark beside a tool to save it here." :
      matches.length ? "Your search matches tools in other topics." : "Try a different episode or keyword.";
    otherTopics = matches.length > 0;
    $("#reset").textContent = otherTopics ? "Search all topics" : "Show all tools";
    const next = results.includes(preferred) ? preferred : results[0];
    display(next);
    if (editing && anchor < 90) {
      const shift = $("#library").getBoundingClientRect().top - anchor;
      if (shift) window.scrollBy(0, shift);
    }
    if (next && /^#ep\d+$/i.test(location.hash) && location.hash !== "#" + next.episode.toLowerCase()) {
      history.replaceState(null, "", "#" + next.episode.toLowerCase());
    }
  }

  function reset() {
    if (!otherTopics) {
      savedOnly = false;
      search.value = "";
    }
    category.value = "";
    filter();
    search.focus();
  }

  function route() {
    const target = TOOLS.find(t => t.episode === location.hash.slice(1).toUpperCase());
    if (target) {
      search.value = category.value = "";
      savedOnly = false;
      filter(target);
      window.scrollTo(0, 0);
    } else filter();
  }

  $("#prev").onclick = () => step(-1);
  $("#next").onclick = () => step(1);
  let start;
  poster.addEventListener("touchstart", e => { start = e.touches.length === 1 ? e.touches[0] : null; }, {passive:true});
  poster.addEventListener("touchend", e => {
    if (!start) return;
    const dx = e.changedTouches[0].clientX - start.clientX;
    const dy = e.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > Math.max(44, Math.abs(dy)*1.5)) step(dx < 0 ? 1 : -1);
    start = null;
  });
  save.onclick = () => {
    const id = current.episode;
    if (saved.has(id)) saved.delete(id);
    else saved.add(id);
    try { localStorage.setItem(key, JSON.stringify([...saved])); }
    catch { status.textContent = "Saved changes apply to this tab only."; }
    filter();
    if (!current) $("#reset").focus();
    else motion(save.querySelector("svg"), [{transform:"scale(.85)"},{transform:"scale(1.15)"},{transform:"none"}], 230);
  };
  savedFilter.onclick = () => {
    savedOnly = !savedOnly;
    search.value = category.value = "";
    filter();
    window.scrollTo(0,0);
  };

  copy.onclick = async () => {
    const request = ++copyRequest;
    const tool = current;
    const copied = await copyText(tool.url);
    if (request !== copyRequest) return;
    resetCopy();
    if (copied) {
      copy.dataset.done = "";
      copy.querySelector("span").textContent = "Copied";
      status.textContent = "Copied URL for " + tool.title;
      copyTimer = setTimeout(resetCopy, 1800);
    } else {
      $("#manual-url").value = tool.url;
      dialog.showModal();
      $("#manual-url").select();
    }
  };
  $("#close-copy-dialog").onclick = () => dialog.close();
  const receiptEpBtn = $("#receipt-ep");
  if (receiptEpBtn) {
    receiptEpBtn.onclick = () => {
      if (!current) return;
      const metric = INDEX_METRICS[current.episode];
      if (!metric) return;
      const spec = buildReceiptSpec("episode", { tool: current, metric });
      downloadReceiptPng(spec, () => {
        status.textContent = "Downloaded forensic receipt for " + current.episode;
      });
    };
  }

  const auditList = $("#audit-list");
  const auditTotal = $("#audit-total");
  const auditBreakdown = $("#audit-breakdown");
  const auditFixes = $("#audit-fixes");
  const presetBtns = [...document.querySelectorAll("[data-preset]")];
  const receiptAuditBtn = $("#receipt-audit");
  let activeAuditIds = new Set(AUDIT_ITEMS.filter((item) => item.defaultOn).map((item) => item.id));

  function syncPresetButtons() {
    const isTypical = AUDIT_ITEMS.every((item) => activeAuditIds.has(item.id) === item.defaultOn);
    const isAll = activeAuditIds.size === AUDIT_ITEMS.length;
    const isNone = activeAuditIds.size === 0;
    presetBtns.forEach((btn) => {
      const p = btn.dataset.preset;
      const match = (p === "typical" && isTypical) || (p === "all" && isAll) || (p === "none" && isNone);
      btn.setAttribute("aria-pressed", String(match));
    });
  }

  function renderAudit() {
    if (!auditList) return;
    const summary = computeHouseholdAudit(AUDIT_ITEMS, activeAuditIds);
    auditTotal.textContent = "$" + summary.fiveYearTotal.toLocaleString("en-US");
    auditBreakdown.textContent = summary.count
      ? "$" + summary.annualTotal.toLocaleString("en-US") + "/yr · $" + summary.monthlyTotal.toLocaleString("en-US") + "/mo across " + summary.count + (summary.count === 1 ? " active trap" : " active traps")
      : "$0/yr · 0 active traps selected";

    auditList.replaceChildren(...AUDIT_ITEMS.map((item) => {
      const on = activeAuditIds.has(item.id);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "audit-item";
      btn.dataset.auditId = item.id;
      btn.setAttribute("aria-pressed", String(on));

      const top = document.createElement("span");
      top.className = "audit-item-top";

      const check = document.createElement("span");
      check.className = "audit-check";
      const box = document.createElement("span");
      box.className = "audit-box";
      box.setAttribute("aria-hidden", "true");
      box.textContent = "✓";
      const epText = document.createElement("span");
      epText.textContent = item.episode;
      check.append(box, epText);

      const leak = document.createElement("span");
      leak.className = "audit-leak";
      leak.textContent = "+$" + item.fiveYear.toLocaleString("en-US") + " / 5 yr";
      top.append(check, leak);

      const name = document.createElement("span");
      name.className = "audit-name";
      name.textContent = item.label;

      const rate = document.createElement("span");
      rate.className = "audit-rate";
      rate.textContent = item.rate;

      const fixTag = document.createElement("span");
      fixTag.className = "audit-fix-tag";
      fixTag.textContent = "Fix: " + item.fix;

      btn.append(top, name, rate, fixTag);
      btn.addEventListener("click", () => {
        if (activeAuditIds.has(item.id)) activeAuditIds.delete(item.id);
        else activeAuditIds.add(item.id);
        renderAudit();
      });
      return btn;
    }));

    if (summary.rankedFixes.length) {
      auditFixes.replaceChildren(...summary.rankedFixes.slice(0, 3).map((item) => {
        const tool = TOOLS.find((t) => t.episode === item.episode);
        const li = document.createElement("li");
        li.className = "audit-fix-row";

        const textWrap = document.createElement("div");
        textWrap.className = "audit-fix-text";
        const title = document.createElement("span");
        title.className = "audit-fix-title";
        title.textContent = item.episode + " · " + item.fix;
        const saveSpan = document.createElement("span");
        saveSpan.className = "audit-fix-save";
        saveSpan.textContent = "Save $" + item.fiveYear.toLocaleString("en-US") + " / 5 yr";
        textWrap.append(title, saveSpan);

        const openLink = document.createElement("a");
        openLink.className = "row-open";
        openLink.href = tool ? tool.url : "#" + item.episode.toLowerCase();
        if (tool) {
          openLink.target = "_blank";
          openLink.rel = "noopener noreferrer";
        }
        openLink.textContent = "Tool ↗";
        li.append(textWrap, openLink);
        return li;
      }));
    } else {
      const emptyLi = document.createElement("li");
      emptyLi.className = "audit-fix-row";
      const msg = document.createElement("span");
      msg.className = "audit-rate";
      msg.textContent = "No recurring traps active. Select any item on the left to model its 5-year leakage.";
      emptyLi.append(msg);
      auditFixes.replaceChildren(emptyLi);
    }

    syncPresetButtons();
  }

  presetBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const p = btn.dataset.preset;
      if (p === "typical") activeAuditIds = new Set(AUDIT_ITEMS.filter((item) => item.defaultOn).map((item) => item.id));
      else if (p === "all") activeAuditIds = new Set(AUDIT_ITEMS.map((item) => item.id));
      else activeAuditIds = new Set();
      renderAudit();
    });
  });

  if (receiptAuditBtn) {
    receiptAuditBtn.onclick = () => {
      const summary = computeHouseholdAudit(AUDIT_ITEMS, activeAuditIds);
      const spec = buildReceiptSpec("audit", { summary });
      downloadReceiptPng(spec, () => {
        receiptAuditBtn.dataset.done = "";
        const label = receiptAuditBtn.querySelector("span");
        if (label) label.textContent = "Receipt Downloaded (.png)";
        status.textContent = "Downloaded household verdict receipt PNG";
        setTimeout(() => {
          receiptAuditBtn.removeAttribute("data-done");
          if (label) label.textContent = "Download Verdict Receipt (.png)";
        }, 2000);
      });
    };
  }
  renderAudit();

  $("#reset").onclick = reset;
  $("#clear").onclick = () => { search.value = ""; filter(); search.focus(); };
  search.onfocus = () => {
    if (search.getBoundingClientRect().top > innerHeight * .45)
      $("#library").scrollIntoView({block:"start"});
  };
  search.oninput = () => filter();
  category.onchange = () => filter();
  search.onkeydown = event => {
    if (event.isComposing) return;
    if (event.key === "Escape") { event.preventDefault(); $("#clear").click(); }
    if (event.key === "Enter" && results.length === 1 && !event.repeat) $("#open").click();
    if (event.key === "ArrowDown" && results.length) {
      event.preventDefault();
      rows[TOOLS.indexOf(results[0])].querySelector(".pick").focus();
    }
  };
  document.addEventListener("keydown", event => {
    if (dialog.open || event.isComposing || event.altKey || event.shiftKey) return;
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      search.focus();
      search.select();
    } else if (!event.metaKey && !event.ctrlKey && !["INPUT","SELECT"].includes(event.target.tagName)) {
      if (event.key === "ArrowLeft") step(-1);
      if (event.key === "ArrowRight") step(1);
    }
  });
  window.addEventListener("hashchange", route);

  const indexBody = $("#index-body");
  const sortBtns = [...document.querySelectorAll(".sort-btn")];
  let indexSortMode = "lock";
  function renderIndex() {
    if (!indexBody) return;
    const ordered = sortIndexTools(TOOLS, indexSortMode);
    indexBody.replaceChildren(...ordered.map(tool => {
      const m = INDEX_METRICS[tool.episode];
      const tr = document.createElement("tr");
      tr.dataset.episode = tool.episode;
      tr.tabIndex = 0;
      tr.setAttribute("aria-current", String(current === tool));

      const tdEp = document.createElement("td");
      const epSpan = document.createElement("span");
      epSpan.className = "ep-code";
      epSpan.textContent = tool.episode;
      tdEp.append(epSpan);

      const tdTrap = document.createElement("td");
      const tTitle = document.createElement("span");
      tTitle.className = "trap-title";
      tTitle.textContent = tool.title;
      const tBasis = document.createElement("span");
      tBasis.className = "trap-basis";
      tBasis.textContent = m.basis;
      tdTrap.append(tTitle, tBasis);

      const tdStamp = document.createElement("td");
      const sPill = document.createElement("span");
      sPill.className = "stamp-pill";
      sPill.textContent = m.verdict;
      tdStamp.append(sPill);

      const tdLock = document.createElement("td");
      const lPill = document.createElement("span");
      lPill.className = "tier-pill";
      lPill.dataset.tier = String(m.tier);
      lPill.textContent = m.lockIn;
      tdLock.append(lPill);

      const tdGap = document.createElement("td");
      const gMain = document.createElement("span");
      gMain.className = "gap-main";
      gMain.textContent = m.delta;
      const gSub = document.createElement("span");
      gSub.className = "gap-sub";
      gSub.textContent = m.benchmark;
      tdGap.append(gMain, gSub);

      const tdAct = document.createElement("td");
      const openLink = document.createElement("a");
      openLink.className = "row-open";
      openLink.href = tool.url;
      openLink.target = "_blank";
      openLink.rel = "noopener noreferrer";
      openLink.textContent = "Open ↗";
      openLink.addEventListener("click", e => e.stopPropagation());
      tdAct.append(openLink);

      tr.append(tdEp, tdTrap, tdStamp, tdLock, tdGap, tdAct);
      tr.addEventListener("click", () => choose(tool, true));
      tr.addEventListener("keydown", e => {
        if (e.key === "Enter" || e.key === " ") {
          if (e.target === openLink) return;
          e.preventDefault();
          choose(tool, true);
        }
      });
      return tr;
    }));
  }
  sortBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      indexSortMode = btn.dataset.sort;
      sortBtns.forEach(b => b.setAttribute("aria-pressed", String(b === btn)));
      renderIndex();
    });
  });
  renderIndex();
  route();
}

if (typeof document !== "undefined") initHub();
