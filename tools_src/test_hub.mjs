import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { createContext, runInContext } from "node:vm";

const read = (name) => readFileSync(new URL(`../${name}`, import.meta.url), "utf8");
const html = read("index.html");
const styles = read("styles.css");
const app = read("app.js");
const data = read("tools-data.js");
const expectedCsp = "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none';";
const channelUrl = "https://www.youtube.com/@ZeroMythLabs";
const xUrl = "https://x.com/yooeyou";
const host = "https://yoxm.github.io/";
const expectedCategories = [
  "Privacy & Security",
  "Documents & Storage",
  "Hardware & Network",
  "Personal Finance",
];

const expectedTools = [
  ["EP01", "Local PDF Studio", "local-pdf-studio", "Documents & Storage"],
  ["EP02", "Browser Fingerprint Auditor", "browser-fingerprint-auditor", "Privacy & Security"],
  ["EP03", "Chrome Extension Permission Scanner", "chrome-extension-scanner", "Privacy & Security"],
  ["EP04", "Cloud vs NAS Break-Even Calculator", "cloud-vs-nas-calculator", "Documents & Storage"],
  ["EP05", "Passkey Lockout Simulator", "passkey-lockout-simulator", "Privacy & Security"],
  ["EP06", "Printer Ink Ransom Simulator", "printer-ink-cost-simulator", "Hardware & Network"],
  ["EP07", "Local Document & Note Migrator", "local-doc-migrator", "Documents & Storage"],
  ["EP08", "VPN vs Encrypted DNS Matrix", "vpn-vs-dns-matrix", "Privacy & Security"],
  ["EP09", "Wi-Fi Wall Loss & Mesh Simulator", "wifi-wall-loss-simulator", "Hardware & Network"],
  ["EP10", "Expense Ratio Fee-Drag Simulator", "fee-drag-simulator", "Personal Finance"],
  ["EP11", "Rent vs Buy Break-Even Simulator", "rent-vs-buy-simulator", "Personal Finance"],
  ["EP12", "Data Broker Opt-Out Studio", "data-broker-optout-studio", "Privacy & Security"],
  ["EP13", "Battery Limit vs. Swap Simulator", "battery-limit-roi-simulator", "Hardware & Network"],
  ["EP14", "After-Tax HYSA vs. T-Bill Desk", "after-tax-yield-ladder", "Personal Finance"],
  ["EP15", "AI Subscription vs. Token Meter", "ai-subscription-vs-api-meter", "Hardware & Network"],
  ["EP16", "NVR Bitrate & 5-Year Ransom Planner", "camera-cloud-vs-local-nvr", "Hardware & Network"],
  ["EP17", "Roth vs. Traditional Bracket Auditor", "roth-vs-traditional-bracket-auditor", "Personal Finance"],
  ["EP18", "Water Filter & NSF Spec Bench", "water-filter-nsf-cost-auditor", "Hardware & Network"],
  ["EP19", "Coupon Breakage Auditor", "credit-card-coupon-breakage-auditor", "Personal Finance"],
  ["EP20", "UPS LiFePO4 Hold-Up Bench", "ups-lifepo4-holdup-calculator", "Hardware & Network"],
  ["EP21", "Carrier Bill-Credit Auditor", "carrier-bill-credit-auditor", "Personal Finance"],
  ["EP22", "Mortgage Payoff vs. Invest", "mortgage-payoff-vs-invest-simulator", "Personal Finance"],
];

function makeContext(globals = {}) {
  const vm = createContext(globals);
  runInContext(data, vm, { filename: "tools-data.js" });
  runInContext(app, vm, { filename: "app.js" });
  return vm;
}

const context = makeContext();
const catalog = JSON.parse(runInContext("JSON.stringify(TOOLS)", context));

function episodes(category, query) {
  Object.assign(context, { category, query });
  return JSON.parse(runInContext(
    "JSON.stringify(filterTools(TOOLS, category, query).map(tool => tool.episode))",
    context,
  ));
}

test("exact CSP appears once in the head, before every style and script", () => {
  const head = html.match(/<head\b[^>]*>[\s\S]*?<\/head>/i)[0];
  const policies = [...html.matchAll(/<meta\b[^>]*\bhttp-equiv="Content-Security-Policy"[^>]*>/gi)];
  assert.equal(policies.length, 1);
  const [policy] = policies;
  assert.ok(head.includes(policy[0]));
  assert.equal(policy[0].match(/\bcontent="([^"]*)"/i)?.[1], expectedCsp);

  const styleAndScripts = html.matchAll(/<(?:style\b|script\b|link\b[^>]*\brel="stylesheet")/gi);
  for (const resource of styleAndScripts) assert.ok(resource.index > policy.index);
});

test("only local classic scripts and a local stylesheet are loaded", () => {
  const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
  assert.deepEqual(scripts.map(([, attributes]) => attributes.match(/\bsrc="([^"]+)"/)?.[1]), [
    "./tools-data.js", "./app.js",
  ]);
  for (const [, attributes, body] of scripts) {
    assert.equal(body.trim(), "");
    assert.match(attributes, /\bdefer\b/);
    assert.doesNotMatch(attributes, /\b(?:async|type)\s*(?:=|$)/);
  }

  const stylesheets = [...html.matchAll(/<link\b[^>]*\brel="stylesheet"[^>]*>/gi)];
  assert.deepEqual(stylesheets.map(([tag]) => tag.match(/\bhref="([^"]+)"/i)?.[1]), ["./styles.css"]);
  assert.doesNotMatch(html, /<style\b|\s(?:style|on[a-z]+)\s*=/i);
  assert.doesNotMatch(styles, /@import\b|url\s*\(/i);
});

test("all outbound URLs are the exact tool, YouTube and X destinations", () => {
  const permitted = [...expectedTools.map(([, , slug]) => `${host}${slug}/`), channelUrl, xUrl].sort();
  const urls = new Set(`${html}\n${styles}\n${app}\n${data}`.match(/(?:https?:)?\/\/[\w.-]+[^\s"'<>`()\]]*/gi));
  assert.deepEqual([...urls].sort(), permitted);
  const remoteMarkup = [...html.matchAll(/<([\w-]+)\b[^>]*?\s(href|src|srcset)="((?:https?:)?\/\/[^"\s]+)"/gi)];
  assert.deepEqual(remoteMarkup.map(([, tag, attr, url]) => [tag, attr, url]), [["a", "href", channelUrl], ["a", "href", xUrl]]);
  assert.doesNotMatch(html, /<\s*(?:form|iframe|base)\b|\s(?:ping|srcset)\s*=/i);
});

test("site sources contain no programmatic network APIs", () => {
  for (const [name, source] of Object.entries({ html, styles, app, data })) {
    assert.doesNotMatch(source, /\b(?:fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon)\b/i, name);
  }
});

test("the catalog contains all 22 episodes with exact titles, categories, and URLs in order", () => {
  assert.deepEqual(
    catalog.map(({ episode, title, url, category }) => [episode, title, url, category]),
    expectedTools.map(([episode, title, slug, category]) => [episode, title, `${host}${slug}/`, category]),
  );
  for (const { episode, hook, tags } of catalog) {
    assert.match(hook, /^\S[^\r\n]+\.$/, episode);
    assert.ok(tags.length > 0 && tags.every((tag) => typeof tag === "string" && tag.trim()), episode);
  }
});

test("category filters return the expected episode IDs", () => {
  assert.deepEqual(JSON.parse(runInContext("JSON.stringify(TOOL_CATEGORIES)", context)), expectedCategories);
  assert.deepEqual(episodes("", "  "), expectedTools.map(([episode]) => episode));
  assert.deepEqual(episodes("Privacy & Security", ""), ["EP02", "EP03", "EP05", "EP08", "EP12"]);
  assert.deepEqual(episodes("Documents & Storage", ""), ["EP01", "EP04", "EP07"]);
  assert.deepEqual(episodes("Hardware & Network", ""), ["EP06", "EP09", "EP13", "EP15", "EP16", "EP18", "EP20"]);
  assert.deepEqual(episodes("Personal Finance", ""), ["EP10", "EP11", "EP14", "EP17", "EP19", "EP21", "EP22"]);
});

test("search matches titles, episode IDs, problem statements, and tags", () => {
  assert.deepEqual(episodes("", "permission scanner"), ["EP03"]);
  assert.deepEqual(episodes("", "  ｅｐ０９  "), ["EP09"]);
  assert.deepEqual(episodes("", "  0.03%  "), ["EP10"]);
  assert.deepEqual(episodes("", "webAuthn"), ["EP05"]);
  assert.deepEqual(episodes("", "Ep07\tNotion OBSIDIAN"), ["EP07"]);
  assert.deepEqual(episodes("", "wifi"), ["EP09"]);
});

test("search combines with categories and returns an empty result for unmatched terms", () => {
  assert.deepEqual(episodes("Privacy & Security", "offline"), ["EP03"]);
  assert.deepEqual(episodes("Documents & Storage", "offline"), ["EP01"]);
  assert.deepEqual(episodes("Hardware & Network", "offline"), []);
  assert.deepEqual(episodes("", "pdf impossible-query"), []);
  assert.deepEqual(episodes("", "mortgage"), ["EP11", "EP22"]);
  assert.deepEqual(episodes("", ""), expectedTools.map(([episode]) => episode));
});

test("the modern clipboard path writes the exact tool URL", async () => {
  let written;
  const vm = makeContext({ navigator: { clipboard: { writeText: async (text) => { written = text; } } } });
  assert.equal(await runInContext("copyText(TOOLS[0].url)", vm), true);
  assert.equal(written, catalog[0].url);
});

test("when clipboard permission is denied, the local fallback copies, cleans up, and restores focus", async () => {
  const events = [];
  const source = {
    focus: () => events.push("focus source"),
    select: () => events.push("select source"),
    remove: () => events.push("remove source"),
  };
  const vm = makeContext({ navigator: { clipboard: { writeText: async () => { throw new Error("Denied"); } } } });
  vm.document = {
    activeElement: { focus: () => events.push("restore focus") },
    createElement: () => source,
    body: { append: () => events.push("append source") },
    execCommand: (command) => {
      events.push(command);
      assert.equal(source.value, catalog[0].url);
      return true;
    },
  };
  assert.equal(await runInContext("copyText(TOOLS[0].url)", vm), true);
  assert.deepEqual(events, ["append source", "focus source", "select source", "copy", "remove source", "restore focus"]);
});

test("episode shortcuts match exactly, including spaced and full-width input", () => {
  assert.deepEqual(episodes("", "ep1"), ["EP01"]);
  assert.deepEqual(episodes("", "Episode 9 wifi"), ["EP09"]);
  assert.deepEqual(episodes("", "ＥＰ ３"), ["EP03"]);
  assert.deepEqual(episodes("", "ep11"), ["EP11"]);
  assert.deepEqual(episodes("", "ep12"), ["EP12"]);
  assert.deepEqual(episodes("", "ep13"), ["EP13"]);
  assert.deepEqual(episodes("Personal Finance", "EP1"), []);
});

test("all episodes have a local cover, headline and an interactive stage", () => {
  const stories = runInContext("STORIES", context);
  for (const {episode} of catalog) {
    const cover = readFileSync(new URL("../covers/" + episode + ".jpg", import.meta.url));
    assert.equal(cover.readUInt16BE(0), 0xffd8);
    assert.equal(stories[episode].length, 3);
    assert.ok(stories[episode].every(Boolean));
    if (!["EP01", "EP02"].includes(episode)) {
      assert.ok(runInContext("SCENARIOS." + episode + " || CHECKS." + episode, context));
    }
  }
});

test("episode titles and cover phrases are searchable", () => {
  assert.deepEqual(episodes("", "still seen"), ["EP02"]);
  assert.deepEqual(episodes("", "bank tab"), ["EP03"]);
  assert.deepEqual(episodes("", "$2,200"), ["EP07"]);
  assert.deepEqual(episodes("", "bills forever"), ["EP12"]);
  assert.deepEqual(episodes("", "saves $19") , []);
  assert.deepEqual(episodes("", "save $19"), ["EP13"]);
});

test("demos use the episode assumptions", () => {
  const scenarios = runInContext("SCENARIOS", context);
  assert.equal(scenarios.EP07[5](1), "$219.99");
  assert.equal(scenarios.EP07[5](10), "$2,199.90");
  assert.equal(scenarios.EP09[5](5), "$3,000");
  assert.equal(scenarios.EP04[5](0), "1,200 GB");
  assert.equal(scenarios.EP12[5](5), "$645");
  assert.equal(scenarios.EP13[5](3), "1,971 hrs");
});

test("The Zero Myth Index covers all 22 episodes and sorts by lock-in severity", () => {
  const metrics = JSON.parse(runInContext("JSON.stringify(INDEX_METRICS)", context));
  for (const [episode] of expectedTools) {
    const m = metrics[episode];
    assert.ok(m, episode);
    assert.ok([1, 2, 3, 4].includes(m.tier), episode);
    assert.match(m.lockIn, /^L[1-4]\s·\s\S/, episode);
    assert.ok(m.verdict && m.benchmark && m.delta && m.basis, episode);
  }
  const byLock = JSON.parse(runInContext("JSON.stringify(sortIndexTools(TOOLS, 'lock').map(t => t.episode))", context));
  assert.deepEqual(byLock.slice(0, 3), ["EP05", "EP06", "EP12"]);
  const byEp = JSON.parse(runInContext("JSON.stringify(sortIndexTools(TOOLS, 'episode').map(t => t.episode))", context));
  assert.deepEqual(byEp, expectedTools.map(([ep]) => ep));
});

test("60-Second Household Ransom Checkup computes exact 5-year totals and receipt specs offline", () => {
  const auditItems = JSON.parse(runInContext("JSON.stringify(AUDIT_ITEMS)", context));
  assert.equal(auditItems.length, 8);
  const validEpisodes = new Set(expectedTools.map(([ep]) => ep));
  for (const item of auditItems) {
    assert.ok(validEpisodes.has(item.episode), item.id);
    assert.ok(Number.isInteger(item.fiveYear) && item.fiveYear > 0, item.id);
  }

  const typical = JSON.parse(runInContext(
    "JSON.stringify(computeHouseholdAudit(AUDIT_ITEMS, AUDIT_ITEMS.filter(i => i.defaultOn).map(i => i.id)))",
    context,
  ));
  assert.equal(typical.count, 4);
  assert.equal(typical.fiveYearTotal, 5816);
  assert.equal(typical.annualTotal, 1163);
  assert.equal(typical.rankedFixes[0].episode, "EP09");

  const allTraps = JSON.parse(runInContext(
    "JSON.stringify(computeHouseholdAudit(AUDIT_ITEMS, AUDIT_ITEMS.map(i => i.id)))",
    context,
  ));
  assert.equal(allTraps.count, 8);
  assert.equal(allTraps.fiveYearTotal, 11232);
  assert.equal(allTraps.rankedFixes[0].episode, "EP10");

  const zeroTraps = JSON.parse(runInContext(
    "JSON.stringify(computeHouseholdAudit(AUDIT_ITEMS, []))",
    context,
  ));
  assert.equal(zeroTraps.count, 0);
  assert.equal(zeroTraps.fiveYearTotal, 0);

  const epReceipt = JSON.parse(runInContext(
    "JSON.stringify(buildReceiptSpec('episode', { tool: TOOLS[11], metric: INDEX_METRICS.EP12 }))",
    context,
  ));
  assert.equal(epReceipt.filename, "zero-myth-lab-ep12-receipt.png");
  assert.equal(epReceipt.impactValue, "$645 / 5 yr");
  assert.match(epReceipt.footerRight, /#ep12$/);

  const auditReceipt = JSON.parse(runInContext(
    "JSON.stringify(buildReceiptSpec('audit', { summary: computeHouseholdAudit(AUDIT_ITEMS, AUDIT_ITEMS.filter(i => i.defaultOn).map(i => i.id)) }))",
    context,
  ));
  assert.equal(auditReceipt.filename, "zero-myth-lab-household-receipt.png");
  assert.equal(auditReceipt.impactValue, "$5,816 / 5 yr");
  assert.match(auditReceipt.footerRight, /#audit$/);
});
