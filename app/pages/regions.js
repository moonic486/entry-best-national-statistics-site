/* Tiro — the regional index: every census area in one list, linked to its profile. */

(function () {
  const D = window.TIRO_DATA;
  const U = window.TiroUI;
  const C = window.TiroChart;
  const AREAS = D.regions.list.slice().sort((a, b) => b.pop2023 - a.pop2023);
  const MAX = Math.max(...AREAS.map((r) => r.pop2023));

  function pct(v) {
    return (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v).toFixed(1) + "%";
  }

  function group(island, label) {
    const rows = AREAS.filter((r) => r.island === island);
    const total = rows.reduce((a, r) => a + r.pop2023, 0);
    return `<div class="region-group">
      <div class="region-group-title"><span>${label}</span><span>${rows.length} ${rows.length === 1 ? "area" : "areas"} &middot; ${C.fmt.int(total)} people</span></div>
      ${rows.map((r) => {
        const d = D.regionDetail[r.name];
        return `<a class="region-row" href="#/region/${U.slug(r.name)}">
          <span class="rr-name">${r.name}<small>${island === "Chatham" ? "Area outside a regional council" : island + " Island"}</small></span>
          <span class="rr-bar" aria-hidden="true"><i style="width:${(r.pop2023 / MAX * 100).toFixed(1)}%"></i></span>
          <span class="rr-pop">${C.fmt.int(r.pop2023)}</span>
          <span class="rr-change${r.change < 0 ? " is-down" : ""}">${pct(r.change)}</span>
          <span class="rr-age">${d.ages["2023"].median}</span>
          <span class="rr-arrow" aria-hidden="true">Open</span>
        </a>`;
      }).join("")}
    </div>`;
  }

  function render(root) {
    root.innerHTML = `
      ${U.pageHead({
        num: "R",
        label: "Regional index",
        title: "Seventeen places, measured.",
        lede: `The census divides New Zealand into 16 regional council areas and one area outside a regional council, the Chatham Islands. This index puts every count in one list and opens a profile for each: population history, age structure, growth rank and the census table behind it.`,
        meta: ["16 regions + Chatham Islands", "2023 Census", "Stats NZ", "Profiles linked"],
      })}

      ${U.kpis([
        { label: "Usually resident population", value: "4,993,923", change: "2023 Census count", meta: "Stats NZ census" },
        { label: "Census areas", value: "17", change: "16 regions and Chatham Islands", meta: "Stats NZ census" },
        { label: "Fastest growth, 2018–23", value: "+10.3%", change: "Tasman", meta: "2023 Census" },
        { label: "Median age", value: "38.1", unit: "years", change: "National figure", meta: "2023 Census" },
      ])}

      <section class="container section" aria-labelledby="index-title">
        <div class="section-head">
          <h2 id="index-title">Every census area</h2>
          <p>Population at the 2023 Census, change since 2018, and median age. The bar is population against Auckland, the largest area. Select a row for the full profile.</p>
        </div>
        <div class="region-index">
          <div class="region-row region-head-row" aria-hidden="true">
            <span>Area</span><span class="rr-bar"></span><span class="rr-pop">Population</span><span class="rr-change">2018–23</span><span class="rr-age">Median age</span><span class="rr-arrow"></span>
          </div>
          ${group("North", "North Island")}
          ${group("South", "South Island")}
          ${group("Chatham", "Chatham Islands")}
        </div>
        <p class="table-caption">Usually resident population, 2023 Census. The Chatham Islands are shown separately because they lie outside the regional council map frame. Counts can differ from the national total by a few people because of fixed random rounding.</p>
      </section>

      <section class="container section">
        <div class="two-col">
          <div class="prose">
            <h2>Count, not estimate</h2>
            <p>Every figure in this index is a census count of people who were in New Zealand on census night and usually live in the area. The national estimated resident population, which allows for people the census missed, was 5,324,700 in 2025. The two are different measures and are not mixed here.</p>
            <p><a href="#/population">The Population chapter explains the difference</a> and carries the age structure and migration series for the country as a whole.</p>
          </div>
          <div class="prose">
            <h2>How to read a profile</h2>
            <p>Each profile gives the population at the 2013, 2018 and 2023 censuses, the age structure as shares, the area's rank by growth out of 17, and the number of dwellings. The source box names the Stats NZ table used for each figure, so a number can be traced back to the published count.</p>
            <p>Growth between censuses reflects births, deaths and migration over five years. It is not an estimate for any later year, and a small base makes a percentage change volatile.</p>
          </div>
        </div>
      </section>
    `;
    return "Regions — Tiro";
  }

  window.TIRO_PAGES = window.TIRO_PAGES || {};
  window.TIRO_PAGES.regions = { render };
})();
