/**
 * JS globals tech detection — injected via chrome.scripting.executeScript
 * Runs in MAIN world (page context). Must be a self-contained IIFE.
 */
(() => {
  const techs: { name: string; category: string; icon: string; version?: string }[] = [];
  const found = new Set<string>();
  const w = window as any;

  const add = (name: string, category: string, icon: string, version?: string) => {
    if (!found.has(name)) {
      found.add(name);
      techs.push({ name, category, icon, version });
    }
  };

  // ─── Frameworks ────────────────────────────────────────────
  if (w.React || w.__REACT_DEVTOOLS_GLOBAL_HOOK__) {
    add("React", "framework", "⚛️", w.React?.version);
  }

  if (w.__NEXT_DATA__ || w.next) {
    add("Next.js", "framework", "▲", w.next?.version);
  }

  if (w.Vue || w.__VUE__) {
    add("Vue.js", "framework", "💚", w.Vue?.version);
  }

  if (w.__NUXT__ || w.$nuxt || w.useNuxtApp) {
    add("Nuxt", "framework", "💚");
  }

  if (w.ng || w.angular || w.getAllAngularRootElements) {
    add("Angular", "framework", "🅰️", w.angular?.version?.full);
  }

  if (w.__svelte || w.__SVELTE || w.__sveltekit) {
    add("Svelte", "framework", "🔥");
  }

  if (w.Ember) {
    add("Ember.js", "framework", "🐹", w.Ember.VERSION);
  }

  if (w.Backbone) {
    add("Backbone.js", "library", "🦴", w.Backbone.VERSION);
  }

  // ─── Libraries ─────────────────────────────────────────────
  if (w.jQuery || (w.$ && w.$.fn && w.$.fn.jquery)) {
    add("jQuery", "library", "📘", w.jQuery?.fn?.jquery || w.$?.fn?.jquery);
  }

  if (w._ && w._.VERSION && w._.each) {
    add("Lodash", "library", "📦", w._.VERSION);
  }

  if (w.THREE) {
    add("Three.js", "library", "🎮", w.THREE.REVISION);
  }

  if (w.gsap) {
    add("GSAP", "library", "✨", w.gsap.version);
  }

  if (w.d3 && w.d3.select) {
    add("D3.js", "library", "📊", w.d3.version);
  }

  if (w.moment) add("Moment.js", "library", "📅", w.moment.version);
  if (w.dayjs) add("Day.js", "library", "📅");
  if (w.axios) add("Axios", "library", "📡");
  if (w.io && w.io.connect) add("Socket.IO", "library", "🔌");
  if (w.Chart) add("Chart.js", "library", "📊");

  // ─── Analytics ─────────────────────────────────────────────
  if (w.ga || w.gtag || w.google_tag_data) {
    add("Google Analytics", "analytics", "📈");
  }

  if (w.google_tag_manager || w.dataLayer) {
    add("Google Tag Manager", "analytics", "🏷️");
  }

  if (w.fbq) add("Facebook Pixel", "analytics", "📘");
  if (w.hj || w._hjSettings) add("Hotjar", "analytics", "🔥");
  if (w.mixpanel) add("Mixpanel", "analytics", "📉");
  if (w.analytics && typeof w.analytics.identify === "function") add("Segment", "analytics", "📊");
  if (w.heap && w.heap.track) add("Heap", "analytics", "📊");
  if (w.clarity) add("Microsoft Clarity", "analytics", "🔍");

  // ─── CMS / Platforms ───────────────────────────────────────
  if (w.Shopify) add("Shopify", "cms", "🛒");
  if (w.wp && (w.wp.customize || w.wp.ajax || w.wp.blocks)) add("WordPress", "cms", "📝");
  if (w.Webflow) add("Webflow", "cms", "🌊");
  if (w.Wix) add("Wix", "cms", "🔷");

  // ─── Services ──────────────────────────────────────────────
  if (w.Stripe) add("Stripe", "tools", "💳");
  if (w.paypal) add("PayPal", "tools", "💳");
  if (w.Sentry || w.__SENTRY__) add("Sentry", "tools", "🐛");
  if (w.grecaptcha) add("reCAPTCHA", "security", "🛡️");
  if (w.hcaptcha) add("hCaptcha", "security", "🛡️");
  if (w.Intercom) add("Intercom", "tools", "💬");
  if (w.$crisp || w.CRISP_WEBSITE_ID) add("Crisp", "tools", "💬");
  if (w.zE || w.Zendesk) add("Zendesk", "tools", "💬");
  if (w.drift) add("Drift", "tools", "💬");
  if (w.Tawk_API) add("Tawk.to", "tools", "💬");

  // ─── Build info ────────────────────────────────────────────
  if (w.webpackChunk || w.__webpack_modules__ || w.webpackJsonp) {
    add("Webpack", "tools", "📦");
  }

  if (w.__vite_plugin_react_preamble_installed__ || w.__vite__) {
    add("Vite", "tools", "⚡");
  }

  return techs;
})();
