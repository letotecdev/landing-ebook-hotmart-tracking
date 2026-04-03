(function () {
  const config = (window.LP_CONFIG || {});
  const checkoutUrl = (config.checkoutUrl || "").trim();
  const utmKeys = [
    "utm_source",
    "utm_medium",
    "utm_campaign",
    "utm_content",
    "utm_term",
    "fbclid",
    "gclid",
  ];

  function safeNow() {
    try {
      return Date.now();
    } catch {
      return new Date().getTime();
    }
  }

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.async = true;
      s.src = src;
      s.onload = resolve;
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }

  function ensureDataLayer() {
    window.dataLayer = window.dataLayer || [];
    return window.dataLayer;
  }

  function track(eventName, params) {
    const payload = Object.assign({ event: eventName }, params || {});
    if (window.dataLayer && Array.isArray(window.dataLayer)) {
      window.dataLayer.push(payload);
    }
    if (typeof window.fbq === "function") {
      window.fbq("trackCustom", eventName, params || {});
    }
    if (typeof window.gtag === "function") {
      window.gtag("event", eventName, params || {});
    }
  }

  function readUtmFromUrl() {
    const urlParams = new URLSearchParams(window.location.search);
    const utm = {};
    let hasAny = false;

    for (const key of utmKeys) {
      const v = urlParams.get(key);
      if (v) {
        utm[key] = v;
        hasAny = true;
      }
    }

    if (hasAny) {
      try {
        sessionStorage.setItem("lp_utm", JSON.stringify(utm));
      } catch {}
      return utm;
    }

    try {
      const stored = sessionStorage.getItem("lp_utm");
      if (stored) return JSON.parse(stored);
    } catch {}

    return {};
  }

  function isValidCheckoutUrl(url) {
    if (!url) return false;
    if (url.includes("SEU_CHECKOUT")) return false;
    try {
      const parsed = new URL(url, window.location.origin);
      return parsed.protocol === "http:" || parsed.protocol === "https:";
    } catch {
      return false;
    }
  }

  function showToast(title, text) {
    const existing = document.querySelector("[data-toast='lp']");
    if (existing) existing.remove();

    const el = document.createElement("div");
    el.className = "toast";
    el.setAttribute("role", "status");
    el.setAttribute("aria-live", "polite");
    el.setAttribute("data-toast", "lp");

    const t = document.createElement("div");
    t.className = "toast__title";
    t.textContent = title;

    const p = document.createElement("div");
    p.className = "toast__text";
    p.textContent = text;

    el.appendChild(t);
    el.appendChild(p);
    document.body.appendChild(el);

    window.setTimeout(() => {
      el.remove();
    }, 3200);
  }

  function prepareCheckoutLinks() {
    const links = document.querySelectorAll("a.js-checkout");
    const enabled = isValidCheckoutUrl(checkoutUrl);

    for (const a of links) {
      if (enabled) {
        a.href = checkoutUrl;
      } else {
        a.href = "#";
      }
    }

    if (!enabled) {
      showToast(
        "Demo de portfólio",
        "Configure window.LP_CONFIG.checkoutUrl para ativar o redirecionamento para a Hotmart."
      );
    }
  }

  function appendUtmToLinks(utm) {
    const links = document.querySelectorAll("a.js-checkout");
    for (const a of links) {
      if (!a.href || a.getAttribute("href") === "#") continue;
      try {
        const url = new URL(a.href, window.location.origin);
        for (const [k, v] of Object.entries(utm)) {
          if (!url.searchParams.get(k)) url.searchParams.set(k, v);
        }
        a.href = url.toString();
      } catch {}
    }
  }

  function bindClickTracking() {
    const clickable = document.querySelectorAll("[data-track]");
    clickable.forEach((el) => {
      el.addEventListener("click", () => {
        const name = el.getAttribute("data-track") || "click";
        const text = (el.textContent || "").trim().slice(0, 80);
        const href = el.getAttribute("href") || "";
        track("lp_click", { name, text, href });
      });
    });
  }

  function bindFaqTracking() {
    const items = document.querySelectorAll("details[data-track='faq_open']");
    items.forEach((d) => {
      d.addEventListener("toggle", () => {
        if (d.open) {
          const key = d.getAttribute("data-faq") || "unknown";
          track("lp_faq_open", { key });
        }
      });
    });
  }

  function bindScrollDepth() {
    const marks = [
      { p: 25, fired: false },
      { p: 50, fired: false },
      { p: 75, fired: false },
      { p: 90, fired: false },
    ];

    function onScroll() {
      const doc = document.documentElement;
      const max = Math.max(1, doc.scrollHeight - doc.clientHeight);
      const pct = Math.round((doc.scrollTop / max) * 100);

      for (const m of marks) {
        if (!m.fired && pct >= m.p) {
          m.fired = true;
          track("lp_scroll_depth", { percent: m.p });
        }
      }
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  async function initGtm() {
    const gtmId = (config.gtmId || "").trim();
    if (!gtmId) return;

    ensureDataLayer().push({ "gtm.start": safeNow(), event: "gtm.js" });

    const iframe = document.createElement("iframe");
    iframe.src = "https://www.googletagmanager.com/ns.html?id=" + encodeURIComponent(gtmId);
    iframe.height = "0";
    iframe.width = "0";
    iframe.style.display = "none";
    iframe.style.visibility = "hidden";

    const nos = document.createElement("noscript");
    nos.appendChild(iframe);

    document.body.prepend(nos);

    await loadScript("https://www.googletagmanager.com/gtm.js?id=" + encodeURIComponent(gtmId));
    track("lp_ready", { source: "gtm" });
  }

  async function initMetaPixel() {
    const pixelId = (config.metaPixelId || "").trim();
    if (!pixelId || typeof window.fbq === "function") return;

    window.fbq = function () {
      window.fbq.callMethod ? window.fbq.callMethod.apply(window.fbq, arguments) : window.fbq.queue.push(arguments);
    };
    window.fbq.queue = [];
    window.fbq.loaded = true;
    window.fbq.version = "2.0";

    await loadScript("https://connect.facebook.net/en_US/fbevents.js");

    window.fbq("init", pixelId);
    window.fbq("track", "PageView");
  }

  async function initGoogleAdsGtag() {
    const adsId = (config.googleAdsId || "").trim();
    if (!adsId || typeof window.gtag === "function") return;

    ensureDataLayer();
    window.gtag = function () {
      window.dataLayer.push(arguments);
    };

    window.gtag("js", new Date());
    window.gtag("config", adsId);

    await loadScript("https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(adsId));
  }

  function bindCheckoutIntent() {
    const links = document.querySelectorAll("a.js-checkout");
    links.forEach((a) => {
      a.addEventListener("click", () => {
        if (a.getAttribute("href") === "#") {
          showToast(
            "Link não configurado",
            "Troque o checkoutUrl no LP_CONFIG para testar a integração com a Hotmart."
          );
          return;
        }
        track("lp_checkout_click", {
          target: "hotmart",
          href: a.href,
        });
      });
    });
  }

  async function init() {
    prepareCheckoutLinks();

    const utm = readUtmFromUrl();
    appendUtmToLinks(utm);

    bindClickTracking();
    bindFaqTracking();
    bindScrollDepth();
    bindCheckoutIntent();

    await initGtm();
    await initMetaPixel();
    await initGoogleAdsGtag();

    track("lp_page_view", { path: window.location.pathname });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
