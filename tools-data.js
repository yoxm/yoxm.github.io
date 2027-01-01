"use strict";

const TOOL_CATEGORIES = [
  "Privacy & Security",
  "Documents & Storage",
  "Hardware & Network",
  "Personal Finance",
];

const TOOLS = [
  {
    episode: "EP01",
    title: "Local PDF Studio",
    url: "https://yoxm.github.io/local-pdf-studio/",
    category: "Documents & Storage",
    hook: "Merge, split, redact, and edit PDFs offline without $240/yr subscriptions.",
    tags: ["pdf editor", "acrobat", "combine", "redaction"],
  },
  {
    episode: "EP02",
    title: "Browser Fingerprint Auditor",
    url: "https://yoxm.github.io/browser-fingerprint-auditor/",
    category: "Privacy & Security",
    hook: "Test why Incognito mode still produces the exact same SHA-256 browser fingerprint.",
    tags: ["tracking", "private browsing", "canvas", "fingerprinting"],
  },
  {
    episode: "EP03",
    title: "Chrome Extension Permission Scanner",
    url: "https://yoxm.github.io/chrome-extension-scanner/",
    category: "Privacy & Security",
    hook: "Inspect CRX, ZIP, and manifest.json permission risks completely offline.",
    tags: ["browser add-ons", "host permissions", "manifest", "extension audit"],
  },
  {
    episode: "EP04",
    title: "Cloud vs NAS Break-Even Calculator",
    url: "https://yoxm.github.io/cloud-vs-nas-calculator/",
    category: "Documents & Storage",
    hook: "Model 10-year cloud storage creep vs local NAS hardware & drive replacement costs.",
    tags: ["network attached storage", "hard drives", "storage costs", "backup"],
  },
  {
    episode: "EP05",
    title: "Passkey Lockout Simulator",
    url: "https://yoxm.github.io/passkey-lockout-simulator/",
    category: "Privacy & Security",
    hook: "Stress-test multi-device passkey recovery paths and spot ecosystem deadlocks.",
    tags: ["account recovery", "authentication", "webauthn", "lost device"],
  },
  {
    episode: "EP06",
    title: "Printer Ink Ransom Simulator",
    url: "https://yoxm.github.io/printer-ink-cost-simulator/",
    category: "Hardware & Network",
    hook: "Compare cartridge subscriptions against tank and monochrome laser cost per page.",
    tags: ["printing", "inkjet", "toner", "ink tank"],
  },
  {
    episode: "EP07",
    title: "Local Document & Note Migrator",
    url: "https://yoxm.github.io/local-doc-migrator/",
    category: "Documents & Storage",
    hook: "Convert DOCX, HTML, and Notion ZIP exports to clean local Markdown in your browser.",
    tags: ["word", "text conversion", "obsidian", "notes"],
  },
  {
    episode: "EP08",
    title: "VPN vs Encrypted DNS Matrix",
    url: "https://yoxm.github.io/vpn-vs-dns-matrix/",
    category: "Privacy & Security",
    hook: "Compare what ISPs, VPNs, and free encrypted DNS (DoH/DoT) can actually see.",
    tags: ["dns over https", "dns over tls", "internet provider", "visibility"],
  },
  {
    episode: "EP09",
    title: "Wi-Fi Wall Loss & Mesh Simulator",
    url: "https://yoxm.github.io/wifi-wall-loss-simulator/",
    category: "Hardware & Network",
    hook: "Model 2.4/5/6 GHz dB attenuation across drywall, brick, and concrete walls.",
    tags: ["wifi", "wireless", "router", "signal strength"],
  },
  {
    episode: "EP10",
    title: "Expense Ratio Fee-Drag Simulator",
    url: "https://yoxm.github.io/fee-drag-simulator/",
    category: "Personal Finance",
    hook: "Calculate the 35-year compounding cost of a 1.50% advisor and fund fee stack vs a 0.03% index ETF.",
    tags: ["etf", "mutual fund", "investment fees", "compound interest"],
  },
  {
    episode: "EP11",
    title: "Rent vs Buy Break-Even Simulator",
    url: "https://yoxm.github.io/rent-vs-buy-simulator/",
    category: "Personal Finance",
    hook: "Run exact amortization, closing-cost, maintenance, and opportunity-cost math.",
    tags: ["mortgage", "housing", "home ownership", "renting"],
  },
];

// Each headline has a short emphasized ending. Scenarios are illustrative, not live quotes.
const STORIES = {
  EP01: ["The $240", "PDF trap", "Fix a typo, merge pages or redact a PDF in Local PDF Studio. Your file stays in your browser."],
  EP02: ["Still visible", "in incognito", "See which details your browser reveals. Compare two windows with the Browser Fingerprint Auditor."],
  EP03: ["What can an", "extension read?", "Check the permissions inside a Chrome extension before you install it."],
  EP04: ["Your cloud", "storage bill", "See when your photo library outgrows a plan. Compare a decade of cloud bills with a home NAS."],
  EP05: ["One phone,", "all your keys", "Trace your recovery options before a lost device locks you out of your accounts."],
  EP06: ["The price", "of ink", "Compare five years of printing with cartridges, refillable tanks and a laser printer."],
  EP07: ["Your notes,", "your files", "Move documents and Notion exports to local Markdown with the Document & Note Migrator."],
  EP08: ["Who sees", "your traffic?", "Compare what an internet provider, VPN and encrypted DNS resolver can see."],
  EP09: ["Fast plan,", "slow Wi-Fi", "See how walls affect your signal and compare the cost of two internet plans."],
  EP10: ["The cost", "of 1.50%", "Compare fees over time with the Fee-Drag Simulator. Change the balance and assumptions in the full tool."],
  EP11: ["Rent or", "buy?", "Explore how the length of your stay changes the numbers in the break-even simulator."],
};
