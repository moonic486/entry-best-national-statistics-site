/* Tiro — chapter 05, Sources & methods. */

(function () {
  const D = window.TIRO_DATA;
  const U = window.TiroUI;
  const C = window.TiroChart;

  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  function csvCell(v) {
    const s = v == null ? "" : String(v);
    return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }

  function downloadCsv(kind, file) {
    let rows = [];
    if (kind === "population") {
      rows.push(["year", "estimated_resident_population"]);
      D.population.years.forEach((y, i) => rows.push([y, D.population.values[i]]));
    } else if (kind === "migration") {
      rows.push(["year_ended_month", "net_migration"]);
      D.migration.values.forEach((v, i) => {
        const months = 2001 * 12 + 11 + i * 3;
        rows.push([MONTHS[months % 12] + " " + Math.floor(months / 12), v]);
      });
    } else if (kind === "regions") {
      rows.push(["region", "island", "population_2013", "population_2018", "population_2023", "change_2018_23_pct", "share_2023_pct"]);
      D.regions.list.forEach((r) => rows.push([r.name, r.island, r.pop2013, r.pop2018, r.pop2023, r.change, r.share]));
    } else {
      rows.push(["year", "gdp_current_usd_bn", "gdp_per_person_usd", "real_growth_pct", "cpi_pct", "unemployment_pct", "net_debt_pct_gdp"]);
      D.macro.years.forEach((y, i) => rows.push([y, D.macro.gdp[i], D.macro.gdpPc[i], D.macro.growth[i], D.macro.cpi[i], D.macro.unemployment[i], D.macro.debt[i]]));
    }
    const csv = rows.map((r) => r.map(csvCell).join(",")).join("\r\n");
    const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = file;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  function render(root) {
    root.innerHTML = `
      ${U.pageHead({
        num: "05",
        label: "Sources & methods",
        title: "Where every number comes from.",
        lede: `Tiro does not collect statistics. It brings together series published by Stats NZ, the World Bank, the United Nations and the survey and census programmes behind them, and it shows the year and the source beside every figure. This chapter is the audit trail: the agencies, the definitions, the files and the limits.`,
        meta: ["Edition 2026", "Retrieved 29 November 2026", "6 sources", "10 definitions"],
      })}

      <section class="container section">
        ${U.sectionHead("The source register", "Each agency, the dataset used, the years it covers and the licence it is published under.")}
        <div class="source-list">
          <div class="source-row source-head" aria-hidden="true">
            <span>Agency</span><span>Dataset and use</span><span>Coverage</span><span>Licence</span>
          </div>
          ${D.sources.map((s) => `<div class="source-row">
            <div><span class="source-agency">${s.agency}</span><span class="source-retrieved">Retrieved ${s.retrieved}</span></div>
            <div><strong>${s.dataset}</strong><span>${s.use}</span><a href="${s.url}" rel="noopener noreferrer">${s.url.replace("https://", "")}</a></div>
            <div class="source-coverage">${s.coverage}</div>
            <div class="source-licence">${s.licence}</div>
          </div>`).join("")}
        </div>
        <p class="table-caption">Links leave Tiro and open the publishing agency. The site itself loads no files from these addresses.</p>
      </section>

      <section class="container section">
        ${U.sectionHead("Definitions", "The words that change the number. Each definition is the one used by the source named.")}
        <dl class="def-list">
          ${D.definitions.map((d) => `<div class="def"><dt>${d.term}</dt><dd>${d.text}</dd></div>`).join("")}
        </dl>
      </section>

      <section class="container section">
        ${U.sectionHead("Download the data", "Four tidy files, generated in your browser from the same arrays that draw the charts. Nothing is uploaded.")}
        <div class="downloads">
          ${D.downloads.map((d) => `<button class="download" type="button" data-download="${d.kind}" data-file="${d.file}">
            <span><span class="dl-name">${d.name}</span><span class="dl-meta">CSV &middot; ${d.file}</span></span>
            <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2v11M6 9l4 4 4-4M3 17h14"></path></svg>
          </button>`).join("")}
        </div>
        <p class="table-caption" id="download-status" aria-live="polite">Each file carries a header row and the units named in the column names.</p>
      </section>

      <section class="container section">
        <div class="two-col">
          <div class="prose">
            <h2>How this edition is made</h2>
            <p><strong>One retrieval date.</strong> Every series was read on 29 November 2026 from the source named in the register. The World Bank release used here was last updated on 11 November 2026.</p>
            <p><strong>No adjustment.</strong> Figures are shown as published, rounded only for display. Percentages and changes are calculated from the published values; where a source publishes a change directly, that figure is used.</p>
            <p><strong>Years are labels, not assumptions.</strong> A figure labelled 2025 is the source's 2025 value, which may be provisional. A figure labelled 2023 may be a census count, not an estimate. The two are never mixed inside one series without a note.</p>
            <p><strong>Revisions.</strong> Series are revised by their publishers. When a revision changes a figure shown here, the corrected value replaces it and the correction is noted below. No corrections have been issued for this edition.</p>
            <h2>Known limits</h2>
            <ul>
              <li>National averages hide regional, ethnic and income differences. The census table on the Society page is the smallest breakdown this edition carries.</li>
              <li>GDP per person is not a measure of wellbeing and is not adjusted for purchasing power.</li>
              <li>Regional population figures are census counts; they are not estimates for later years.</li>
              <li>Ireland's GDP per person is affected by multinational accounting and is not directly comparable with the other three countries.</li>
              <li>Net migration is a rolling 12-month measure and is revised for up to 17 months after the border crossing.</li>
            </ul>
          </div>
          <div class="prose">
            <h2>Independence</h2>
            <p>Tiro is published by the Tiro Data Trust, an independent statistical annual based in Wellington. It is not affiliated with Stats NZ, the World Bank, the United Nations or the New Zealand Government. The names of those agencies are used only to identify the source of a figure.</p>
            <h2>Accessibility</h2>
            <p>The site is built to work at 390px and at desktop widths, with keyboard focus on every control, real table markup, text alternatives for charts, and a reduced-motion path that removes animation. Colour is never the only signal of a change: a sign and a word carry the direction too.</p>
            <h2>Licence and citation</h2>
            <p>The text and code of Tiro are released under the MIT licence. Data remain under the licence of their publisher, as listed in the register. Cite the edition, not this page:</p>
            <p class="citation">Tiro Data Trust. <em>Tiro: Aotearoa in numbers</em>, 2026 edition. Wellington, 29 November 2026.</p>
            <h2>Colophon</h2>
            <p>Set in Bodoni Moda, Public Sans and Spline Sans Mono, self-hosted as subset WOFF2 files. Charts are hand-drawn SVG; the map is simplified from GADM 4.1 boundaries. No analytics, cookies, trackers or network requests. Built as static files; the whole site is under 1 MB.</p>
          </div>
        </div>
      </section>

      <section class="container section">
        <div class="edition-stamp">
          <div><span class="stamp-label">Edition</span><span class="stamp-value">2026</span></div>
          <div><span class="stamp-label">Published</span><span class="stamp-value">29 Nov 2026</span></div>
          <div><span class="stamp-label">Sources</span><span class="stamp-value">6</span></div>
          <div><span class="stamp-label">Figures</span><span class="stamp-value">${D.ledger.length + D.social.censusRows.length + D.regions.list.length}+</span></div>
          <div><span class="stamp-label">Chapters</span><span class="stamp-value">5</span></div>
          <div><span class="stamp-label">Licence</span><span class="stamp-value">MIT</span></div>
        </div>
      </section>
    `;

    root.querySelectorAll("[data-download]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const kind = btn.getAttribute("data-download");
        const file = btn.getAttribute("data-file");
        downloadCsv(kind, file);
        const status = root.querySelector("#download-status");
        status.textContent = "Downloaded " + file + ". Generated in your browser from the published series.";
      });
    });
  }

  window.TIRO_PAGES = window.TIRO_PAGES || {};
  window.TIRO_PAGES.sources = { render };
})();
