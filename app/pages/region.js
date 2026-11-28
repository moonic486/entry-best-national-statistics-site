/* Tiro — a profile for each census area: population history, age structure,
   growth rank and the source behind every figure. */

(function () {
  const D = window.TIRO_DATA;
  const U = window.TiroUI;
  const C = window.TiroChart;
  const AREAS = D.regions.list;
  const NATIONAL = 4993923;
  const NATIONAL_GROWTH = 6.3;
  const NATIONAL_MEDIAN = 38.1;
  const AGE_COLOURS = ["var(--sea)", "var(--sea-2)", "#7FB3A8", "var(--paua)", "var(--gold)", "var(--ink-2)"];

  function regionFor(slug) {
    return AREAS.find((r) => U.slug(r.name) === slug) || null;
  }


  function svgNode(name, attrs, parent) {
    const n = document.createElementNS("http://www.w3.org/2000/svg", name);
    if (attrs) Object.keys(attrs).forEach((k) => { if (attrs[k] != null) n.setAttribute(k, attrs[k]); });
    if (parent) parent.appendChild(n);
    return n;
  }

  /* A 100% stacked bar for each census. Three bars read better than an area
     chart when the x axis is three dates, not a continuous year. */
  function drawAgeBars(el, detail, years, name) {
    el.innerHTML = '<div class="chart-tip" aria-hidden="true"></div><p class="chart-live sr-only" aria-live="polite"></p>';
    const tip = el.querySelector(".chart-tip");
    const live = el.querySelector(".chart-live");
    const W = Math.max(300, Math.round(el.getBoundingClientRect().width));
    const H = 330;
    const m = { t: 12, r: 12, b: 34, l: 46 };
    const pw = W - m.l - m.r, ph = H - m.t - m.b;
    const yOf = (v) => m.t + ph - (v / 100) * ph;
    const svg = svgNode("svg", { viewBox: `0 0 ${W} ${H}`, width: "100%", height: H, role: "group",
      "aria-label": `Age structure of ${name}, 2013, 2018 and 2023. Use Tab to read each census.` }, el);
    for (let v = 0; v <= 100; v += 20) {
      svgNode("line", { x1: m.l, x2: m.l + pw, y1: yOf(v), y2: yOf(v), class: "grid-line" }, svg);
      const t = svgNode("text", { x: m.l - 7, y: yOf(v) + 3, class: "axis-label", "text-anchor": "end" }, svg);
      t.textContent = v + "%";
    }
    const band = pw / years.length;
    const barW = Math.min(92, band * .46);
    years.forEach((year, yi) => {
      const x = m.l + band * yi + (band - barW) / 2;
      let cum = 0;
      detail.ages[year].groups.forEach((g, gi) => {
        const h = (g.share / 100) * ph;
        const y = yOf(cum + g.share);
        svgNode("rect", { x, y, width: barW, height: Math.max(1, h), fill: AGE_COLOURS[gi], class: "age-seg" }, svg);
        if (h > 21) {
          const t = svgNode("text", { x: x + barW / 2, y: y + h / 2 + 3, class: "age-share" + (gi === 2 || gi === 3 || gi === 4 ? " is-dark" : ""), "text-anchor": "middle" }, svg);
          t.textContent = g.share.toFixed(1);
        }
        cum += g.share;
      });
      const xl = svgNode("text", { x: x + barW / 2, y: H - 10, class: "axis-label", "text-anchor": "middle" }, svg);
      xl.textContent = year;
      const label = detail.ages[year].groups.map((g, gi) => g.label + " " + g.share.toFixed(1) + "%").join(", ");
      const hit = svgNode("rect", { x: m.l + band * yi, y: m.t, width: band, height: ph, fill: "transparent", tabindex: 0, role: "img",
        "aria-label": `${year} Census, ${name}: ${label}. Median age ${detail.ages[year].median}.`, class: "age-hit" }, svg);
      const html = `<span class="tip-year">${year} Census</span>` + detail.ages[year].groups.map((g, gi) =>
        `<span class="tip-row"><i style="background:${AGE_COLOURS[gi]}"></i><span>${g.label}</span><b>${g.share.toFixed(1)}%</b></span>`).join("") +
        `<span class="tip-note">Median age ${detail.ages[year].median}</span>`;
      const show = (ev) => {
        tip.innerHTML = html;
        tip.classList.add("is-on");
        const rect = svg.getBoundingClientRect();
        const cx = ev && ev.clientX ? ev.clientX - rect.left : x + barW / 2;
        tip.style.left = Math.max(80, Math.min(W - 80, cx)) + "px";
        tip.style.top = Math.max(70, yOf(100) + 6) + "px";
        live.textContent = year + " Census. " + label + ".";
      };
      hit.addEventListener("pointermove", show);
      hit.addEventListener("focus", () => show(null));
      hit.addEventListener("blur", () => { tip.classList.remove("is-on"); });
      hit.addEventListener("pointerleave", () => { if (document.activeElement !== hit) tip.classList.remove("is-on"); });
    });
  }

  function ordinal(n) {
    const s = ["th", "st", "nd", "rd"], v = n % 100;
    return n + (s[(v - 20) % 10] || s[v] || s[0]);
  }

  function pct(v) {
    if (v == null) return "—";
    return (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v).toFixed(1) + "%";
  }

  function areaTitle(r, d) {
    const rank = d.rankPop;
    const size = rank === 1 ? "the largest" : "the " + ordinal(rank) + "-largest";
    const gRank = d.rankGrowth;
    const speed = d.change < 0 ? "the only area to fall" : gRank === 1 ? "the fastest-growing area" : gRank === 17 ? "the slowest-growing area" : "the " + ordinal(gRank) + "-fastest-growing area";
    if (r.island === "Chatham") {
      return `The Chatham Islands are the 17th-largest of the 17 census areas, with ${C.fmt.int(d.pop["2023"])} people at the 2023 Census, less than 0.1% of the national count. Between 2018 and 2023 they lost ${C.fmt.int(Math.abs(d.changeN))} people (${pct(d.change)}), the only fall among the 17 areas, against ${pct(NATIONAL_GROWTH)} nationally. Their median age was ${d.ages["2023"].median}, ${Math.abs(d.ages["2023"].median - NATIONAL_MEDIAN).toFixed(1)} years above the national figure.`;
    }
    return `${r.name} is ${size} of the 17 census areas, with ${C.fmt.int(d.pop["2023"])} people at the 2023 Census, ${r.share < 0.1 ? "less than 0.1" : r.share.toFixed(1)}% of the national count. Between 2018 and 2023 it was ${speed}, at ${pct(d.change)} against ${pct(NATIONAL_GROWTH)} nationally. Its median age was ${d.ages["2023"].median}, ${Math.abs(d.ages["2023"].median - NATIONAL_MEDIAN).toFixed(1)} years ${d.ages["2023"].median < NATIONAL_MEDIAN ? "below" : "above"} the national figure.`;
  }

  function render(root, ctx) {
    const slug = (ctx && ctx.segments && ctx.segments[1]) || "";
    const r = regionFor(slug);
    if (!r) {
      root.innerHTML = `<header class="page-head container">
        <p class="section-mark"><span>?</span>Region</p>
        <h1>That region is not in this edition.</h1>
        <p class="lede">The annual carries profiles for 16 regional council areas and the Chatham Islands.</p>
        <div class="head-meta"><a href="#/regions">Open the regional index</a></div>
      </header>`;
      return "Region not found — Tiro";
    }

    const d = D.regionDetail[r.name];
    const a23 = d.ages["2023"], a13 = d.ages["2013"];
    const older23 = a23.groups[4].share + a23.groups[5].share;
    const older13 = a13.groups[4].share + a13.groups[5].share;
    const younger23 = a23.groups[0].share;
    const largest = a23.groups.slice().sort((a, b) => b.share - a.share)[0];
    const sorted = AREAS.slice().sort((a, b) => D.regionDetail[b.name].change - D.regionDetail[a.name].change);
    const maxGrowth = Math.max(...AREAS.map((x) => D.regionDetail[x.name].change), 1);
    const alpha = AREAS.slice().sort((a, b) => a.name.localeCompare(b.name));
    const ai = alpha.findIndex((x) => x.name === r.name);
    const prev = alpha[(ai - 1 + alpha.length) % alpha.length];
    const next = alpha[(ai + 1) % alpha.length];
    const popSeries = [d.pop["2013"], d.pop["2018"], d.pop["2023"]];

    root.innerHTML = `
      <header class="page-head region-head container">
        <nav class="crumbs" aria-label="Breadcrumb">
          <a href="#/">Overview</a><span aria-hidden="true">/</span>
          <a href="#/regions">Regions</a><span aria-hidden="true">/</span>
          <span aria-current="page">${r.name}</span>
        </nav>
        <p class="section-mark"><span>R</span>Region profile &middot; ${r.island === "Chatham" ? "Chatham Islands (outside the map frame)" : r.island + " Island"}</p>
        <div class="region-title-row">
          <h1>${r.name}</h1>
          <a class="back-link" href="#/regions">Back to all regions</a>
        </div>
        <p class="lede">${areaTitle(r, d)}</p>
        <div class="head-meta">
          <span>2023 Census</span><span>Usually resident population</span>
          <span>Rank ${d.rankPop} of 17 by population</span><span>Stats NZ</span>
        </div>
      </header>

      ${U.kpis([
        { label: "Population, 2023", value: C.fmt.int(d.pop["2023"]), change: pct(d.change) + " since 2018", dir: d.change < 0 ? "down" : "up", meta: "2023 Census &middot; Stats NZ" },
        { label: "Change, 2018–23", value: (d.changeN > 0 ? "+" : "−") + C.fmt.int(Math.abs(d.changeN)), unit: "people", change: pct(d.change), dir: d.change < 0 ? "down" : "up", meta: "Census counts &middot; Stats NZ" },
        { label: "Share of national", value: r.share < 0.1 ? "&lt;0.1" : r.share.toFixed(1), unit: "%", change: "of 4,993,923 people", meta: "2023 Census &middot; Stats NZ" },
        { label: "Median age", value: d.ages["2023"].median, unit: "years", change: Math.abs(d.ages["2023"].median - NATIONAL_MEDIAN).toFixed(1) + " years " + (d.ages["2023"].median > NATIONAL_MEDIAN ? "above" : "below") + " national", meta: "2023 Census &middot; Stats NZ" },
      ])}

      <section class="container section" aria-labelledby="region-pop-title">
        <figure class="plate">
          <header class="plate-head">
            <div class="plate-title">
              <h2 id="region-pop-title">Population, 2013 to 2023</h2>
              <p>Three census counts over ten years. ${d.change >= 0 ? "The area added " + C.fmt.int(d.changeN) + " people between 2018 and 2023." : "The area lost " + C.fmt.int(Math.abs(d.changeN)) + " people between 2018 and 2023."}</p>
            </div>
          </header>
          <div class="chart" id="region-pop-chart"></div>
          <figcaption class="plate-foot">
            <span>Source: Stats NZ, 2023 Census population counts by regional council area, 2013, 2018 and 2023.</span>
            <span class="foot-right">Usually resident population &middot; fixed random rounding</span>
          </figcaption>
        </figure>
      </section>

      <section class="container section" aria-labelledby="region-age-title">
        <div class="section-head">
          <h2 id="region-age-title">The age structure, 2023</h2>
          <p>Six broad bands, three censuses. The share aged 60 and over was ${older23.toFixed(1)}% in 2023, against ${older13.toFixed(1)}% in 2013.</p>
        </div>
        <div class="region-age-layout">
          <figure class="plate" style="margin-top:22px">
            <header class="plate-head" style="margin-bottom:0">
              <div class="plate-title"><h3>Share of the regional population</h3><p>Each bar is 100% of the area's usually resident population in that census.</p></div>
            </header>
            <div class="chart" id="region-age-chart"></div>
            <figcaption class="plate-foot"><span>Source: Stats NZ, 2023 Census, age by regional council area.</span><span class="foot-right">Percentages may not sum to 100 because of rounding</span></figcaption>
          </figure>
          <aside class="region-age-side">
            <div class="region-age-legend">
              ${a23.groups.map((g, i) => `<div class="region-age-key"><span><i style="background:${AGE_COLOURS[i]}"></i>${g.label}</span><b>${g.share.toFixed(1)}%</b><small>${a13.groups[i].share.toFixed(1)}% in 2013</small></div>`).join("")}
            </div>
            <div class="region-facts">
              <div class="region-fact"><span>Largest band, 2023</span><b>${largest.label} &middot; ${largest.share.toFixed(1)}%</b></div>
              <div class="region-fact"><span>Under 15</span><b>${younger23.toFixed(1)}%</b></div>
              <div class="region-fact"><span>Aged 60 and over</span><b class="up">${older23.toFixed(1)}%</b></div>
              <div class="region-fact"><span>Median age</span><b>${d.ages["2023"].median} years</b></div>
            </div>
            <p class="region-note">The national median age was 38.1. A younger median usually means more families or a large student population; an older one means fewer births and less inward migration over time.</p>
          </aside>
        </div>
      </section>

      <section class="container section" aria-labelledby="region-growth-title">
        <div class="region-growth-layout">
          <div>
            <div class="section-head">
              <h2 id="region-growth-title">How fast it grew</h2>
              <p>Change in the usually resident population, 2018 to 2023, for all 17 areas. ${r.name} is highlighted.</p>
            </div>
            <ol class="rank-list">
              ${sorted.map((x, i) => {
                const dd = D.regionDetail[x.name];
                const on = x.name === r.name;
                const w = Math.max(2, (Math.max(dd.change, 0) / maxGrowth) * 100);
                return `<li${on ? ' class="is-selected" aria-current="true"' : ""}>
                  <span class="rank-num">${i + 1}</span>
                  <a class="rank-name" href="#/region/${U.slug(x.name)}">${x.name}</a>
                  <span class="rank-bar" aria-hidden="true"><i style="width:${w.toFixed(1)}%"></i></span>
                  <span class="rank-val${dd.change < 0 ? " is-down" : ""}">${pct(dd.change)}</span>
                </li>`;
              }).join("")}
            </ol>
          </div>
          <aside>
            <div class="region-facts" style="margin-top:22px">
              <div class="region-fact"><span>Rank by growth</span><b>${d.rankGrowth} of 17</b></div>
              <div class="region-fact"><span>National growth</span><b>+6.3%</b></div>
              <div class="region-fact"><span>Difference</span><b class="${d.change >= NATIONAL_GROWTH ? "up" : "down"}">${(d.change - NATIONAL_GROWTH > 0 ? "+" : "−") + Math.abs(d.change - NATIONAL_GROWTH).toFixed(1)} pp</b></div>
              <div class="region-fact"><span>Dwellings, 2023</span><b>${C.fmt.int(d.dwellings)}</b></div>
              <div class="region-fact"><span>Dwellings, 2018–23</span><b class="up">+${d.dwellChange.toFixed(1)}%</b></div>
            </div>
            <p class="region-note">${r.island === "Chatham" ? "The Chatham Islands lie east of the map frame and are counted as an area outside a regional council. Their small base makes percentage changes volatile." : "Growth is the difference between the 2018 and 2023 census counts. It reflects births, deaths and migration within the five years, not an estimate for later years."}</p>
            <p class="region-note"><a href="#/regions">Compare with the other 16 areas</a></p>
          </aside>
        </div>
      </section>

      <section class="container section">
        <div class="region-source">
          <strong>Source and method.</strong> Population, age and dwelling figures are from Stats NZ, <em>2023 Census national and subnational usually resident population counts</em>: Table 1 (regional council population, 2013–2023), Table 7 (age by regional council area) and Table 16 (dwellings by regional council area), retrieved 29 November 2026. Figures are census usually resident counts and are subject to fixed random rounding; they are not estimates for years after the census. National comparison uses the 2023 census total of 4,993,923 and a national median age of 38.1. <a href="#/sources">Definitions and the source register</a>.
        </div>
        <div class="region-next">
          <a href="#/region/${U.slug(prev.name)}">Previous: ${prev.name}</a>
          <a href="#/regions">All 17 regional profiles</a>
          <a href="#/region/${U.slug(next.name)}">Next: ${next.name}</a>
        </div>
      </section>
    `;

    C.bars(root.querySelector("#region-pop-chart"), {
      height: 280,
      labels: ["2013", "2018", "2023"],
      series: [{ name: r.name, values: popSeries, color: "var(--sea)" }],
      yFormat: (v) => (v / 1000).toFixed(0) + "k",
      valueFormat: (v) => C.fmt.int(v),
      barLabels: true,
      ariaLabel: `Usually resident population of ${r.name}, 2013, 2018 and 2023`,
      tipFor: (i) => `<span class="tip-year">${["2013", "2018", "2023"][i]} Census</span>
        <span class="tip-row"><i style="background:var(--sea)"></i><span>${r.name}</span><b>${C.fmt.int(popSeries[i])}</b></span>
        ${i ? `<span class="tip-row"><i style="background:transparent"></i><span>Change since ${["", "2013", "2018"][i]}</span><b>${(popSeries[i] - popSeries[i - 1] > 0 ? "+" : "−") + C.fmt.int(Math.abs(popSeries[i] - popSeries[i - 1]))}</b></span>` : ""}`,
    });

    drawAgeBars(root.querySelector("#region-age-chart"), d, ["2013", "2018", "2023"], r.name);

    return `${r.name} — Tiro`;
  }

  window.TIRO_PAGES = window.TIRO_PAGES || {};
  window.TIRO_PAGES.region = { render };
})();
