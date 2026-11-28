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

  function render(root) {
    const top = D.regions.list.filter((r) => r.island !== "Chatham").slice(0, 6);
    root.innerHTML = `
      ${U.heroHead({
        lede: `New Zealand is a country of just over five million people, a little over 268,000 square kilometres of land, and a statistical record that reaches back to the nineteenth century.&nbsp;<strong>Tiro</strong> gathers the latest official figures on population, economy and society, and shows the year and the source behind every one.`,
        meta: ["Edition 2026", "Updated 29 November 2026", "Five chapters", "Data: World Bank WDI, Stats NZ"],
        figures: D.headline,
      })}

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

      <section class="container section">
        ${U.sectionHead("Where we live", "Three in four people live in the North Island. Auckland alone holds one in three. The Chatham Islands, outside the map frame, fell 5.4%.")}
        <div class="map-layout">
          <figure class="map-figure">
            <div class="chart" id="home-map" aria-label="Map of regional population and growth"></div>
            <div class="map-note">
              <span class="map-key"><i></i> Circle = people, 2023</span>
              <span>Shade = growth 2018–23 &middot; Stats NZ</span>
            </div>
          </figure>
          <div>
            <table class="data-table" style="min-width:0">
              <thead><tr><th>Region</th><th class="num">Population</th><th class="num">2018–23</th><th class="num">Share</th></tr></thead>
              <tbody>${top.map((r) => `<tr>
                <td class="region-name"><a href="#/population" style="color:inherit;text-decoration:none">${r.name}</a></td>
                <td class="num">${C.fmt.int(r.pop2023)}</td>
                <td class="num" style="color:var(--sea)">+${r.change}%</td>
                <td class="num">${r.share.toFixed(1)}%</td>
              </tr>`).join("")}</tbody>
            </table>
            <p class="table-caption">Usually resident population, 2023 Census. <a href="#/population">All 16 regions and the age structure</a>.</p>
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
        ${U.sectionHead("The five chapters", "A publication, not a dashboard: each chapter is a complete reading of one part of the country.")}
        ${U.chapterList([
          { route: "home", num: "01", title: "Overview", desc: "The record at a glance, the long population curve and the national ledger.", count: "4 charts · 1 map" },
          { route: "population", num: "02", title: "Population", desc: "The census, the age structure, migration and the regions.", count: "5 charts · 1 map" },
          { route: "economy", num: "03", title: "Economy", desc: "Output per person, prices, work, trade and the shape of the economy.", count: "4 charts · 1 table" },
          { route: "society", num: "04", title: "Society", desc: "Health, education and housing, with the census change since 2013.", count: "3 views · 1 table" },
          { route: "sources", num: "05", title: "Sources & methods", desc: "The agencies, the definitions, the downloads and the limits.", count: "6 sources · 10 definitions" },
        ])}
      </section>
    `;

    let mode = "level";
    const chartEl = root.querySelector("#home-pop-chart");
    const draw = () => C.line(chartEl, chartOptions(mode));
    draw();
    root.querySelectorAll("[data-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        mode = btn.getAttribute("data-mode");
        root.querySelectorAll("[data-mode]").forEach((b) => {
          const on = b === btn;
          b.classList.toggle("is-active", on);
          b.setAttribute("aria-selected", on ? "true" : "false");
        });
        draw();
      });
    });

    C.map(root.querySelector("#home-map"), {
      data: D.regions.list.filter((r) => r.island !== "Chatham"),
      geo: window.TIRO_GEO,
      ariaLabel: "Regional population and growth, 2018 to 2023",
    });
  }

  window.TIRO_PAGES = window.TIRO_PAGES || {};
  window.TIRO_PAGES.home = { render };
})();
