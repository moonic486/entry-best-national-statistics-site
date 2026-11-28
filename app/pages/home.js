/* Tiro — chapter 01, Overview. */

(function () {
  const D = window.TIRO_DATA;
  const U = window.TiroUI;
  const C = window.TiroChart;

  function chartOptions(mode) {
    if (mode === "growth") {
      return {
        height: 340,
        x: D.population.growthYears,
        series: [{ name: "Annual growth", values: D.population.growthValues, color: "var(--sea-2)" }],
        yFormat: (v) => (v > 0 ? "+" : "") + Number(v).toFixed(1) + "%",
        zero: true,
        xTicks: 6,
        ariaLabel: "Annual population growth in New Zealand, 1961 to 2025",
        tipFor: (i) => `<span class="tip-year">${D.population.growthYears[i]}</span>
          <span class="tip-row"><i style="background:var(--sea-2)"></i><span>Annual growth</span><b>${D.population.growthValues[i] > 0 ? "+" : ""}${D.population.growthValues[i].toFixed(2)}%</b></span>
          <span class="tip-note">Year to December</span>`,
      };
    }
    return {
      height: 340,
      x: D.population.years,
      series: [{ name: "Population", values: D.population.values, color: "var(--sea)", area: true, areaOpacity: .08 }],
      yFormat: (v) => (v / 1e6).toFixed(v % 1e6 ? 1 : 0) + "m",
      xTicks: 6,
      ariaLabel: "Estimated resident population of New Zealand, 1960 to 2025",
      annotations: [
        { x: 2013, text: "2013 census", align: "start" },
        { x: 2018, text: "2018", align: "middle" },
        { x: 2023, text: "2023 census", align: "end", strong: true },
      ],
      tipFor: (i) => {
        const y = D.population.years[i];
        const g = D.population.growthYears.indexOf(y);
        return `<span class="tip-year">${y}</span>
          <span class="tip-row"><i style="background:var(--sea)"></i><span>Population</span><b>${C.fmt.int(D.population.values[i])}</b></span>
          ${g >= 0 ? `<span class="tip-row"><i style="background:var(--sea-2)"></i><span>Annual growth</span><b>${D.population.growthValues[g] > 0 ? "+" : ""}${D.population.growthValues[g].toFixed(1)}%</b></span>` : ""}`;
      },
    };
  }

  function ledgerRow(row) {
    const down = /^−/.test(row.change) || /^-/.test(row.change);
    return `<tr>
      <td class="ind"><a href="#/${row.page}">${row.indicator}</a></td>
      <td class="num" data-year="${row.year}">${row.value}</td>
      <td class="num" style="color:var(--ink-2)">${row.year}</td>
      <td class="change ${down ? "down" : "up"}">${row.change}</td>
      <td class="src">${row.source}</td>
    </tr>`;
  }

  /* Hand-drawn 20-year population sparkline: one path, one area, one latest dot. */
  function sparkSvg() {
    const values = D.population.values.slice(-21);
    const years = D.population.years.slice(-21);
    const w = 320, h = 132, top = 16, bottom = 112, left = 6, right = 312;
    const min = Math.min(...values), max = Math.max(...values);
    const pad = (max - min) * .16;
    const xOf = (i) => left + (i / (values.length - 1)) * (right - left);
    const yOf = (v) => bottom - ((v - min) / (max - min || 1)) * (bottom - top);
    const line = values.map((v, i) => `${i ? "L" : "M"}${xOf(i).toFixed(1)} ${yOf(v).toFixed(1)}`).join("");
    const area = line + `L${right} ${bottom}L${left} ${bottom}Z`;
    const start = values[0], end = values[values.length - 1];
    return `<svg class="spark" viewBox="0 0 ${w} ${h}" role="img" aria-label="Population rose from ${C.fmt.int(start)} in ${years[0]} to ${C.fmt.int(end)} in ${years[years.length - 1]}. The line turns up more steeply after 2013.">
      <g class="spark-grid" aria-hidden="true">
        <line x1="${left}" x2="${right}" y1="${top + 8}" y2="${top + 8}"></line>
        <line x1="${left}" x2="${right}" y1="${(top + bottom) / 2}" y2="${(top + bottom) / 2}"></line>
        <line x1="${left}" x2="${right}" y1="${bottom}" y2="${bottom}"></line>
      </g>
      <path class="spark-area" d="${area}"></path>
      <path class="spark-line" d="${line}" pathLength="1"></path>
      <circle class="spark-dot" cx="${right}" cy="${yOf(end).toFixed(1)}" r="4"></circle>
      <text class="spark-label" x="${left}" y="11">5.32m</text>
      <text class="spark-label" x="${left}" y="${h - 3}">4.13m</text>
    </svg>`;
  }

  function signatureItems() {
    const life = D.social.lifeExp.values;
    const lifeYears = D.social.lifeExp.years;
    const infant = D.social.infant.values;
    const infantYears = D.social.infant.years;
    const gdp = D.compare.series.NZ;
    const gdpYears = D.compare.years;
    return [
      { label: "Life expectancy", unit: "years", from: life[lifeYears.indexOf(1990)], to: life[lifeYears.length - 1], dec: 1, change: "+6.6 years", pct: "+8.8%", tone: "up" },
      { label: "GDP per person", unit: "USD", from: gdp[0], to: gdp[gdp.length - 1], dec: 0, prefix: "US$", change: "+US$35,769", pct: "+261.8%", tone: "up" },
      { label: "Infant mortality", unit: "per 1,000", from: infant[infantYears.indexOf(1990)], to: infant[infant.length - 1], dec: 1, change: "−5.1 per 1,000", pct: "−56.0%", tone: "up" },
      { label: "Urban population", unit: "% of total", from: D.social.urban.values[0], to: D.social.urban.values[1], dec: 1, change: "−0.9 pp", pct: "−1.1%", tone: "flat" },
    ];
  }

  function slopeSvg(item) {
    const w = 240, h = 96, x1 = 42, x2 = 198, yTop = 24, yBot = 68;
    const lo = Math.min(item.from, item.to), hi = Math.max(item.from, item.to);
    const pad = Math.max((hi - lo) * .55, Math.abs(hi) * .02, .4);
    const yOf = (v) => yBot - ((v - (lo - pad)) / ((hi + pad) - (lo - pad) || 1)) * (yBot - yTop);
    const y1 = yOf(item.from), y2 = yOf(item.to);
    const fmt = (v) => item.prefix ? item.prefix + C.fmt.int(v) : Number(v).toFixed(item.dec);
    return `<svg class="sig-plot" viewBox="0 0 ${w} ${h}" role="img" aria-label="${item.label}: ${fmt(item.from)} in 1990 to ${fmt(item.to)} in 2024">
      <line class="sig-base" x1="12" x2="228" y1="${yBot + 8}" y2="${yBot + 8}"></line>
      <path class="sig-line" d="M${x1} ${y1.toFixed(1)}L${x2} ${y2.toFixed(1)}" pathLength="1"></path>
      <circle class="sig-dot is-from" cx="${x1}" cy="${y1.toFixed(1)}" r="4"></circle>
      <circle class="sig-dot is-to" cx="${x2}" cy="${y2.toFixed(1)}" r="4.5"></circle>
      <text class="sig-end" x="${x1}" y="${Math.max(11, y1 - 9).toFixed(1)}" text-anchor="middle">${fmt(item.from)}</text>
      <text class="sig-end is-to" x="${x2}" y="${Math.max(11, y2 - 9).toFixed(1)}" text-anchor="middle">${fmt(item.to)}</text>
      <text class="sig-year" x="12" y="92">1990</text>
      <text class="sig-year" x="228" y="92" text-anchor="end">2024</text>
    </svg>`;
  }

  function regionReadout(name) {
    const r = name ? D.regions.list.find((x) => x.name === name) : null;
    if (!r) {
      return `<p class="mr-kicker">Region detail</p>
        <p class="mr-name">Aotearoa New Zealand</p>
        <div class="mr-grid">
          <div><span>Population, 2023</span><b>4,993,923</b></div>
          <div><span>Change, 2018&ndash;23</span><b class="up">+6.3%</b></div>
          <div><span>Share of national</span><b>100%</b></div>
        </div>
        <p class="mr-note">Hover, focus or tap a region to read it; open it for the full profile. The Chatham Islands lie outside the frame.</p>
      <p class="mr-more"><a href="#/regions">More regions: all 17 profiles</a></p>`;
    }
    const north = r.island === "North";
    return `<p class="mr-kicker">${north ? "North Island" : "South Island"} &middot; region preview</p>
      <p class="mr-name">${r.name}</p>
      <div class="mr-grid">
        <div><span>Population, 2023</span><b>${C.fmt.int(r.pop2023)}</b></div>
        <div><span>Change, 2018&ndash;23</span><b class="${r.change >= 0 ? "up" : "down"}">${r.change > 0 ? "+" : ""}${r.change}%</b></div>
        <div><span>Share of national</span><b>${r.share < 0.1 ? "&lt;0.1" : r.share.toFixed(1)}%</b></div>
      </div>
      <p class="mr-note">Usually resident population, 2023 Census. <a href="#/region/${window.TiroUI.slug(r.name)}">Open the ${r.name} profile</a>.</p>`;
  }

  function render(root) {
    const top = D.regions.list.filter((r) => r.island !== "Chatham").slice(0, 6);
    root.innerHTML = `
      ${U.heroHead({
        lede: `New Zealand is a country of just over five million people, 268,000 square kilometres of land, and a statistical record that reaches back to the nineteenth century. <strong>Tiro</strong> gathers the latest official figures and shows the year and the source behind every one.`,
        meta: ["Edition 2026", "Updated 29 November 2026", "Six chapters", "Data: World Bank WDI, Stats NZ"],
        figures: D.headline,
        spark: sparkSvg(),
      })}

      <section class="container signature-section" aria-labelledby="signature-title">
        <div class="section-head signature-head">
          <h2 id="signature-title">A country in four numbers</h2>
          <p>1990 and 2024, each measure on its own scale. One generation of change, in four directions.</p>
        </div>
        <div class="signature">
          ${signatureItems().map((item) => `<article class="sig-item">
            <p class="sig-label">${item.label} <span>${item.unit}</span></p>
            <p class="sig-value">${item.prefix ? `<small>US$</small>` : ""}${item.prefix ? C.fmt.int(item.to) : Number(item.to).toFixed(item.dec)}</p>
            ${slopeSvg(item)}
            <p class="sig-change ${item.tone === "flat" ? "is-flat" : "up"}">${item.change} <span>${item.pct} since 1990</span></p>
          </article>`).join("")}
        </div>
        <p class="signature-source">Source: World Bank World Development Indicators, 2026 release. GDP per person in current US dollars; urban population share from the same series.</p>
      </section>

      <section class="container" aria-labelledby="home-pop-title">
        <figure class="plate">
          <header class="plate-head">
            <div class="plate-title">
              <h2 id="home-pop-title">The long population curve</h2>
              <p>New Zealand added 2.95 million people between 1960 and 2025. Growth has been fastest in the years since 2013, driven mainly by migration.</p>
            </div>
            <div class="plate-tools">
              <div class="tabs" role="tablist" aria-label="Population chart measure">
                <button class="tab is-active" type="button" role="tab" aria-selected="true" data-mode="level">Population</button>
                <button class="tab" type="button" role="tab" aria-selected="false" data-mode="growth">Annual growth</button>
              </div>
            </div>
          </header>
          <div class="chart" id="home-pop-chart"></div>
          <figcaption class="plate-foot">
            <span>Source: World Bank World Development Indicators, 2026 release; census counts from Stats NZ 2013, 2018 and 2023.</span>
            <span class="foot-right">Census counts sit below the estimate: 4,993,923 in 2023 &middot; <a href="#/sources">Definitions</a></span>
          </figcaption>
        </figure>
        <p class="table-caption" style="max-width:70ch">The line is the estimated resident population at 31 December. The three census years are marked because the census is the anchor for every estimate between them. The 2025 figure is provisional.</p>
      </section>

      <section class="container section">
        ${U.sectionHead("The national ledger", "Twelve figures that describe the country now. Every row links to the chapter that explains it.")}
        <div class="ledger-wrap" style="margin-top:22px">
          <table class="ledger">
            <thead><tr><th>Indicator</th><th class="num">Latest</th><th class="num">Year</th><th>Change</th><th>Source</th></tr></thead>
            <tbody>${D.ledger.map(ledgerRow).join("")}</tbody>
          </table>
        </div>
        <p class="table-caption">Changes compare with the previous published year or census unless the row says otherwise. A minus sign means a fall, not a bad thing: read it with the indicator.</p>
      </section>

      <section class="container section" aria-labelledby="map-title">
        <div class="section-head">
          <h2 id="map-title">Where we live</h2>
          <p>Three in four people live in the North Island. Auckland alone holds one in three. Hover, focus or tap a region to read it, then open its profile.</p>
        </div>
        <div class="map-layout">
          <div class="map-col">
            <figure class="map-figure">
              <div class="chart" id="home-map" aria-label="Map of regional population and growth"></div>
              <div class="map-note">
                <span class="map-key"><i></i> Circle = people, 2023</span>
                <span>Shade = growth 2018&ndash;23 &middot; Stats NZ</span>
              </div>
            </figure>
            <aside class="map-readout" id="home-map-readout" aria-live="polite">${regionReadout(null)}</aside>
          </div>
          <div class="map-side">
            <table class="data-table" style="min-width:0">
              <thead><tr><th>Region</th><th class="num">Population</th><th class="num">2018&ndash;23</th><th class="num">Share</th></tr></thead>
              <tbody>${top.map((r) => `<tr data-region="${r.name}" class="is-clickable">
                <td class="region-name"><a href="#/region/${U.slug(r.name)}">${r.name}</a></td>
                <td class="num">${C.fmt.int(r.pop2023)}</td>
                <td class="num" style="color:var(--sea)">+${r.change}%</td>
                <td class="num">${r.share.toFixed(1)}%</td>
              </tr>`).join("")}</tbody>
            </table>
            <p class="table-caption">Usually resident population, 2023 Census. <a href="#/regions">More regions: all 17 profiles</a> &middot; <a href="#/population">age structure and migration</a>.</p>
            <div class="note-grid" style="grid-template-columns:1fr;margin-top:24px;border-bottom:0">
              <div class="note" style="border-bottom:0;padding-left:0;padding-right:0">
                <span class="note-fig">76.3%</span>
                <h3>Live in the North Island</h3>
                <p>The South Island grew faster between 2018 and 2023 (7.3% against 5.9%) but remains home to 23.7% of the population.</p>
                <p class="note-src">Stats NZ, 2023 Census</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="container section">
        ${U.sectionHead("From the 2023 Census", "Three shifts that are already changing how the country plans.")}
        <div class="note-grid">
          <div class="note">
            <span class="note-fig">38.1</span>
            <h3>Median age, up from 37.4</h3>
            <p>The population is older than at any previous census. People aged 60 and over passed 1.1 million, or 22.5% of the population.</p>
            <p class="note-src">Stats NZ, 2023 Census</p>
          </div>
          <div class="note">
            <span class="note-fig">66.0%</span>
            <h3>Households that own their home</h3>
            <p>Home ownership is down from 73.8% in 1991, but rose 1.5 percentage points between 2018 and 2023. Median weekly rent rose to $450.</p>
            <p class="note-src">Stats NZ, 2023 Census</p>
          </div>
          <div class="note">
            <span class="note-fig">27.1%</span>
            <h3>Adults with a degree</h3>
            <p>Over a million adults now hold a bachelor's degree or higher. The share without any qualification fell to 15.7%.</p>
            <p class="note-src">Stats NZ, 2023 Census</p>
          </div>
        </div>
      </section>

      <section class="container section">
        ${U.sectionHead("The six chapters", "A publication, not a dashboard: each chapter is a complete reading of one part of the country.")}
        ${U.chapterList([
          { route: "home", num: "01", title: "Overview", desc: "The record at a glance, the long population curve and the national ledger.", count: "4 charts · 1 map" },
          { route: "population", num: "02", title: "Population", desc: "The census, the age structure, migration and the regions.", count: "5 charts · 1 map" },
          { route: "economy", num: "03", title: "Economy", desc: "Output per person, prices, work, trade and the shape of the economy.", count: "4 charts · 1 table" },
          { route: "society", num: "04", title: "Society", desc: "Health, education and housing, with the census change since 2013.", count: "3 views · 1 table" },
          { route: "sources", num: "05", title: "Sources & methods", desc: "The agencies, the definitions, the downloads and the limits.", count: "6 sources · 10 definitions" },
          { route: "compare", num: "06", title: "Compare", desc: "New Zealand against Australia, Canada, Ireland and the United Kingdom, on six measures.", count: "2 charts · 1 table" },
        ])}
      </section>
    `;

    U.countUp(root);
    U.revealOnView(root.querySelector(".spark"));
    U.revealOnView(root.querySelector(".signature"));

    let mode = "level";
    const chartEl = root.querySelector("#home-pop-chart");
    const draw = () => C.line(chartEl, chartOptions(mode));
    draw();
    U.bindTabs(root, "data-mode", (btn) => {
      mode = btn.getAttribute("data-mode");
      draw();
    });

    const mapEl = root.querySelector("#home-map");
    const readout = root.querySelector("#home-map-readout");
    const rows = [...root.querySelectorAll("tbody tr[data-region]")];
    const mapApi = C.map(mapEl, {
      data: D.regions.list.filter((r) => r.island !== "Chatham"),
      geo: window.TIRO_GEO,
      ariaLabel: "Regional population and growth, 2018 to 2023",
      onHover: (name) => {
        rows.forEach((tr) => tr.classList.toggle("is-linked", tr.getAttribute("data-region") === name));
        readout.innerHTML = regionReadout(name);
      },
      onOpen: (name) => { location.hash = "#/region/" + U.slug(name); },
    });
    rows.forEach((tr) => {
      const name = tr.getAttribute("data-region");
      tr.addEventListener("mouseenter", () => {
        mapApi.highlight(name);
        readout.innerHTML = regionReadout(name);
      });
      tr.addEventListener("mouseleave", () => {
        mapApi.highlight(null);
        readout.innerHTML = regionReadout(null);
      });
      tr.addEventListener("click", (e) => {
        if (e.target.closest("a")) return;
        location.hash = "#/region/" + U.slug(name);
      });
    });
  }

  window.TIRO_PAGES = window.TIRO_PAGES || {};
  window.TIRO_PAGES.home = { render };
})();
