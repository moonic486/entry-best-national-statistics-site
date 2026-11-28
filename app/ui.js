/* Tiro — small HTML component helpers shared by the six chapters.
   These return strings; the page modules own their content and wiring. */

window.TiroUI = (function () {
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const slug = (s) => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  function pageHead(o) {
    return `<header class="page-head container">
      <p class="section-mark"><span>${o.num}</span>${esc(o.label)}</p>
      <h1>${o.title}</h1>
      <p class="lede">${o.lede}</p>
      <div class="head-meta">${(o.meta || []).map((m) => `<span>${m}</span>`).join("")}</div>
    </header>`;
  }

  function heroHead(o) {
    const dec = (f) => (f.id === "life" ? 1 : 0);
    return `<section class="hero container">
      <div class="hero-grid">
        <div class="hero-lead">
          <p class="hero-kicker">The 2026 edition &middot; Aotearoa New Zealand</p>
          <h1 class="reveal" aria-label="${esc(o.plain || "Aotearoa, in numbers.")}">
            <span class="line"><span>Aotearoa,</span></span>
            <span class="line"><span>in numbers.</span></span>
          </h1>
          <p class="hero-lede">${o.lede}</p>
          <div class="hero-meta">${(o.meta || []).map((m) => `<span>${m}</span>`).join("")}</div>
        </div>
        <aside class="hero-spark" aria-labelledby="spark-title">
          <div class="spark-head"><span id="spark-title">Twenty years of population</span><span>2005&ndash;2025</span></div>
          ${o.spark}
          <div class="spark-foot">
            <span><b>5,324,700</b> people, 2025</span>
            <span>+1.19m since 2005</span>
          </div>
        </aside>
      </div>
      <div class="nameplate" aria-label="The record at a glance">
        ${o.figures.map((f) => `<a class="np-item" href="#/${f.page}" aria-label="${esc(f.label)}: ${esc(f.value)} ${esc(f.unit || "")}, ${esc(f.year)}, ${esc(f.source)}">
          <span class="np-label">${esc(f.label)}</span>
          <span class="np-value"><span class="count" aria-hidden="true" data-count="${f.raw}" data-decimals="${dec(f)}"${f.id === "mig" ? ' data-prefix="+"' : ""}>${f.value}</span><span class="sr-only">${esc(f.value)}</span>${f.unit ? `<small>${esc(f.unit)}</small>` : ""}</span>
          <span class="np-change${f.dir === "down" ? " is-down" : ""}">${esc(f.change)}</span>
          <span class="np-meta">${esc(f.year)} &middot; ${esc(f.source)}</span>
        </a>`).join("")}
      </div>
    </section>`;
  }

  function kpis(items) {
    return `<section class="container" aria-label="Key figures">
      <div class="kpis">${items.map((k) => `<div class="kpi">
        <span class="kpi-label">${esc(k.label)}</span>
        <span class="kpi-value">${k.value}${k.unit ? `<small> ${esc(k.unit)}</small>` : ""}</span>
        <span class="kpi-change${k.dir === "down" ? " is-down" : ""}">${esc(k.change || "")}</span>
        <span class="kpi-meta">${k.meta || ""}</span>
      </div>`).join("")}</div>
    </section>`;
  }

  function sectionHead(title, note) {
    return `<div class="section-head">
      <h2>${title}</h2>
      ${note ? `<p>${note}</p>` : ""}
    </div>`;
  }

  function source(source, right) {
    return `<figcaption class="plate-foot"><span>Source: ${source}</span><span class="foot-right">${right || ""}</span></figcaption>`;
  }

  function chapterList(items) {
    return `<nav class="chapter-list" aria-label="Chapters">${items.map((c) => `<a href="#/${c.route}">
      <span class="ch-num">${c.num}</span>
      <span class="ch-title">${esc(c.title)}</span>
      <span class="ch-desc">${esc(c.desc)}</span>
      <span class="ch-count">${esc(c.count)}</span>
    </a>`).join("")}</nav>`;
  }

  /* Count a figure up once, on arrival. The final value is also in the
     markup and in a screen-reader span, so the number is never the only copy. */
  function countUp(scope) {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    scope.querySelectorAll("[data-count]").forEach((node) => {
      const target = Number(node.getAttribute("data-count"));
      const dec = Number(node.getAttribute("data-decimals") || 0);
      const prefix = node.getAttribute("data-prefix") || "";
      const suffix = node.getAttribute("data-suffix") || "";
      const nf = new Intl.NumberFormat("en-NZ", { minimumFractionDigits: dec, maximumFractionDigits: dec });
      const show = (v) => prefix + nf.format(v) + suffix;
      if (!isFinite(target)) return;
      if (reduced || !window.requestAnimationFrame) { node.textContent = show(target); return; }
      const started = performance.now();
      const duration = 900;
      node.textContent = show(0);
      const tick = (now) => {
        const p = Math.min(1, (now - started) / duration);
        const eased = 1 - Math.pow(1 - p, 3);
        node.textContent = show(target * eased);
        if (p < 1) window.requestAnimationFrame(tick);
      };
      window.requestAnimationFrame(tick);
    });
  }

  /* Add a class the first time an element is meaningfully on screen.
     Draw-in animations are driven by this, never by the page load alone. */
  function revealOnView(node) {
    if (!node) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
      node.classList.add("is-drawn");
      return;
    }
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        node.classList.add("is-drawn");
        io.disconnect();
      }
    }, { threshold: .18, rootMargin: "0px 0px -30px 0px" });
    io.observe(node);
  }

  /* One keyboard model for every tab strip on the site: arrows move between
     tabs and activate them, Home/End jump to the ends. */
  function bindTabs(root, attr, onSelect) {
    const tabs = [...root.querySelectorAll(`[role="tab"][${attr}]`)];
    if (!tabs.length) return;
    const choose = (btn, focus) => {
      tabs.forEach((b) => {
        const on = b === btn;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-selected", on ? "true" : "false");
        b.setAttribute("tabindex", on ? "0" : "-1");
      });
      if (focus) btn.focus();
      onSelect(btn);
    };
    tabs.forEach((btn, i) => {
      btn.setAttribute("tabindex", btn.getAttribute("aria-selected") === "true" ? "0" : "-1");
      btn.addEventListener("click", () => choose(btn, false));
      btn.addEventListener("keydown", (e) => {
        let j = null;
        if (e.key === "ArrowRight" || e.key === "ArrowDown") j = (i + 1) % tabs.length;
        else if (e.key === "ArrowLeft" || e.key === "ArrowUp") j = (i - 1 + tabs.length) % tabs.length;
        else if (e.key === "Home") j = 0;
        else if (e.key === "End") j = tabs.length - 1;
        if (j == null) return;
        e.preventDefault();
        choose(tabs[j], true);
      });
    });
  }

  return { pageHead, heroHead, kpis, sectionHead, source, chapterList, countUp, revealOnView, bindTabs, esc, slug };
})();
