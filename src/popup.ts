import type { DomainInfo, TechItem, ThemeMode, MessageResponse } from "./types";

// ═══════════════════════════════════════════════════════════════
// DOM Elements
// ═══════════════════════════════════════════════════════════════

const domainNameEl = document.getElementById("domain-name") as HTMLElement;
const loadingEl = document.getElementById("loading") as HTMLElement;
const errorEl = document.getElementById("error") as HTMLElement;
const errorMsgEl = document.getElementById("error-msg") as HTMLElement;

// Tabs
const tabAge = document.getElementById("tab-age") as HTMLButtonElement;
const tabTech = document.getElementById("tab-tech") as HTMLButtonElement;
const panelAge = document.getElementById("panel-age") as HTMLElement;
const panelTech = document.getElementById("panel-tech") as HTMLElement;

// Age display
const ageYearsEl = document.getElementById("age-years") as HTMLElement;
const ageMonthsEl = document.getElementById("age-months") as HTMLElement;
const ageDaysEl = document.getElementById("age-days") as HTMLElement;
const ageLabelEl = document.getElementById("age-label") as HTMLElement;
const ageRingEl = document.querySelector("#age-ring") as unknown as SVGCircleElement;

// Info fields
const creationDateEl = document.getElementById("creation-date") as HTMLElement;
const expirationDateEl = document.getElementById("expiration-date") as HTMLElement;
const updatedDateEl = document.getElementById("updated-date") as HTMLElement;
const registrarEl = document.getElementById("registrar") as HTMLElement;
const statusEl = document.getElementById("status") as HTMLElement;

// Tech
const techLoadingEl = document.getElementById("tech-loading") as HTMLElement;
const techResultsEl = document.getElementById("tech-results") as HTMLElement;
const techEmptyEl = document.getElementById("tech-empty") as HTMLElement;

// Theme
const themeToggleEl = document.getElementById("theme-toggle") as HTMLButtonElement;

// ═══════════════════════════════════════════════════════════════
// Theme Management
// ═══════════════════════════════════════════════════════════════

const THEME_ORDER: ThemeMode[] = ["dark", "light", "system"];
let currentTheme: ThemeMode = "dark";

async function loadTheme(): Promise<void> {
  try {
    const result = await chrome.storage.local.get("theme");
    if (result.theme && THEME_ORDER.includes(result.theme as ThemeMode)) {
      currentTheme = result.theme as ThemeMode;
    }
  } catch {
    // Default to dark
  }
  applyTheme(currentTheme);
}

function applyTheme(theme: ThemeMode): void {
  document.documentElement.setAttribute("data-theme", theme);
  currentTheme = theme;

  // Update toggle title
  const labels: Record<ThemeMode, string> = {
    dark: "Dark mode (click for light)",
    light: "Light mode (click for system)",
    system: "System mode (click for dark)",
  };
  themeToggleEl.title = labels[theme];
}

async function cycleTheme(): Promise<void> {
  const idx = THEME_ORDER.indexOf(currentTheme);
  const next = THEME_ORDER[(idx + 1) % THEME_ORDER.length]!;
  applyTheme(next);
  try {
    await chrome.storage.local.set({ theme: next });
  } catch {
    // Storage may fail in some contexts
  }
}

themeToggleEl.addEventListener("click", cycleTheme);

// ═══════════════════════════════════════════════════════════════
// Tab Switching
// ═══════════════════════════════════════════════════════════════

let currentTabId: number | null = null;
let techLoaded = false;
let currentDomain: string | null = null;

function switchTab(tab: "age" | "tech"): void {
  // Deactivate all
  tabAge.classList.remove("tab--active");
  tabTech.classList.remove("tab--active");
  panelAge.classList.add("hidden");
  panelTech.classList.add("hidden");

  if (tab === "age") {
    tabAge.classList.add("tab--active");
    panelAge.classList.remove("hidden");
  } else if (tab === "tech") {
    tabTech.classList.add("tab--active");
    panelTech.classList.remove("hidden");

    // Load tech stack on first tab switch
    if (!techLoaded && currentTabId !== null) {
      loadTechStack(currentTabId);
    }
  }
}

tabAge.addEventListener("click", () => switchTab("age"));
tabTech.addEventListener("click", () => switchTab("tech"));

// ═══════════════════════════════════════════════════════════════
// Helpers
// ═══════════════════════════════════════════════════════════════

function extractDomain(url: string): string {
  try {
    const hostname = new URL(url).hostname;
    const parts = hostname.split(".");
    if (parts.length > 2) {
      const twoPartTLDs = ["co.uk", "com.au", "co.jp", "co.in", "com.br", "co.kr", "org.uk", "net.au", "ac.uk", "gov.uk"];
      const lastTwo = parts.slice(-2).join(".");
      if (twoPartTLDs.includes(lastTwo)) {
        return parts.slice(-3).join(".");
      }
      return parts.slice(-2).join(".");
    }
    return hostname;
  } catch {
    return url;
  }
}

function formatDate(dateStr: string | null): string {
  if (!dateStr) return "—";
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function getAgeCategory(totalDays: number): { label: string; color: string; gradient: string } {
  if (totalDays < 180) {
    return { label: "Very New", color: "#ff6b6b", gradient: "linear-gradient(135deg, #ff6b6b, #ee5a24)" };
  } else if (totalDays < 365) {
    return { label: "New", color: "#ffa502", gradient: "linear-gradient(135deg, #ffa502, #ff6348)" };
  } else if (totalDays < 365 * 3) {
    return { label: "Growing", color: "#f9ca24", gradient: "linear-gradient(135deg, #f9ca24, #f0932b)" };
  } else if (totalDays < 365 * 10) {
    return { label: "Established", color: "#26de81", gradient: "linear-gradient(135deg, #26de81, #20bf6b)" };
  } else {
    return { label: "Veteran", color: "#4bcffa", gradient: "linear-gradient(135deg, #4bcffa, #3742fa)" };
  }
}

function getStatusBadge(status: string): string {
  const cleaned = status.replace(/\s+/g, " ").trim().toLowerCase();
  let variant = "neutral";
  if (cleaned.includes("active") || cleaned.includes("ok")) variant = "success";
  else if (cleaned.includes("hold") || cleaned.includes("locked")) variant = "warning";
  else if (cleaned.includes("delete") || cleaned.includes("pendingdelete")) variant = "danger";

  const label = cleaned
    .replace("client", "")
    .replace("server", "")
    .replace("prohibited", " lock")
    .replace("transfer", "xfer")
    .trim();

  return `<span class="badge badge--${variant}">${label}</span>`;
}

// ═══════════════════════════════════════════════════════════════
// Ring Animation
// ═══════════════════════════════════════════════════════════════

function animateRing(totalDays: number, color: string): void {
  const circumference = 2 * Math.PI * 54;
  ageRingEl.style.strokeDasharray = `${circumference}`;

  const maxDays = 365 * 20;
  const fraction = Math.min(totalDays / maxDays, 1);
  const offset = circumference * (1 - fraction);

  ageRingEl.style.stroke = color;

  requestAnimationFrame(() => {
    ageRingEl.style.strokeDashoffset = `${circumference}`;
    requestAnimationFrame(() => {
      ageRingEl.style.transition = "stroke-dashoffset 1.2s cubic-bezier(0.4, 0, 0.2, 1)";
      ageRingEl.style.strokeDashoffset = `${offset}`;
    });
  });
}

// ═══════════════════════════════════════════════════════════════
// Display Domain Age Results
// ═══════════════════════════════════════════════════════════════

function displayResult(info: DomainInfo): void {
  loadingEl.classList.add("hidden");
  panelAge.classList.remove("hidden");

  panelAge.style.opacity = "0";
  panelAge.style.transform = "translateY(10px)";
  requestAnimationFrame(() => {
    panelAge.style.transition = "opacity 0.4s ease, transform 0.4s ease";
    panelAge.style.opacity = "1";
    panelAge.style.transform = "translateY(0)";
  });

  if (info.age) {
    const category = getAgeCategory(info.age.totalDays);

    ageYearsEl.textContent = String(info.age.years);
    ageMonthsEl.textContent = `${info.age.months}m`;
    ageDaysEl.textContent = `${info.age.days}d`;
    ageLabelEl.textContent = category.label;
    ageLabelEl.style.background = category.gradient;
    ageLabelEl.style.webkitBackgroundClip = "text";
    ageLabelEl.style.webkitTextFillColor = "transparent";

    animateRing(info.age.totalDays, category.color);
  } else {
    ageYearsEl.textContent = "?";
    ageMonthsEl.textContent = "";
    ageDaysEl.textContent = "";
    ageLabelEl.textContent = "Unknown";
  }

  creationDateEl.textContent = formatDate(info.creationDate);
  expirationDateEl.textContent = formatDate(info.expirationDate);
  updatedDateEl.textContent = formatDate(info.updatedDate);
  registrarEl.textContent = info.registrar || "—";

  if (info.status.length > 0) {
    statusEl.innerHTML = info.status.map(getStatusBadge).join("");
  } else {
    statusEl.textContent = "—";
  }
}

// ═══════════════════════════════════════════════════════════════
// Display Tech Stack Results
// ═══════════════════════════════════════════════════════════════

const CATEGORY_LABELS: Record<string, string> = {
  framework: "Frameworks",
  library: "Libraries",
  css: "CSS / UI",
  cms: "CMS / Platforms",
  analytics: "Analytics & Marketing",
  cdn: "CDN / Hosting",
  fonts: "Fonts & Icons",
  security: "Security",
  tools: "Developer Tools",
  server: "Server / Backend",
};

const CATEGORY_ORDER = ["framework", "library", "css", "cms", "analytics", "cdn", "fonts", "security", "tools", "server"];

function displayTechStack(techs: TechItem[]): void {
  techLoadingEl.classList.add("hidden");

  if (techs.length === 0) {
    techEmptyEl.classList.remove("hidden");
    return;
  }

  techResultsEl.classList.remove("hidden");

  // Group by category
  const grouped: Record<string, TechItem[]> = {};
  for (const tech of techs) {
    if (!grouped[tech.category]) {
      grouped[tech.category] = [];
    }
    grouped[tech.category]!.push(tech);
  }

  // Build HTML
  let html = "";

  // Summary bar
  html += `<div class="tech-summary">
    <span class="tech-summary__count">${techs.length}</span>
    <span class="tech-summary__label">technologies detected</span>
  </div>`;

  // Categories
  for (const cat of CATEGORY_ORDER) {
    const items = grouped[cat];
    if (!items || items.length === 0) continue;

    html += `<div class="tech-category">
      <div class="tech-category__header">
        <span class="tech-category__label">${CATEGORY_LABELS[cat] || cat}</span>
        <span class="tech-category__count">${items.length}</span>
      </div>
      <div class="tech-category__items">`;

    for (const tech of items) {
      html += `<div class="tech-chip">
        <span class="tech-chip__icon">${tech.icon}</span>
        <span class="tech-chip__name">${tech.name}</span>
        ${tech.version ? `<span class="tech-chip__version">v${tech.version}</span>` : ""}
      </div>`;
    }

    html += `</div></div>`;
  }

  techResultsEl.innerHTML = html;
}

async function loadTechStack(tabId: number): Promise<void> {
  techLoaded = true;

  try {
    // Single unified detector handles both DOM + globals (via script injection)
    const results = await chrome.scripting.executeScript({
      target: { tabId },
      files: ["detector.js"],
    });

    const techs = (results[0]?.result as TechItem[] | null) || [];
    displayTechStack(techs);
  } catch (err) {
    console.error("[DomainAge] Tech detection failed:", err);
    displayTechStack([]);
  }
}

// ═══════════════════════════════════════════════════════════════
// Error Display
// ═══════════════════════════════════════════════════════════════

function displayError(message: string): void {
  loadingEl.classList.add("hidden");
  panelAge.classList.add("hidden");
  panelTech.classList.add("hidden");
  document.querySelector(".tabs")?.classList.add("hidden");
  errorEl.classList.remove("hidden");
  errorMsgEl.textContent = message;
}

// ═══════════════════════════════════════════════════════════════
// Main Init
// ═══════════════════════════════════════════════════════════════

async function init(): Promise<void> {
  // Load theme first
  await loadTheme();

  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    if (!tab?.url || !tab.id) {
      displayError("Cannot access the current tab URL.");
      return;
    }

    const url = tab.url;
    currentTabId = tab.id;

    // Check for non-web pages
    if (
      url.startsWith("chrome://") ||
      url.startsWith("chrome-extension://") ||
      url.startsWith("about:") ||
      url.startsWith("edge://")
    ) {
      displayError("Not available for browser internal pages.");
      return;
    }

    const domain = extractDomain(url);
    domainNameEl.textContent = domain;
    currentDomain = domain;

    // Fetch domain age
    chrome.runtime.sendMessage(
      { action: "getDomainAge", domain },
      (response: MessageResponse) => {
        if (chrome.runtime.lastError) {
          displayError(chrome.runtime.lastError.message || "Failed to connect to background service.");
          return;
        }

        if (response.success && response.data) {
          displayResult(response.data);
        } else {
          displayError(response.error || "Failed to fetch domain information.");
        }
      }
    );
  } catch (err) {
    displayError("An unexpected error occurred.");
    console.error(err);
  }
}

document.addEventListener("DOMContentLoaded", init);
