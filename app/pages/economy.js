/* Tiro — chapter 03, Economy. */

(function () {
  const D = window.TIRO_DATA;
  const U = window.TiroUI;
  const C = window.TiroChart;

  const COUNTRIES = [
    { key: "NZ", name: "New Zealand", label: "NZ", color: "var(--sea)" },
    { key: "AUS", name: "Australia", label: "AUS", color: "var(--sea-2)" },
    { key: "CAN", name: "Canada", label: "CAN", color: "var(--paua)" },
    { key: "IRL", name: "Ireland", label: "IRL", color: "var(--gold)" },
  ];

  function render(root) {
    const active = new Set(["NZ", "AUS", "CAN", "IRL"]);
    let mode = "level";

    root.innerHTML = `
      ${U.pageHead({
        num: "03",
        label: "Economy",
        title: "Output, prices, and the shape of work.",
        lede: `New Zealand produced US$264.1 billion of goods and services in 2025, or US$49,591 for every person. The economy is small, open and dominated by services; its output per person has trailed Australia and Canada for most of the past three decades.`,
        meta: ["Current US$", "World Bank WDI, 2026 release", "2025 provisional", "Sectors to 2023"],
      })}

      ${U.kpis([
        { label: "Gross domestic product", value: "264.1", unit: "USD bn", change: "+0.5% real on 2024", meta: "2025 &middot; World Bank WDI" },
        { label: "GDP per person", value: "49,591", unit: "USD", change: "+0.3% on 2024", meta: "2025 &middot; World Bank WDI" },
        { label: "Consumer price inflation", value: "2.8%", change: "−0.1 pp on 2024", meta: "2025 &middot; World Bank WDI" },
        { label: "Unemployment", value: "5.1%", change: "+0.4 pp on 2024", dir: "down", meta: "2025 &middot; World Bank / ILO" },
      ])}

      <section class="container section">
        <figure class="plate">
          <header class="plate-head">
            <div class="plate-title">
              <h2>Income per person, in four countries</h2>
              <p>New Zealand's GDP per person was US$49,432 in 2024, below Australia (US$64,610) and Canada (US$55,016), and less than half Ireland's figure. Ireland is an outlier because its GDP is lifted by multinational accounting.</p>
            </div>
            <div class="plate-tools">
              <div class="tabs" role="tablist" aria-label="Economic comparison measure">
                <button class="tab is-active" type="button" role="tab" aria-selected="true" data-mode="level">GDP per person</button>
                <button class="tab" type="button" role="tab" aria-selected="false" data-mode="growth">New Zealand growth</button>
              </div>
            </div>
          </header>
          <div class="chart" id="compare-chart"></div>
          <div class="chart" id="compare-legend" style="margin-top:2px"></div>
          <figcaption class="plate-foot">
            <span id="compare-source">Source: World Bank World Development Indicators, GDP per person, current US$, 1990–2024.</span>
            <span class="foot-right">Annual data &middot; World Bank WDI</span>
          </figcaption>
        </figure>
      </section>

      <section class="container section">
        <figure class="plate">
          <header class="plate-head">
            <div class="plate-title">
              <h2>The shape of the economy</h2>
              <p>Services now produce 68.2% of value added, up from 60.3% in 1990. Agriculture's share fell from 6.0% in 1990 to 4.0% in 2023, even as the value of dairy, meat and horticulture exports grew.</p>
            </div>
          </header>
          <div class="chart" id="sector-chart"></div>
          <div class="chart" id="sector-legend" style="margin-top:2px"></div>
          <figcaption class="plate-foot">
            <span>Source: World Bank WDI, value added by sector, % of GDP, 1971–2023.</span>
            <span class="foot-right">Components sum to about 92% of GDP; taxes less subsidies make up the rest</span>
          </figcaption>
        </figure>
      </section>

      <section class="container section">
        <div class="two-col">
          <figure class="plate" style="margin-top:0">
            <header class="plate-head" style="margin-bottom:0">
              <div class="plate-title"><h3>Prices</h3><p>Annual change in the consumer price index.</p></div>
            </header>
            <div class="chart" id="inflation-chart"></div>
            <figcaption class="plate-foot"><span>World Bank WDI, 2000–2025</span></figcaption>
          </figure>
          <figure class="plate" style="margin-top:0">
            <header class="plate-head" style="margin-bottom:0">
              <div class="plate-title"><h3>Work</h3><p>Unemployment, ILO modelled estimate.</p></div>
            </header>
            <div class="chart" id="unemployment-chart"></div>
            <figcaption class="plate-foot"><span>World Bank WDI, 1991–2025</span></figcaption>
          </figure>
        </div>
        <div class="callout"><strong>One shock, two curves.</strong> Inflation peaked at 7.2% in 2022 and has since fallen to 2.8%. Unemployment lagged: it reached a low of 3.3% in 2022 and was 5.1% in 2025 as the labour market cooled.</div>
      </section>

      <section class="container section">
        <figure class="plate">
          <header class="plate-head">
            <div class="plate-title">
              <h2>Open to the world</h2>
              <p>Exports and imports each run at roughly a quarter of GDP. The pandemic border closure cut services exports sharply in 2020; goods trade recovered faster than tourism.</p>
            </div>
          </header>
          <div class="chart" id="trade-chart"></div>
          <div class="chart" id="trade-legend" style="margin-top:2px"></div>
          <figcaption class="plate-foot">
            <span>Source: World Bank WDI, exports and imports of goods and services, % of GDP, 1970–2024.</span>
            <span class="foot-right">2024: exports 24.7%, imports 26.0%</span>
          </figcaption>
        </figure>
      </section>

      <section class="container section">
        ${U.sectionHead("Key indicators, 2016–2025", "Current prices in US dollars, annual averages. A dash means the source has not published the year.")}
        <div class="data-table-wrap" style="margin-top:20px">
          <table class="data-table econ-table" style="min-width:760px">
            <thead><tr>
              <th scope="col">Year</th><th class="num" scope="col">GDP</th><th class="num" scope="col">GDP per person</th>
              <th class="num" scope="col">Real growth</th><th class="num" scope="col">CPI</th><th class="num" scope="col">Unemployment</th><th class="num col-debt" scope="col">Net debt</th>
            </tr></thead>
            <tbody>${D.macro.years.slice().reverse().map((year, i) => {
              const j = D.macro.years.length - 1 - i;
              const g = D.macro.growth[j];
              return `<tr>
                <td class="region-name">${year}</td>
                <td class="num">${D.macro.gdp[j] == null ? "—" : "US$" + D.macro.gdp[j].toFixed(1) + "b"}</td>
                <td class="num">${D.macro.gdpPc[j] == null ? "—" : "US$" + C.fmt.int(D.macro.gdpPc[j])}</td>
                <td class="num" style="color:${g < 0 ? "var(--rust)" : "var(--sea)"}">${g == null ? "—" : (g > 0 ? "+" : "") + g.toFixed(1) + "%"}</td>
                <td class="num">${D.macro.cpi[j] == null ? "—" : D.macro.cpi[j].toFixed(1) + "%"}</td>
                <td class="num">${D.macro.unemployment[j] == null ? "—" : D.macro.unemployment[j].toFixed(1) + "%"}</td>
                <td class="num col-debt">${D.macro.debt[j] == null ? "—" : D.macro.debt[j].toFixed(1) + "%"}</td>
              </tr>`;
            }).join("")}</tbody>
          </table>
        </div>
        <p class="table-caption">Source: World Bank WDI, 2026 release. Net debt is central government debt as a share of GDP. 2025 figures are provisional. <a href="#/sources">Download the table</a>.</p>
      </section>

      <section class="container section">
        <div class="two-col">
          <div class="prose">
            <h2>Why the comparison matters</h2>
            <p>GDP per person is the simplest cross-country measure of average output, but it is not a measure of wellbeing. It ignores unpaid work, the distribution of income, and the cost of living. New Zealand's figure is also affected by a persistently high exchange rate and by the price of its exports.</p>
            <p>Ireland's 2024 figure of US$112,895 is not a mistake in the data: it reflects the scale of multinational firms booked in Ireland. It is included here because it shows how far the measure can move when the production boundary changes.</p>
          </div>
          <div class="prose">
            <h2>What is not in this chapter</h2>
            <p>Household income, wealth, productivity by industry, and the distribution of gains are not shown here. They need survey data that is published less often and with longer lags. The source register lists what is used and what is left out.</p>
            <p><a href="#/society">The Society chapter looks at health, education and housing.</a></p>
          </div>
        </div>
      </section>
    `;

    const compareEl = root.querySelector("#compare-chart");
    const legendEl = root.querySelector("#compare-legend");

    function drawCompare() {
      const sourceEl = root.querySelector("#compare-source");
      if (mode === "growth") {
        if (sourceEl) sourceEl.textContent = "Source: World Bank World Development Indicators, real GDP growth, annual %, 1961–2025.";
        legendEl.innerHTML = "";
        C.line(compareEl, {
          height: 360,
          x: D.macroLong.growthYears,
          series: [{ name: "Real GDP growth", values: D.macroLong.growth, color: "var(--sea-2)" }],
          yFormat: (v) => (v > 0 ? "+" : "") + Number(v).toFixed(1) + "%",
          zero: true,
          xTicks: 6,
          ariaLabel: "New Zealand real GDP growth, 1961 to 2025",
          annotations: [{ x: 2020, text: "2020", align: "middle" }],
          tipFor: (i) => `<span class="tip-year">${D.macroLong.growthYears[i]}</span><span class="tip-row"><i style="background:var(--sea-2)"></i><span>Real growth</span><b>${D.macroLong.growth[i] > 0 ? "+" : ""}${D.macroLong.growth[i].toFixed(2)}%</b></span>`,
        });
        return;
      }
      if (sourceEl) sourceEl.textContent = "Source: World Bank World Development Indicators, GDP per person, current US$, 1990–2024.";
      const series = COUNTRIES.filter((c) => active.has(c.key)).map((c) => ({
        name: c.name,
        label: c.label + " " + (D.compare.series[c.key][D.compare.years.length - 1] / 1000).toFixed(1) + "k",
        values: D.compare.series[c.key],
        color: c.color,
      }));
      C.line(compareEl, {
        height: 360,
        x: D.compare.years,
        series,
        yFormat: (v) => "US$" + (v / 1000).toFixed(0) + "k",
        xTicks: 6,
        endLabels: true,
        ariaLabel: "GDP per person, New Zealand, Australia, Canada and Ireland, 1990 to 2024",
        tipFor: (i) => `<span class="tip-year">${D.compare.years[i]}</span>` + series.map((s) => `<span class="tip-row"><i style="background:${s.color}"></i><span>${s.name}</span><b>US$${C.fmt.int(s.values[i])}</b></span>`).join(""),
      });
      legendEl.innerHTML = `<div class="legend" role="group" aria-label="Countries on the chart">${COUNTRIES.map((c) => `<button type="button" class="legend-item" data-country="${c.key}" aria-pressed="${active.has(c.key)}"><span class="swatch" style="background:${c.color}"></span>${c.name}</button>`).join("")}</div>`;
      legendEl.querySelectorAll("[data-country]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const key = btn.getAttribute("data-country");
          if (active.has(key) && active.size === 1) return;
          if (active.has(key)) active.delete(key); else active.add(key);
          drawCompare();
        });
      });
    }

    drawCompare();
    root.querySelectorAll("[data-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        mode = btn.getAttribute("data-mode");
        root.querySelectorAll("[data-mode]").forEach((b) => {
          const on = b === btn;
          b.classList.toggle("is-active", on);
          b.setAttribute("aria-selected", on ? "true" : "false");
        });
        compareEl.innerHTML = "";
        drawCompare();
      });
    });

    /* sectors */
    C.stacked(root.querySelector("#sector-chart"), {
      height: 360,
      x: D.sectors.years,
      series: [
        { name: "Services", values: D.sectors.services, color: "var(--sea)" },
        { name: "Industry", values: D.sectors.industry, color: "var(--paua)" },
        { name: "Agriculture", values: D.sectors.agri, color: "var(--gold)" },
      ],
      yFormat: (v) => v + "%",
      max: 100,
      ariaLabel: "Share of GDP by sector, 1971 to 2023",
      tipFor: (i) => `<span class="tip-year">${D.sectors.years[i]}</span>
        <span class="tip-row"><i style="background:var(--sea)"></i><span>Services</span><b>${D.sectors.services[i]}%</b></span>
        <span class="tip-row"><i style="background:var(--paua)"></i><span>Industry</span><b>${D.sectors.industry[i]}%</b></span>
        <span class="tip-row"><i style="background:var(--gold)"></i><span>Agriculture</span><b>${D.sectors.agri[i]}%</b></span>`,
    });
    const last = D.sectors.years.length - 1;
    root.querySelector("#sector-legend").innerHTML = `<div class="legend">
      <span class="legend-item" style="cursor:default"><span class="swatch" style="background:var(--sea)"></span>Services ${D.sectors.services[last]}%</span>
      <span class="legend-item" style="cursor:default"><span class="swatch" style="background:var(--paua)"></span>Industry ${D.sectors.industry[last]}%</span>
      <span class="legend-item" style="cursor:default"><span class="swatch" style="background:var(--gold)"></span>Agriculture ${D.sectors.agri[last]}%</span>
    </div>`;

    /* inflation */
    C.line(root.querySelector("#inflation-chart"), {
      height: 250,
      x: D.social.inflation.years,
      series: [{ name: "Inflation", values: D.social.inflation.values, color: "var(--sea)" }],
      yFormat: (v) => v + "%",
      xTicks: 4,
      ariaLabel: "Consumer price inflation, 2000 to 2025",
      annotations: [{ x: 2022, text: "7.2%", align: "middle", strong: true }],
      tipFor: (i) => `<span class="tip-year">${D.social.inflation.years[i]}</span><span class="tip-row"><i style="background:var(--sea)"></i><span>Inflation</span><b>${D.social.inflation.values[i]}%</b></span>`,
    });

    /* unemployment */
    C.line(root.querySelector("#unemployment-chart"), {
      height: 250,
      x: D.social.unemployment.years,
      series: [{ name: "Unemployment", values: D.social.unemployment.values, color: "var(--sea-2)" }],
      yFormat: (v) => v + "%",
      xTicks: 5,
      ariaLabel: "Unemployment rate, 1991 to 2025",
      annotations: [{ x: 2022, text: "3.3% low", align: "middle" }],
      tipFor: (i) => `<span class="tip-year">${D.social.unemployment.years[i]}</span><span class="tip-row"><i style="background:var(--sea-2)"></i><span>Unemployment</span><b>${D.social.unemployment.values[i]}%</b></span>`,
    });

    /* trade */
    root.querySelector("#trade-legend").innerHTML = `<div class="legend">
      <span class="legend-item" style="cursor:default"><span class="swatch" style="background:var(--sea)"></span>Exports 24.7% of GDP</span>
      <span class="legend-item" style="cursor:default"><span class="swatch" style="background:var(--gold)"></span>Imports 26.0% of GDP</span>
    </div>`;
    C.line(root.querySelector("#trade-chart"), {
      height: 340,
      x: D.social.trade.years,
      series: [
        { name: "Exports", values: D.social.trade.exports, color: "var(--sea)" },
        { name: "Imports", values: D.social.trade.imports, color: "var(--gold)" },
      ],
      yFormat: (v) => v + "%",
      xTicks: 6,
      ariaLabel: "Exports and imports as a share of GDP, 1970 to 2024",
      annotations: [{ x: 2020, text: "2020", align: "middle" }],
    });
  }

  window.TIRO_PAGES = window.TIRO_PAGES || {};
  window.TIRO_PAGES.economy = { render };
})();
