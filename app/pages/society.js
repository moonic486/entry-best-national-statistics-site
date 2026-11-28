/* Tiro — chapter 04, Society: health, education and housing. */

(function () {
  const D = window.TIRO_DATA;
  const U = window.TiroUI;
  const C = window.TiroChart;

  const TABS = {
    health: {
      label: "Health",
      title: "Longer lives, a plateau, and a falling birth rate",
      deck: "Life expectancy, infant mortality and health spending, 1960–2024.",
      note: "Life expectancy at birth reached 82.0 years in 2024, up from 75.4 in 1990. The last five years have been flat, and infant mortality has fallen to 4.0 deaths per 1,000 live births.",
      facts: [
        { label: "Life expectancy at birth", value: "82.0", unit: "years", meta: "2024 · World Bank WDI" },
        { label: "Infant mortality", value: "4.0", unit: "per 1,000", meta: "2024 · World Bank WDI" },
        { label: "Health spending", value: "10.1%", unit: "of GDP", meta: "2024 · World Bank WDI" },
        { label: "Total fertility rate", value: "1.57", unit: "births per woman", meta: "2024 · World Bank WDI" },
      ],
      source: "World Bank WDI, 2026 release; underlying series from UN World Population Prospects.",
    },
    education: {
      label: "Education",
      title: "More degrees, fewer adults without a qualification",
      deck: "The highest qualification of adults, 2013–2023, and what the state spends.",
      note: "Just over a quarter of adults now hold a bachelor's degree or higher, while the share with no qualification has fallen by five percentage points since 2013. Public spending on education was 5.2% of GDP in 2023.",
      facts: [
        { label: "Adults with a degree", value: "27.1%", unit: "of adults 15+", meta: "2023 · Stats NZ census" },
        { label: "With no qualification", value: "15.7%", unit: "of adults 15+", meta: "2023 · Stats NZ census" },
        { label: "Public education spending", value: "5.2%", unit: "of GDP", meta: "2023 · World Bank WDI" },
        { label: "Adults with a degree, 2013", value: "20.0%", unit: "of adults 15+", meta: "2013 · Stats NZ census" },
      ],
      source: "Stats NZ 2023 Census; World Bank WDI education expenditure.",
    },
    housing: {
      label: "Housing",
      title: "Ownership edged up; rent rose by a third",
      deck: "Home ownership and the median weekly rent, 2013–2023.",
      note: "Two-thirds of households owned their home or held it in a family trust in 2023, up from 64.5% in 2018. The median weekly rent rose from $340 to $450 over the same period, a 32.4% increase.",
      facts: [
        { label: "Home ownership", value: "66.0%", unit: "of households", meta: "2023 · Stats NZ census" },
        { label: "Renting households", value: "565,974", unit: "", meta: "2023 · Stats NZ census" },
        { label: "Median weekly rent", value: "$450", unit: "", meta: "2023 · Stats NZ census" },
        { label: "Rent change, 2018–23", value: "+32.4%", unit: "", meta: "Stats NZ census" },
      ],
      source: "Stats NZ, 2023 Census population, dwelling and housing highlights.",
    },
  };

  function render(root) {
    let tab = "health";
    let healthSeries = new Set(["life", "infant"]);

    root.innerHTML = `
      ${U.pageHead({
        num: "04",
        label: "Society",
        title: "How the country is doing.",
        lede: `A country's statistics are not only its output. This chapter follows three parts of everyday life — health, education and housing — across the censuses and the annual series that sit between them. The picture is of longer lives, more qualifications, and a housing market that has priced a generation differently.`,
        meta: ["2023 Census", "Health to 2024", "Education to 2023", "Housing to 2023"],
      })}

      ${U.kpis([
        { label: "Life expectancy at birth", value: "82.0", unit: "years", change: "−0.3 years since 2020", dir: "down", meta: "2024 &middot; World Bank WDI" },
        { label: "Infant mortality", value: "4.0", unit: "per 1,000", change: "−5.1 since 1990", meta: "2024 &middot; World Bank WDI" },
        { label: "Health spending", value: "10.1%", unit: "of GDP", change: "+1.4 pp since 2019", meta: "2024 &middot; World Bank WDI" },
        { label: "Adults with a degree", value: "27.1%", change: "+2.3 pp since 2018", meta: "2023 &middot; Stats NZ census" },
      ])}

      <section class="container section">
        <div class="tabbed">
          <div class="tabbed-head">
            <div>
              <h2 id="society-tab-title">Health</h2>
              <p id="society-tab-note"></p>
            </div>
            <div class="tabs" role="tablist" aria-label="Society topic">
              <button class="tab is-active" type="button" role="tab" aria-selected="true" data-tab="health">Health</button>
              <button class="tab" type="button" role="tab" aria-selected="false" data-tab="education">Education</button>
              <button class="tab" type="button" role="tab" aria-selected="false" data-tab="housing">Housing</button>
            </div>
          </div>
          <div class="tab-panel" id="society-panel" role="tabpanel"></div>
          <p class="plate-foot" id="society-source"></p>
        </div>
      </section>

      <section class="container section">
        ${U.sectionHead("The census record, 2013–2023", "Seven measures of daily life, from the census. A dash means the source did not publish a comparable figure for that year.")}
        <div class="data-table-wrap" style="margin-top:20px">
          <table class="data-table census-table" style="min-width:520px">
            <thead><tr><th scope="col">Measure</th><th class="num" scope="col">2013</th><th class="num" scope="col">2018</th><th class="num" scope="col">2023</th><th scope="col" class="col-unit">Unit</th></tr></thead>
            <tbody>${D.social.censusRows.map((row) => {
              const cell = (v) => v == null ? "—" : row.unit.includes("%") ? Number(v).toFixed(1) : C.fmt.int(v);
              return `<tr>
                <td class="region-name">${row.indicator}</td>
                <td class="num">${cell(row.values[2013])}</td>
                <td class="num">${cell(row.values[2018])}</td>
                <td class="num" style="font-weight:500">${cell(row.values[2023])}</td>
                <td class="col-unit" style="color:var(--ink-2);font-size:10px">${row.unit}</td>
              </tr>`;
            }).join("")}</tbody>
          </table>
        </div>
        <p class="table-caption">Source: Stats NZ, 2023 Census population, dwelling and housing highlights; 2013 and 2018 censuses for comparison. Percentages are of the population or households named in the unit column.</p>
      </section>

      <section class="container section">
        <div class="two-col">
          <div class="prose">
            <h2>What has changed since 2013</h2>
            <p>Lives are longer and more qualified, but the gains are uneven. Life expectancy rose 6.6 years between 1990 and 2024, yet it has slipped slightly since 2020. The share of adults with a degree rose from 20.0% to 27.1%; the share with no qualification fell from 20.9% to 15.7%.</p>
            <p>Housing is the sharpest break. Home ownership fell for most of the period covered by the census, then edged up in 2023. Renting households now number 565,974, almost a third of all households, and the median rent rose by nearly a third in five years.</p>
          </div>
          <div class="prose">
            <h2>What these numbers do not show</h2>
            <p>A national average hides a wide regional and ethnic spread. Life expectancy for Māori and Pacific peoples is lower than the all-population figure, and home ownership varies sharply by region and by age. Those breakdowns need larger tables than this chapter carries; they are published by Stats NZ and by the Ministry of Health.</p>
            <p><a href="#/sources">Where the numbers come from</a></p>
          </div>
        </div>
      </section>
    `;

    const panel = root.querySelector("#society-panel");
    const titleEl = root.querySelector("#society-tab-title");
    const noteEl = root.querySelector("#society-tab-note");
    const sourceEl = root.querySelector("#society-source");

    function facts(t) {
      return `<aside class="facts">
        <p class="facts-kicker">${t.label} &middot; the latest figures</p>
        ${t.facts.map((f) => `<div class="fact">
          <span class="fact-label">${f.label}</span>
          <span class="fact-value">${f.value}${f.unit ? `<small> ${f.unit}</small>` : ""}</span>
          <span class="fact-meta">${f.meta}</span>
        </div>`).join("")}
        <p class="facts-note">${t.note}</p>
      </aside>`;
    }

    function draw() {
      const t = TABS[tab];
      titleEl.textContent = t.title;
      noteEl.textContent = t.deck;
      sourceEl.innerHTML = `<span>Source: ${t.source}</span><span class="foot-right">Tab changes the chart and the figures</span>`;
      panel.innerHTML = `<div class="tab-main"><div class="chart" id="tab-chart"></div><div id="tab-legend"></div></div>${facts(t)}`;

      const chartEl = panel.querySelector("#tab-chart");
      if (tab === "health") {
        const onlyInfant = !healthSeries.has("life");
        const series = [];
        if (healthSeries.has("life")) series.push({ name: "Life expectancy (left)", values: D.social.lifeExp.values, color: "var(--sea)", axis: "left" });
        if (healthSeries.has("infant")) series.push({ name: "Infant mortality", values: D.social.infant.values, color: "var(--paua)", axis: onlyInfant ? "left" : "right" });
        C.line(chartEl, {
          height: 330,
          x: D.social.lifeExp.years,
          series,
          yFormat: (v) => Number(v).toFixed(0),
          y2Format: (v) => Number(v).toFixed(0),
          xTicks: 6,
          ariaLabel: "Life expectancy and infant mortality, New Zealand, 1960 to 2024",
          tipFor: (i) => `<span class="tip-year">${D.social.lifeExp.years[i]}</span>` +
            (healthSeries.has("life") ? `<span class="tip-row"><i style="background:var(--sea)"></i><span>Life expectancy</span><b>${D.social.lifeExp.values[i]} yrs</b></span>` : "") +
            (healthSeries.has("infant") ? `<span class="tip-row"><i style="background:var(--paua)"></i><span>Infant mortality</span><b>${D.social.infant.values[i]} / 1,000</b></span>` : ""),
        });
        const legend = document.createElement("div");
        legend.className = "legend";
        legend.setAttribute("role", "group");
        legend.setAttribute("aria-label", "Health series on the chart");
        legend.innerHTML = `<button type="button" class="legend-item" data-series="life" aria-pressed="${healthSeries.has("life")}"><span class="swatch" style="background:var(--sea)"></span>Life expectancy, years${onlyInfant ? "" : " (left)"}</button>
          <button type="button" class="legend-item" data-series="infant" aria-pressed="${healthSeries.has("infant")}"><span class="swatch" style="background:var(--paua)"></span>Infant deaths per 1,000${onlyInfant ? "" : " (right)"}</button>`;
        panel.querySelector("#tab-legend").appendChild(legend);
        legend.querySelectorAll("[data-series]").forEach((btn) => {
          btn.addEventListener("click", () => {
            const k = btn.getAttribute("data-series");
            if (healthSeries.has(k) && healthSeries.size === 1) return;
            if (healthSeries.has(k)) healthSeries.delete(k); else healthSeries.add(k);
            draw();
          });
        });
      } else if (tab === "education") {
        C.bars(chartEl, {
          height: 330,
          labels: ["2013", "2018", "2023"],
          series: [
            { name: "Adults with a degree", values: [20.0, 24.8, 27.1], color: "var(--sea)" },
            { name: "No qualification", values: [20.9, 18.2, 15.7], color: "var(--paua)" },
          ],
          max: 32,
          yFormat: (v) => v + "%",
          valueFormat: (v) => v + "%",
          ariaLabel: "Adults with a degree and adults with no qualification, 2013 to 2023",
          tipFor: (i) => `<span class="tip-year">${["2013", "2018", "2023"][i]}</span>
            <span class="tip-row"><i style="background:var(--sea)"></i><span>Degree or higher</span><b>${[20.0, 24.8, 27.1][i]}%</b></span>
            <span class="tip-row"><i style="background:var(--paua)"></i><span>No qualification</span><b>${[20.9, 18.2, 15.7][i]}%</b></span>`,
        });
        const legend = document.createElement("div");
        legend.className = "legend";
        legend.innerHTML = `<span class="legend-item" style="cursor:default"><span class="swatch" style="background:var(--sea)"></span>Degree or higher</span><span class="legend-item" style="cursor:default"><span class="swatch" style="background:var(--paua)"></span>No qualification</span>`;
        panel.querySelector("#tab-legend").appendChild(legend);
      } else {
        C.bars(chartEl, {
          height: 330,
          labels: ["2013", "2018", "2023"],
          series: [{ name: "Median weekly rent", values: [280, 340, 450], color: "var(--sea)" }],
          max: 500,
          yFormat: (v) => "$" + v,
          valueFormat: (v) => "$" + v,
          barLabels: true,
          ariaLabel: "Median weekly rent, 2013 to 2023",
          tipFor: (i) => `<span class="tip-year">${["2013", "2018", "2023"][i]}</span><span class="tip-row"><i style="background:var(--sea)"></i><span>Median weekly rent</span><b>$${[280, 340, 450][i]}</b></span>`,
        });
        const legend = document.createElement("div");
        legend.className = "legend";
        legend.innerHTML = `<span class="legend-item" style="cursor:default"><span class="swatch" style="background:var(--sea)"></span>Median weekly rent paid by renting households, NZ$</span>`;
        panel.querySelector("#tab-legend").appendChild(legend);
      }
    }

    draw();
    root.querySelectorAll("[data-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        tab = btn.getAttribute("data-tab");
        root.querySelectorAll("[data-tab]").forEach((b) => {
          const on = b === btn;
          b.classList.toggle("is-active", on);
          b.setAttribute("aria-selected", on ? "true" : "false");
        });
        draw();
      });
    });
  }

  window.TIRO_PAGES = window.TIRO_PAGES || {};
  window.TIRO_PAGES.society = { render };
})();
