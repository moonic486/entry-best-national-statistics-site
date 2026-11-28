/* Tiro — chapter 02, Population. */

(function () {
  const D = window.TIRO_DATA;
  const U = window.TiroUI;
  const C = window.TiroChart;

  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  function migrationDate(i) {
    const months = 2001 * 12 + 11 + i * 3;
    return MONTHS[months % 12] + " " + Math.floor(months / 12);
  }

  function ageStats(year) {
    const v = D.age.years[year];
    const total = D.age.total[year];
    const sum = (a) => a.reduce((x, y) => x + y, 0);
    const older = sum(v.slice(v.length - 6));
    const young = sum(v.slice(0, 3));
    const max = Math.max(...v);
    return {
      total,
      median: D.age.median[year],
      older,
      olderShare: (older / total) * 100,
      young,
      youngShare: (young / total) * 100,
      largest: D.age.bands[v.indexOf(max)],
      largestValue: max,
    };
  }

  function render(root) {
    const a23 = ageStats("2023");
    const a18 = ageStats("2018");
    const reg = D.regions.list;
    const state = { island: "all", sort: "pop2023", dir: -1, year: "2023" };

    root.innerHTML = `
      ${U.pageHead({
        num: "02",
        label: "Population",
        title: "Who lives here, and where.",
        lede: `The 2023 Census counted 4,993,923 people usually living in New Zealand, 294,168 more than in 2018. The estimated population, which allows for people the census missed, reached 5,324,700 in 2025. This chapter reads the count by age, by region, by ethnicity and by the movement of people across the border.`,
        meta: ["Census 2023", "Estimates to 2025", "16 regions + Chatham Islands", "Stats NZ &middot; World Bank WDI"],
      })}

      ${U.kpis([
        { label: "Estimated population", value: "5,324,700", change: "+0.7% on 2024", meta: "2025 &middot; World Bank WDI" },
        { label: "Median age", value: "38.1", unit: "years", change: "+0.7 years since 2018", meta: "2023 &middot; Stats NZ census" },
        { label: "Aged 65 and over", value: "828,585", change: "+15.9% since 2018", meta: "2023 &middot; Stats NZ census" },
        { label: "Net migration", value: "+73,300", change: "−35,500 on 2023", dir: "down", meta: "Year to Jun 2024 &middot; Stats NZ" },
      ])}

      <section class="container section">
        <figure class="plate">
          <header class="plate-head">
            <div class="plate-title">
              <h2>The shape of the population</h2>
              <p>Nineteen five-year bands, three censuses. The bulge at 30–34 is the largest single band in 2023; the base is narrower than the bands above it, which is what an ageing population looks like before it ages further.</p>
            </div>
            <div class="plate-tools">
              <div class="tabs" role="tablist" aria-label="Census year for age structure">
                <button class="tab" type="button" role="tab" aria-selected="false" data-year="2013">2013</button>
                <button class="tab" type="button" role="tab" aria-selected="false" data-year="2018">2018</button>
                <button class="tab is-active" type="button" role="tab" aria-selected="true" data-year="2023">2023</button>
              </div>
            </div>
          </header>
          <div class="chart" id="age-chart"></div>
          <figcaption class="plate-foot">
            <span>Source: Stats NZ, 2023 Census population counts by age; 2013 and 2018 censuses for comparison.</span>
            <span class="foot-right">Usually resident population &middot; fixed random rounding</span>
          </figcaption>
        </figure>
        <div class="note-grid is-four" style="margin-top:24px">
          <div class="note"><span class="note-fig">${a23.median}</span><h3>Median age</h3><p>${a18.median} in 2018; 38.0 in 2013.</p></div>
          <div class="note"><span class="note-fig">${a23.olderShare.toFixed(1)}%</span><h3>Aged 65+</h3><p>${C.fmt.int(a23.older)} people, up from ${C.fmt.int(a18.older)} in 2018.</p></div>
          <div class="note"><span class="note-fig">${a23.youngShare.toFixed(1)}%</span><h3>Under 15</h3><p>${C.fmt.int(a23.young)} children, a smaller share than in 2018 (${a18.youngShare.toFixed(1)}%).</p></div>
          <div class="note"><span class="note-fig">${a23.largest}</span><h3>Largest band</h3><p>${C.fmt.int(a23.largestValue)} people aged ${a23.largest}, the largest five-year band in the count.</p></div>
        </div>
      </section>

      <section class="container section">
        <figure class="plate">
          <header class="plate-head">
            <div class="plate-title">
              <h2>Sixty-five years of growth, in one line</h2>
              <p>From 2.37 million in 1960 to 5.32 million in 2025. The steepest sustained rise began in 2013 and has not fully flattened, even as annual growth slowed after 2023.</p>
            </div>
            <div class="plate-tools">
              <div class="tabs" role="tablist" aria-label="Population measure">
                <button class="tab is-active" type="button" role="tab" aria-selected="true" data-mode="level">Population</button>
                <button class="tab" type="button" role="tab" aria-selected="false" data-mode="growth">Annual growth</button>
              </div>
            </div>
          </header>
          <div class="chart" id="pop-chart"></div>
          <figcaption class="plate-foot"><span>Source: World Bank World Development Indicators, 2026 release.</span><span class="foot-right">Census years marked</span></figcaption>
        </figure>
      </section>

      <section class="container section">
        <figure class="plate">
          <header class="plate-head">
            <div class="plate-title">
              <h2>People arriving, people leaving</h2>
              <p>Net migration is the balance of people who move here for a year or more and people who leave for that long. The border closure of 2020 shows up as a long slide, then a record surge as it reopened.</p>
            </div>
          </header>
          <div class="chart" id="migration-chart"></div>
          <figcaption class="plate-foot">
            <span>Source: Stats NZ, International migration: June 2024. Year ended in the month shown.</span>
            <span class="foot-right">Arrivals 204,500 &middot; departures 131,200 &middot; year to Jun 2024</span>
          </figcaption>
        </figure>
        <div class="callout"><strong>Read the lag.</strong> The figures are rolling 12-month totals. A change at the border takes most of a year to appear in full, which is why the 2020 closure looks like a slope rather than a step.</div>
      </section>

      <section class="container section">
        ${U.sectionHead("Where the people are", "Every regional council area grew between 2018 and 2023. The fastest was Tasman; the slowest Southland. The Chatham Islands fell 5.4%.")}
        <div class="map-layout">
          <figure class="map-figure">
            <div class="chart" id="region-map" aria-label="Map of regional population and growth"></div>
            <div class="map-note">
              <span class="map-key"><i></i> Circle = people</span>
              <span>Shade = growth 2018–23 &middot; Stats NZ</span>
            </div>
          </figure>
          <div>
            <div class="table-tools">
              <div class="seg" role="group" aria-label="Filter regions by island">
                <button type="button" data-island="all" aria-pressed="true">All</button>
                <button type="button" data-island="North" aria-pressed="false">North Island</button>
                <button type="button" data-island="South" aria-pressed="false">South Island</button>
              </div>
              <span class="table-caption" style="margin:0">Click a column to sort</span>
            </div>
            <div class="data-table-wrap">
              <table class="data-table" id="region-table">
                <thead><tr>
                  <th data-sort="name" scope="col" tabindex="0">Region</th>
                  <th data-sort="pop2023" class="num" scope="col" tabindex="0" aria-sort="descending">Population <span class="sort-mark">↓</span></th>
                  <th data-sort="change" class="num" scope="col" tabindex="0">2018–23</th>
                  <th data-sort="share" class="num" scope="col" tabindex="0">Share</th>
                </tr></thead>
                <tbody></tbody>
              </table>
            </div>
            <p class="table-caption" id="region-caption"></p>
            <p class="table-caption">Chatham Islands lies outside the map frame. Regional counts can differ from the national total by a few people because of fixed random rounding.</p>
          </div>
        </div>
      </section>

      <section class="container section">
        <figure class="plate">
          <header class="plate-head">
            <div class="plate-title">
              <h2>A more diverse country</h2>
              <p>The European share fell from 74.0% in 2013 to 67.8% in 2023. Māori, Asian, Pacific and MELAA populations all grew faster than the European population; the Asian share rose most.</p>
            </div>
          </header>
          <div class="chart" id="ethnicity-chart"></div>
          <figcaption class="plate-foot"><span>Source: Stats NZ, 2023 Census ethnic group counts, 2013 and 2018 for comparison.</span><span class="foot-right">Multi-response: shares sum to more than 100%</span></figcaption>
        </figure>
        <div class="callout"><strong>How to read it.</strong> The bar is the 2023 share; the hollow marker is 2013. People could identify with more than one group, so the shares are of people who stated at least one ethnicity and do not add to 100%.</div>
      </section>

      <section class="container section">
        <div class="two-col">
          <div class="prose">
            <h2>Count or estimate?</h2>
            <p>The census is a count of people in the country on census night who usually live here. The estimated resident population is higher because it allows for people the census missed and for residents who were temporarily overseas. Both are published, and both are used on this site.</p>
            <p>The 2023 count was <strong>4,993,923</strong>. The 2025 estimate was <strong>5,324,700</strong>. The gap is not an error; it is the undercount and the two years of births, deaths and migration since the census.</p>
          </div>
          <div class="prose">
            <h2>What the census cannot say</h2>
            <p>A census is a snapshot, taken once every five years. Between censuses, the population is rolled forward with births, deaths and migration. The roll-forward is good at the national level and less certain for small areas, which is why regional figures here are census counts rather than estimates.</p>
            <p><a href="#/sources">Definitions and source register</a></p>
          </div>
        </div>
      </section>
    `;

    /* age structure */
    const ageEl = root.querySelector("#age-chart");
    const ageChart = () => {
      const vals = D.age.years[state.year].slice().reverse();
      const labels = D.age.bands.slice().reverse();
      const stats = ageStats(state.year);
      C.bars(ageEl, {
        height: 548,
        horizontal: true,
        labels,
        series: [{ name: "People", values: vals, color: "var(--sea)" }],
        max: 400000,
        yFormat: (v) => (v / 1000) + "k",
        valueFormat: (v) => C.fmt.int(v),
        ariaLabel: `Population of New Zealand by five-year age group, ${state.year} Census`,
        tipFor: (i) => `<span class="tip-year">${state.year} &middot; age ${labels[i]}</span>
          <span class="tip-row"><i style="background:var(--sea)"></i><span>People</span><b>${C.fmt.int(vals[i])}</b></span>
          <span class="tip-row"><i style="background:transparent"></i><span>Share</span><b>${(vals[i] / stats.total * 100).toFixed(1)}%</b></span>`,
      });
    };
    ageChart();
    root.querySelectorAll("[data-year]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.year = btn.getAttribute("data-year");
        root.querySelectorAll("[data-year]").forEach((b) => {
          const on = b === btn;
          b.classList.toggle("is-active", on);
          b.setAttribute("aria-selected", on ? "true" : "false");
        });
        ageChart();
      });
    });

    /* population line */
    const popEl = root.querySelector("#pop-chart");
    let mode = "level";
    const popChart = () => {
      if (mode === "growth") {
        C.line(popEl, {
          height: 320,
          x: D.population.growthYears,
          series: [{ name: "Annual growth", values: D.population.growthValues, color: "var(--sea-2)" }],
          yFormat: (v) => (v > 0 ? "+" : "") + Number(v).toFixed(1) + "%",
          zero: true,
          xTicks: 6,
          ariaLabel: "Annual population growth, 1961 to 2025",
          tipFor: (i) => `<span class="tip-year">${D.population.growthYears[i]}</span><span class="tip-row"><i style="background:var(--sea-2)"></i><span>Annual growth</span><b>${D.population.growthValues[i] > 0 ? "+" : ""}${D.population.growthValues[i].toFixed(2)}%</b></span>`,
        });
      } else {
        C.line(popEl, {
          height: 320,
          x: D.population.years,
          series: [{ name: "Population", values: D.population.values, color: "var(--sea)", area: true, areaOpacity: .08 }],
          yFormat: (v) => (v / 1e6).toFixed(v % 1e6 ? 1 : 0) + "m",
          xTicks: 6,
          ariaLabel: "Estimated resident population, 1960 to 2025",
          annotations: [{ x: 2023, text: "2023", align: "end", strong: true }],
          tipFor: (i) => `<span class="tip-year">${D.population.years[i]}</span><span class="tip-row"><i style="background:var(--sea)"></i><span>Population</span><b>${C.fmt.int(D.population.values[i])}</b></span>`,
        });
      }
    };
    popChart();
    root.querySelectorAll("[data-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        mode = btn.getAttribute("data-mode");
        root.querySelectorAll("[data-mode]").forEach((b) => {
          const on = b === btn;
          b.classList.toggle("is-active", on);
          b.setAttribute("aria-selected", on ? "true" : "false");
        });
        popChart();
      });
    });

    /* migration */
    C.line(root.querySelector("#migration-chart"), {
      height: 330,
      x: D.migration.values.map((_, i) => i),
      series: [{ name: "Net migration", values: D.migration.values, color: "var(--sea)", area: true, areaOpacity: .08 }],
      zero: true,
      xTicks: 6,
      xFormat: (i) => String(Math.floor((2001 * 12 + 11 + i * 3) / 12)),
      yFormat: (v) => (v / 1000).toFixed(0) + "k",
      ariaLabel: "Net migration, rolling year ended, December 2001 to June 2024",
      annotations: [
        { x: 73, text: "Border closed", align: "start" },
        { x: 83, text: "Reopened", align: "middle" },
      ],
      tipFor: (i) => `<span class="tip-year">${migrationDate(i)}</span><span class="tip-row"><i style="background:var(--sea)"></i><span>Net migration</span><b>${D.migration.values[i] > 0 ? "+" : ""}${C.fmt.int(D.migration.values[i])}</b></span><span class="tip-note">Year ended ${migrationDate(i)}</span>`,
    });

    /* region map + table */
    const mapEl = root.querySelector("#region-map");
    const tbody = root.querySelector("#region-table tbody");
    const caption = root.querySelector("#region-caption");
    const paths = () => mapEl.querySelectorAll(".region");

    function tableRows() {
      let rows = reg.filter((r) => state.island === "all" || r.island === state.island);
      rows = rows.slice().sort((a, b) => {
        if (state.sort === "name") return state.dir * a.name.localeCompare(b.name);
        return state.dir * ((a[state.sort] || 0) - (b[state.sort] || 0));
      });
      tbody.innerHTML = rows.map((r) => `<tr data-region="${r.name}">
        <td class="region-name">${r.name}${r.island === "Chatham" ? " <span class=island>inset</span>" : ""}</td>
        <td class="num">${C.fmt.int(r.pop2023)}</td>
        <td class="num" style="color:${r.change >= 0 ? "var(--sea)" : "var(--rust)"}">${r.change > 0 ? "+" : ""}${r.change}%</td>
        <td class="num">${r.share < 0.1 ? "&lt;0.1" : r.share.toFixed(1)}%</td>
      </tr>`).join("");
      caption.textContent = `${rows.length} ${state.island === "all" ? "areas" : state.island + " Island regions"} shown. National total: 4,993,923.`;
      root.querySelectorAll("#region-table thead th").forEach((th) => {
        const k = th.getAttribute("data-sort");
        if (!k) return;
        th.setAttribute("aria-sort", k === state.sort ? (state.dir > 0 ? "ascending" : "descending") : "none");
        th.querySelector(".sort-mark")?.remove();
        if (k === state.sort) {
          const mark = document.createElement("span");
          mark.className = "sort-mark";
          mark.textContent = state.dir > 0 ? "↑" : "↓";
          th.appendChild(mark);
        }
      });
      tbody.querySelectorAll("tr").forEach((tr) => {
        tr.addEventListener("mouseenter", () => {
          const name = tr.getAttribute("data-region");
          paths().forEach((p) => p.classList.toggle("is-active", p.getAttribute("aria-label").startsWith(name + ":")));
        });
        tr.addEventListener("mouseleave", () => paths().forEach((p) => p.classList.remove("is-active")));
      });
    }

    C.map(mapEl, {
      data: reg.filter((r) => r.island !== "Chatham"),
      geo: window.TIRO_GEO,
      ariaLabel: "Regional population and growth, 2018 to 2023",
      onHover: (name) => {
        tbody.querySelectorAll("tr").forEach((tr) => tr.classList.toggle("is-linked", tr.getAttribute("data-region") === name));
      },
    });
    tableRows();

    root.querySelectorAll("[data-island]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.island = btn.getAttribute("data-island");
        root.querySelectorAll("[data-island]").forEach((b) => b.setAttribute("aria-pressed", b === btn ? "true" : "false"));
        tableRows();
        paths().forEach((p) => {
          const name = p.getAttribute("aria-label").split(":")[0];
          const row = reg.find((r) => r.name === name);
          p.classList.toggle("is-muted", state.island !== "all" && row && row.island !== state.island);
        });
      });
    });
    root.querySelectorAll("#region-table thead th[data-sort]").forEach((th) => {
      const sortBy = () => {
        const k = th.getAttribute("data-sort");
        state.dir = state.sort === k ? -state.dir : k === "name" ? 1 : -1;
        state.sort = k;
        tableRows();
      };
      th.addEventListener("click", sortBy);
      th.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); sortBy(); }
      });
    });

    /* ethnicity */
    const ethRows = D.ethnicity.groups.map((g) => ({ name: g.name, from: g.values[0], to: g.values[2] }));
    C.dumbbell(root.querySelector("#ethnicity-chart"), {
      height: 300,
      rows: ethRows,
      max: 80,
      ariaLabel: "Ethnic group shares, 2013 to 2023",
      tipFor: (i) => {
        const g = D.ethnicity.groups[i];
        return `<span class="tip-year">${g.name}</span>
          <span class="tip-row"><i style="background:var(--sea)"></i><span>2023</span><b>${g.values[2]}%</b></span>
          <span class="tip-row"><i style="background:var(--sea-2)"></i><span>2018</span><b>${g.values[1]}%</b></span>
          <span class="tip-row"><i style="background:var(--paper)"></i><span>2013</span><b>${g.values[0]}%</b></span>`;
      },
    });
  }

  window.TIRO_PAGES = window.TIRO_PAGES || {};
  window.TIRO_PAGES.population = { render };
})();
