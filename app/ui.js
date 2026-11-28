/* Tiro — small HTML component helpers shared by the five chapters.
   These return strings; the page modules own their content and wiring. */

window.TiroUI = (function () {
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  function pageHead(o) {
    return `<header class="page-head container">
      <p class="section-mark"><span>${o.num}</span>${esc(o.label)}</p>
      <h1>${o.title}</h1>
      <p class="lede">${o.lede}</p>
      <div class="head-meta">${(o.meta || []).map((m) => `<span>${m}</span>`).join("")}</div>
    </header>`;
  }

  function heroHead(o) {
    return `<section class="hero container">
      <div class="hero-grid">
        <div>
          <h1 class="reveal" aria-label="${esc(o.plain || "Aotearoa, in numbers.")}">
            <span class="line"><span>Aotearoa,</span></span>
            <span class="line"><span>in numbers.</span></span>
          </h1>
          <p class="hero-lede">${o.lede}</p>
          <div class="hero-meta">${(o.meta || []).map((m) => `<span>${m}</span>`).join("")}</div>
        </div>
        <div class="hero-figures">
          <div class="hero-figures-head"><span>The record at a glance</span><span>Year &middot; Source</span></div>
          <dl style="margin:0;display:contents">
            ${o.figures.map((f) => `<div class="hero-figure">
              <dt>${esc(f.label)}</dt>
              <dd>${f.value}${f.unit ? `<small style="font-family:var(--font-sans);font-size:.4em;color:var(--ink-2);letter-spacing:0"> ${esc(f.unit)}</small>` : ""}</dd>
              <span class="fig-meta"><span class="fig-change${f.dir === "down" ? " is-down" : ""}">${esc(f.change)}</span><br>${esc(f.year)} &middot; ${esc(f.source)}</span>
            </div>`).join("")}
          </dl>
        </div>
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

  return { pageHead, heroHead, kpis, sectionHead, source, chapterList, esc };
})();
