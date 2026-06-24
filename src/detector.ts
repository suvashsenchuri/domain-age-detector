/**
 * Unified tech detector — injected via chrome.scripting.executeScript
 * Runs in ISOLATED world. Uses script-element injection for globals detection.
 * Must be a self-contained IIFE.
 */
(() => {
  const techs = [];
  const found = new Set();

  const add = (name, category, icon, version) => {
    if (!found.has(name)) {
      found.add(name);
      techs.push({ name, category, icon, version: version || undefined });
    }
  };

  // ═══════════════════════════════════════════════════════════
  // PART 1: DOM-based detection
  // ═══════════════════════════════════════════════════════════

  // ─── Meta Generator ────────────────────────────────────────
  const generatorMeta = document.querySelector('meta[name="generator"]');
  const generator = generatorMeta ? (generatorMeta.getAttribute("content") || "") : "";
  if (/wordpress/i.test(generator)) add("WordPress", "cms", "📝", (generator.match(/[\d.]+/) || [])[0]);
  if (/drupal/i.test(generator)) add("Drupal", "cms", "💧", (generator.match(/[\d.]+/) || [])[0]);
  if (/joomla/i.test(generator)) add("Joomla!", "cms", "🔵");
  if (/ghost/i.test(generator)) add("Ghost", "cms", "👻");
  if (/hugo/i.test(generator)) add("Hugo", "cms", "📐");
  if (/jekyll/i.test(generator)) add("Jekyll", "cms", "💎");
  if (/webflow/i.test(generator)) add("Webflow", "cms", "🌊");
  if (/wix/i.test(generator)) add("Wix", "cms", "🔷");
  if (/squarespace/i.test(generator)) add("Squarespace", "cms", "◼️");

  // ─── Collect all script sources ────────────────────────────
  const scriptEls = document.querySelectorAll("script[src]");
  const scriptSrcs = [];
  for (let i = 0; i < scriptEls.length; i++) {
    const src = scriptEls[i].getAttribute("src") || "";
    scriptSrcs.push(src.toLowerCase());
  }
  const allScripts = scriptSrcs.join(" ");

  // ─── Collect inline scripts ────────────────────────────────
  const inlineEls = document.querySelectorAll("script:not([src])");
  let inlineContent = "";
  for (let i = 0; i < Math.min(inlineEls.length, 30); i++) {
    inlineContent += (inlineEls[i].textContent || "").substring(0, 3000) + " ";
  }
  inlineContent = inlineContent.toLowerCase().substring(0, 30000);

  // ─── Collect stylesheets ───────────────────────────────────
  const linkEls = document.querySelectorAll('link[rel="stylesheet"][href]');
  const styleSrcs = [];
  for (let i = 0; i < linkEls.length; i++) {
    const href = linkEls[i].getAttribute("href") || "";
    styleSrcs.push(href.toLowerCase());
  }
  const allStyles = styleSrcs.join(" ");

  // ─── HTML snippet for attribute detection ──────────────────
  const bodyEl = document.body;
  const htmlSnippet = bodyEl ? bodyEl.innerHTML.substring(0, 10000).toLowerCase() : "";
  const fullHTML = document.documentElement.outerHTML.substring(0, 15000).toLowerCase();

  // ═══════════════════════════════════════════════════════════
  // Frameworks
  // ═══════════════════════════════════════════════════════════

  // React
  if (
    document.querySelector("[data-reactroot]") ||
    document.querySelector("[data-reactid]") ||
    htmlSnippet.indexOf("data-reactroot") !== -1 ||
    htmlSnippet.indexOf("_reactlistening") !== -1 ||
    allScripts.indexOf("react") !== -1 ||
    inlineContent.indexOf("__react") !== -1 ||
    inlineContent.indexOf("reactdom") !== -1
  ) {
    add("React", "framework", "⚛️");
  }

  // Next.js
  if (
    document.getElementById("__next") ||
    allScripts.indexOf("_next/") !== -1 ||
    document.querySelector('script[id="__NEXT_DATA__"]')
  ) {
    add("Next.js", "framework", "▲");
  }

  // Gatsby
  if (document.getElementById("___gatsby") || allScripts.indexOf("gatsby") !== -1) {
    add("Gatsby", "framework", "💜");
  }

  // Vue.js
  if (
    allScripts.indexOf("vue") !== -1 ||
    document.querySelector("[v-cloak]") ||
    document.querySelector("[data-server-rendered]") ||
    /data-v-[a-f0-9]/.test(htmlSnippet)
  ) {
    add("Vue.js", "framework", "💚");
  }

  // Nuxt
  if (
    document.getElementById("__nuxt") ||
    allScripts.indexOf("_nuxt/") !== -1 ||
    document.querySelector('script[id="__NUXT_DATA__"]') ||
    inlineContent.indexOf("__nuxt") !== -1
  ) {
    add("Nuxt", "framework", "💚");
  }

  // Angular
  const ngVersion = document.querySelector("[ng-version]");
  if (
    document.querySelector("[ng-app]") ||
    document.querySelector("[ng-controller]") ||
    ngVersion ||
    document.querySelector("app-root") ||
    allScripts.indexOf("angular") !== -1 ||
    fullHTML.indexOf("ng-version") !== -1
  ) {
    add("Angular", "framework", "🅰️", ngVersion ? ngVersion.getAttribute("ng-version") : undefined);
  }

  // Svelte / SvelteKit
  if (allScripts.indexOf("svelte") !== -1 || htmlSnippet.indexOf("svelte-") !== -1 || /class="s-[A-Za-z0-9_-]/.test(htmlSnippet)) {
    add("Svelte", "framework", "🔥");
  }
  if (document.querySelector("[data-sveltekit-reload]") || document.querySelector("[data-sveltekit-preload-data]")) {
    add("SvelteKit", "framework", "🔥");
  }

  // Astro
  if (document.querySelector("astro-island") || fullHTML.indexOf("astro-") !== -1) {
    add("Astro", "framework", "🚀");
  }

  // Remix
  if (allScripts.indexOf("remix") !== -1 || inlineContent.indexOf("__remixContext") !== -1) {
    add("Remix", "framework", "💿");
  }

  // Alpine.js
  if (document.querySelector("[x-data]") || allScripts.indexOf("alpine") !== -1) {
    add("Alpine.js", "library", "🏔️");
  }

  // HTMX
  if (document.querySelector("[hx-get]") || document.querySelector("[hx-post]") || document.querySelector("[hx-trigger]") || allScripts.indexOf("htmx") !== -1) {
    add("htmx", "library", "⚡");
  }

  // ═══════════════════════════════════════════════════════════
  // Libraries
  // ═══════════════════════════════════════════════════════════

  if (allScripts.indexOf("jquery") !== -1) add("jQuery", "library", "📘");
  if (allScripts.indexOf("lodash") !== -1) add("Lodash", "library", "📦");
  if (allScripts.indexOf("axios") !== -1) add("Axios", "library", "📡");
  if (allScripts.indexOf("three") !== -1) add("Three.js", "library", "🎮");
  if (allScripts.indexOf("gsap") !== -1 || allScripts.indexOf("greensock") !== -1) add("GSAP", "library", "✨");
  if (allScripts.indexOf("d3.min") !== -1 || allScripts.indexOf("/d3/") !== -1) add("D3.js", "library", "📊");
  if (allScripts.indexOf("moment") !== -1) add("Moment.js", "library", "📅");
  if (allScripts.indexOf("chart.js") !== -1 || allScripts.indexOf("chartjs") !== -1) add("Chart.js", "library", "📊");
  if (allScripts.indexOf("socket.io") !== -1) add("Socket.IO", "library", "🔌");
  if (allScripts.indexOf("rxjs") !== -1) add("RxJS", "library", "🔄");
  if (allScripts.indexOf("underscore") !== -1) add("Underscore.js", "library", "📦");

  // ═══════════════════════════════════════════════════════════
  // CSS Frameworks
  // ═══════════════════════════════════════════════════════════

  if (allStyles.indexOf("bootstrap") !== -1 || allScripts.indexOf("bootstrap") !== -1) add("Bootstrap", "css", "🅱️");
  if (allStyles.indexOf("tailwind") !== -1 || inlineContent.indexOf("tailwindcss") !== -1 || fullHTML.indexOf("tailwindcss") !== -1) add("Tailwind CSS", "css", "🌬️");
  if (allStyles.indexOf("bulma") !== -1) add("Bulma", "css", "🟢");
  if (allStyles.indexOf("materialize") !== -1 || allStyles.indexOf("material-components") !== -1) add("Material UI", "css", "🎨");
  if (allStyles.indexOf("foundation") !== -1) add("Foundation", "css", "🏗️");
  if (allStyles.indexOf("chakra") !== -1 || allScripts.indexOf("chakra") !== -1) add("Chakra UI", "css", "⚡");
  if (allStyles.indexOf("antd") !== -1 || allStyles.indexOf("ant-design") !== -1 || allScripts.indexOf("antd") !== -1) add("Ant Design", "css", "🐜");
  if (allStyles.indexOf("semantic") !== -1) add("Semantic UI", "css", "🔤");

  // ═══════════════════════════════════════════════════════════
  // CMS / Platforms
  // ═══════════════════════════════════════════════════════════

  if (
    document.querySelector('meta[name="shopify-checkout-api-token"]') ||
    allScripts.indexOf("shopify") !== -1 ||
    allScripts.indexOf("cdn.shopify.com") !== -1 ||
    inlineContent.indexOf("shopify") !== -1
  ) {
    add("Shopify", "cms", "🛒");
  }

  if (inlineContent.indexOf("wix.com") !== -1 || allScripts.indexOf("wix.com") !== -1 || allScripts.indexOf("parastorage.com") !== -1) {
    add("Wix", "cms", "🔷");
  }

  if (
    document.querySelector('link[href*="wp-content"]') ||
    document.querySelector('link[href*="wp-includes"]') ||
    allScripts.indexOf("wp-content") !== -1 ||
    allScripts.indexOf("wp-includes") !== -1 ||
    inlineContent.indexOf("wp-content") !== -1 ||
    inlineContent.indexOf("wp-json") !== -1
  ) {
    add("WordPress", "cms", "📝");
  }

  if (allScripts.indexOf("squarespace.com") !== -1 || inlineContent.indexOf("squarespace") !== -1) {
    add("Squarespace", "cms", "◼️");
  }

  if (allScripts.indexOf("webflow.com") !== -1 || document.querySelector("html[data-wf-site]")) {
    add("Webflow", "cms", "🌊");
  }

  // ═══════════════════════════════════════════════════════════
  // Analytics & Marketing
  // ═══════════════════════════════════════════════════════════

  if (
    allScripts.indexOf("google-analytics.com") !== -1 ||
    allScripts.indexOf("googletagmanager.com/gtag") !== -1 ||
    allScripts.indexOf("analytics.js") !== -1 ||
    inlineContent.indexOf("gtag(") !== -1 ||
    inlineContent.indexOf("ga(") !== -1 ||
    inlineContent.indexOf("google-analytics") !== -1
  ) {
    add("Google Analytics", "analytics", "📈");
  }

  if (
    allScripts.indexOf("googletagmanager.com") !== -1 ||
    inlineContent.indexOf("gtm.start") !== -1 ||
    inlineContent.indexOf("googletagmanager") !== -1
  ) {
    add("Google Tag Manager", "analytics", "🏷️");
  }

  if (allScripts.indexOf("hotjar.com") !== -1 || inlineContent.indexOf("hotjar") !== -1) add("Hotjar", "analytics", "🔥");
  if (allScripts.indexOf("segment.com") !== -1 || allScripts.indexOf("segment.io") !== -1) add("Segment", "analytics", "📊");
  if (allScripts.indexOf("mixpanel.com") !== -1 || inlineContent.indexOf("mixpanel") !== -1) add("Mixpanel", "analytics", "📉");
  if (allScripts.indexOf("facebook.net") !== -1 || inlineContent.indexOf("fbq(") !== -1) add("Facebook Pixel", "analytics", "📘");
  if (allScripts.indexOf("clarity.ms") !== -1 || inlineContent.indexOf("clarity(") !== -1) add("Microsoft Clarity", "analytics", "🔍");
  if (allScripts.indexOf("plausible.io") !== -1) add("Plausible", "analytics", "📊");
  if (allScripts.indexOf("umami") !== -1) add("Umami", "analytics", "📊");
  if (allScripts.indexOf("matomo") !== -1 || allScripts.indexOf("piwik") !== -1) add("Matomo", "analytics", "📊");

  // ═══════════════════════════════════════════════════════════
  // CDN / Infrastructure
  // ═══════════════════════════════════════════════════════════

  if (allScripts.indexOf("cloudflare") !== -1 || allStyles.indexOf("cloudflare") !== -1) add("Cloudflare", "cdn", "☁️");
  if (allScripts.indexOf("cdn.jsdelivr.net") !== -1 || allStyles.indexOf("cdn.jsdelivr.net") !== -1) add("jsDelivr", "cdn", "📦");
  if (allScripts.indexOf("cdnjs.cloudflare.com") !== -1) add("cdnjs", "cdn", "📦");
  if (allScripts.indexOf("unpkg.com") !== -1) add("unpkg", "cdn", "📦");
  if (allScripts.indexOf("ajax.googleapis.com") !== -1) add("Google CDN", "cdn", "📦");

  // ═══════════════════════════════════════════════════════════
  // Fonts & Icons
  // ═══════════════════════════════════════════════════════════

  if (
    document.querySelector('link[href*="fonts.googleapis.com"]') ||
    document.querySelector('link[href*="fonts.gstatic.com"]') ||
    allStyles.indexOf("fonts.googleapis.com") !== -1 ||
    fullHTML.indexOf("fonts.googleapis.com") !== -1
  ) {
    add("Google Fonts", "fonts", "🔤");
  }

  if (document.querySelector('link[href*="use.typekit.net"]') || allScripts.indexOf("typekit") !== -1) add("Adobe Fonts", "fonts", "🔤");

  if (
    allStyles.indexOf("font-awesome") !== -1 ||
    allStyles.indexOf("fontawesome") !== -1 ||
    allScripts.indexOf("fontawesome") !== -1 ||
    document.querySelector('link[href*="fontawesome"]') ||
    document.querySelector('link[href*="font-awesome"]')
  ) {
    add("Font Awesome", "fonts", "🎯");
  }

  if (allStyles.indexOf("material-icons") !== -1 || allStyles.indexOf("material+icons") !== -1 || fullHTML.indexOf("material-icons") !== -1) {
    add("Material Icons", "fonts", "🔣");
  }

  // ═══════════════════════════════════════════════════════════
  // Security
  // ═══════════════════════════════════════════════════════════

  if (allScripts.indexOf("recaptcha") !== -1 || allScripts.indexOf("grecaptcha") !== -1) add("reCAPTCHA", "security", "🛡️");
  if (allScripts.indexOf("hcaptcha") !== -1) add("hCaptcha", "security", "🛡️");
  if (allScripts.indexOf("challenges.cloudflare.com") !== -1) add("Cloudflare Turnstile", "security", "🛡️");

  // ═══════════════════════════════════════════════════════════
  // Developer Tools / Services
  // ═══════════════════════════════════════════════════════════

  if (allScripts.indexOf("sentry") !== -1 || inlineContent.indexOf("sentry") !== -1) add("Sentry", "tools", "🐛");
  if (allScripts.indexOf("intercom") !== -1 || inlineContent.indexOf("intercom") !== -1) add("Intercom", "tools", "💬");
  if (allScripts.indexOf("crisp") !== -1 || inlineContent.indexOf("crisp.chat") !== -1) add("Crisp", "tools", "💬");
  if (allScripts.indexOf("zendesk") !== -1 || inlineContent.indexOf("zendesk") !== -1) add("Zendesk", "tools", "💬");
  if (allScripts.indexOf("tawk") !== -1 || inlineContent.indexOf("tawk.to") !== -1) add("Tawk.to", "tools", "💬");
  if (allScripts.indexOf("stripe.com") !== -1 || allScripts.indexOf("js.stripe.com") !== -1) add("Stripe", "tools", "💳");
  if (allScripts.indexOf("paypal.com") !== -1 || allScripts.indexOf("paypalobjects") !== -1) add("PayPal", "tools", "💳");
  if (inlineContent.indexOf("webpackjsonp") !== -1 || inlineContent.indexOf("__webpack") !== -1) add("Webpack", "tools", "📦");
  if (allScripts.indexOf("/@vite") !== -1 || document.querySelector('script[type="module"][src*="/@"]')) add("Vite", "tools", "⚡");

  // Server hints
  const poweredBy = (document.querySelector('meta[http-equiv="X-Powered-By"]') || {}).getAttribute ? document.querySelector('meta[http-equiv="X-Powered-By"]').getAttribute("content") : "";
  if (poweredBy) {
    if (/express/i.test(poweredBy)) add("Express.js", "server", "🟢");
    if (/asp\.net/i.test(poweredBy)) add("ASP.NET", "server", "🔷");
    if (/php/i.test(poweredBy)) add("PHP", "server", "🐘");
  }

  // ═══════════════════════════════════════════════════════════
  // PART 2: JS Globals detection via script injection
  // ═══════════════════════════════════════════════════════════
  try {
    // Create a hidden element to receive results from the page context
    var tempId = "__da_tech_" + Math.random().toString(36).substring(2);
    var tempEl = document.createElement("div");
    tempEl.id = tempId;
    tempEl.style.display = "none";
    document.documentElement.appendChild(tempEl);

    // Build the globals detection code as a string
    var globalsCode = '(function(){' +
      'var t=[];var s=new Set();var w=window;' +
      'function a(n,c,i,v){if(!s.has(n)){s.add(n);t.push({name:n,category:c,icon:i,version:v||undefined});}}' +

      // Frameworks
      'if(w.React||w.__REACT_DEVTOOLS_GLOBAL_HOOK__)a("React","framework","⚛️",w.React?w.React.version:undefined);' +
      'if(w.__NEXT_DATA__||w.next)a("Next.js","framework","▲",w.next?w.next.version:undefined);' +
      'if(w.Vue||w.__VUE__)a("Vue.js","framework","💚",w.Vue?w.Vue.version:undefined);' +
      'if(w.__NUXT__||w.$nuxt)a("Nuxt","framework","💚");' +
      'if(w.ng||w.angular||w.getAllAngularRootElements)a("Angular","framework","🅰️");' +
      'if(w.__svelte||w.__SVELTE)a("Svelte","framework","🔥");' +
      'if(w.Ember)a("Ember.js","framework","🐹",w.Ember.VERSION);' +
      'if(w.Backbone)a("Backbone.js","library","🦴",w.Backbone.VERSION);' +

      // Libraries
      'if(w.jQuery||(w.$&&w.$.fn&&w.$.fn.jquery))a("jQuery","library","📘",w.jQuery?(w.jQuery.fn?w.jQuery.fn.jquery:undefined):undefined);' +
      'if(w._&&w._.VERSION&&w._.each)a("Lodash","library","📦",w._.VERSION);' +
      'if(w.THREE)a("Three.js","library","🎮");' +
      'if(w.gsap)a("GSAP","library","✨",w.gsap.version);' +
      'if(w.d3&&w.d3.select)a("D3.js","library","📊",w.d3.version);' +
      'if(w.moment)a("Moment.js","library","📅",w.moment.version);' +
      'if(w.dayjs)a("Day.js","library","📅");' +
      'if(w.axios)a("Axios","library","📡");' +
      'if(w.Chart)a("Chart.js","library","📊");' +

      // Analytics
      'if(w.ga||w.gtag||w.google_tag_data)a("Google Analytics","analytics","📈");' +
      'if(w.google_tag_manager||w.dataLayer)a("Google Tag Manager","analytics","🏷️");' +
      'if(w.fbq)a("Facebook Pixel","analytics","📘");' +
      'if(w.hj||w._hjSettings)a("Hotjar","analytics","🔥");' +
      'if(w.mixpanel)a("Mixpanel","analytics","📉");' +
      'if(w.clarity)a("Microsoft Clarity","analytics","🔍");' +
      'if(w.heap&&w.heap.track)a("Heap","analytics","📊");' +

      // CMS
      'if(w.Shopify)a("Shopify","cms","🛒");' +
      'if(w.wp&&(w.wp.customize||w.wp.ajax||w.wp.blocks))a("WordPress","cms","📝");' +
      'if(w.Webflow)a("Webflow","cms","🌊");' +
      'if(w.Wix)a("Wix","cms","🔷");' +

      // Services
      'if(w.Stripe)a("Stripe","tools","💳");' +
      'if(w.Sentry||w.__SENTRY__)a("Sentry","tools","🐛");' +
      'if(w.grecaptcha)a("reCAPTCHA","security","🛡️");' +
      'if(w.Intercom)a("Intercom","tools","💬");' +
      'if(w.$crisp||w.CRISP_WEBSITE_ID)a("Crisp","tools","💬");' +
      'if(w.zE||w.Zendesk)a("Zendesk","tools","💬");' +
      'if(w.Tawk_API)a("Tawk.to","tools","💬");' +
      'if(w.drift)a("Drift","tools","💬");' +

      // Build tools
      'if(w.webpackChunk||w.__webpack_modules__||w.webpackJsonp)a("Webpack","tools","📦");' +
      'if(w.__vite_plugin_react_preamble_installed__||w.__vite__)a("Vite","tools","⚡");' +

      'document.getElementById("' + tempId + '").textContent=JSON.stringify(t);' +
    '})();';

    // Inject the script — runs synchronously in page (MAIN) world
    var scriptEl = document.createElement("script");
    scriptEl.textContent = globalsCode;
    document.documentElement.appendChild(scriptEl);
    scriptEl.remove();

    // Read results
    var globalsJson = tempEl.textContent || "[]";
    tempEl.remove();

    var globalsTechs = JSON.parse(globalsJson);
    for (var gi = 0; gi < globalsTechs.length; gi++) {
      var gt = globalsTechs[gi];
      if (!found.has(gt.name)) {
        found.add(gt.name);
        techs.push(gt);
      }
    }
  } catch (e) {
    // Globals detection failed (CSP might block inline scripts) — continue with DOM results
  }

  return techs;
})();
