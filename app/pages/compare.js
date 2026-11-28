/* Tiro — chapter 06, Compare. Two countries, six measures, one reading.
   All marks are hand-built SVG from the World Bank series in data.js. */

(function () {
  const D = window.TIRO_DATA;
  const U = window.TiroUI;
  const C = window.TiroChart;
  const KEYS = ["NZ", "AUS", "CAN", "IRL", "GBR"];
  const M = D.compare.metrics;
  const COUNTRIES = D.compare.countries;

  function value(metric, key, which) {
    return metric.values[key][which];
  }

  function fmt(metric, v) {
    if (v == null) return "—";
    switch (metric.key) {
      case "pop": return C.fmt.int(v);
      case "gdpPc": return "US$" + C.fmt.int(v);
      case "life": return Number(v).toFixed(1);
      case "infant": return Number(v).toFixed(1);
      case "urban": return Number(v).toFixed(1) + "%";
      case "growth": return (v > 0 ? "+" : "") + Number(v).toFixed(2) + "%";
      default: return String(v);
    }
  }

  function short(metric, v) {
    if (v == null) return "—";
    switch (metric.key) {
      case "pop": return (v / 1e6).toFixed(2) + "m";
      case "gdpPc": return "US$" + (v / 1000).toFixed(1) + "k";
      case "life": return Number(v).toFixed(1);
      case "infant": return Number(v).toFixed(1);
      case "urban": return Number(v).toFixed(1) + "%";
      case "growth": return (v > 0 ? "+" : "") + Number(v).toFixed(2) + "%";
      default: return String(v);
    }
  }

  function signedPct(a, b) {
    if (b === 0) return "—";
    const v = ((a - b) / Math.abs(b)) * 100;
    return (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v).toFixed(1) + "%";
  }

  function countryName(key) {
    return key === "GBR" ? "the United Kingdom" : COUNTRIES[key].name;
  }

  function list(words) {
    if (!words.length) return "";
    if (words.length === 1) return words[0];
    if (words.length === 2) return words[0] + " and " + words[1];
    return words.slice(0, -1).join(", ") + " and " + words[words.length - 1];
  }

  function svgNode(name, attrs, parent) {
    const n = document.createElementNS("http://www.w3.org/2000/svg", name);
    if (attrs) Object.keys(attrs).forEach((k) => { if (attrs[k] != null) n.setAttribute(k, attrs[k]); });
    if (parent) parent.appendChild(n);
    return n;
  }

  function svgText(parent, x, y, content, cls, attrs) {
    const t = svgNode("text", Object.assign({ x, y, class: cls || "" }, attrs || {}), parent);
    t.textContent = content;
    return t;
  }

  function domain(metric) {
    const vals = [];
    KEYS.forEach((k) => { vals.push(value(metric, k, 0), value(metric, k, 1)); });
    let lo = Math.min(...vals), hi = Math.max(...vals);
    const pad = (hi - lo) * 0.07 || Math.abs(hi) * 0.04 || 1;
    return [lo - pad, hi + pad];
  }

  function drawSlope(el, state) {
    el.innerHTML = "";
    if (el.clientWidth < 680) { drawCards(el, state); return; }
    const W = Math.max(620, Math.round(el.clientWidth));
    const left = W < 900 ? 162 : 196;
    const right = W < 900 ? 92 : 118;
    const top = 24, rowH = 52;
    const H = top + rowH * M.length + 14;
    const plotR = W - right;
    const svg = svgNode("svg", { viewBox: `0 0 ${W} ${H}`, width: "100%", height: H, role: "img",
      "aria-label": "Connected dot chart comparing " + COUNTRIES[state.a].name + " and " + COUNTRIES[state.b].name + " on six measures. The table below gives every value." }, el);

    M.forEach((metric, i) => {
      const y = top + rowH * i + rowH / 2 - 7;
      const [lo, hi] = domain(metric);
      const xOf = (v) => left + ((v - lo) / (hi - lo || 1)) * (plotR - left);

      svgNode("line", { x1: 0, x2: plotR, y1: y, y2: y, class: "cmp-axis" }, svg);
      svgText(svg, 0, y - 5, metric.label, "cmp-name");
      svgText(svg, 0, y + 12, metric.unit + " · " + metric.then + "–" + metric.now, "cmp-unit");

      KEYS.forEach((k) => {
        if (k === state.a || k === state.b) return;
        const x = xOf(value(metric, k, 1));
        svgNode("line", { x1: x, x2: x, y1: y - 5, y2: y + 5, class: "cmp-tick" }, svg);
      });

      const xa = xOf(value(metric, state.a, 1));
      const xb = xOf(value(metric, state.b, 1));
      const overlap = Math.abs(xa - xb) < 24;
      const ya = overlap ? y - 5 : y, yb = overlap ? y + 5 : y;
      svgNode("line", { x1: xa, x2: xb, y1: ya, y2: yb, class: "cmp-connect" }, svg);

      const close = Math.abs(xa - xb) < 118;
      const label = (x, text, cls, dy, anchor) => {
        const lx = Math.max(left + 34, Math.min(plotR - 34, x));
        svgText(svg, lx, y + dy, text, cls, { "text-anchor": anchor || "middle" });
      };
      label(xa, COUNTRIES[state.a].label + " " + short(metric, value(metric, state.a, 1)), "cmp-value is-a", -17);
      label(xb, COUNTRIES[state.b].label + " " + short(metric, value(metric, state.b, 1)), "cmp-value is-b", close ? 30 : -17);

      [[xa, ya, "a"], [xb, yb, "b"]].forEach(([x, yy, which]) => {
        const g = svgNode("g", { class: "cmp-dot is-" + which }, svg);
        svgNode("circle", { cx: x, cy: yy, r: 9, class: "cmp-dot-ring" }, g);
        svgText(g, x, yy + 3.2, which.toUpperCase(), "cmp-dot-letter", { "text-anchor": "middle" });
      });

      svgText(svg, plotR + 14, y + 4, signedPct(value(metric, state.a, 1), value(metric, state.b, 1)), "cmp-delta");
    });


  }

  function drawCards(el, state) {
    const listEl = document.createElement("div");
    listEl.className = "cmp-cards";
    listEl.innerHTML = M.map((metric) => {
      const A = value(metric, state.a, 1), B = value(metric, state.b, 1);
      return `<article class="cmp-card">
        <header><h3>${metric.label}</h3><span>${metric.unit} &middot; ${metric.now}</span></header>
        <div class="cmp-card-pair">
          <div class="is-a"><span>${COUNTRIES[state.a].label} &middot; A</span><b>${fmt(metric, A)}</b></div>
          <div class="is-b"><span>${COUNTRIES[state.b].label} &middot; B</span><b>${fmt(metric, B)}</b></div>
        </div>
        <div class="cmp-card-track" data-key="${metric.key}"></div>
        <footer><b>${signedPct(A, B)}</b><span>against ${COUNTRIES[state.b].name}</span></footer>
      </article>`;
    }).join("");
    el.appendChild(listEl);
    listEl.querySelectorAll(".cmp-card-track").forEach((track) => {
      const metric = M.find((m) => m.key === track.getAttribute("data-key"));
      const W = 320, H = 38, left = 10, right = W - 10;
      const [lo, hi] = domain(metric);
      const xOf = (v) => left + ((v - lo) / (hi - lo || 1)) * (right - left);
      const svg = svgNode("svg", { viewBox: `0 0 ${W} ${H}`, width: "100%", height: H, "aria-hidden": "true" }, track);
      svgNode("line", { x1: left, x2: right, y1: 20, y2: 20, class: "cmp-axis" }, svg);
      KEYS.forEach((k) => {
        if (k === state.a || k === state.b) return;
        const x = xOf(value(metric, k, 1));
        svgNode("line", { x1: x, x2: x, y1: 16, y2: 24, class: "cmp-tick" }, svg);
      });
      const xa = xOf(value(metric, state.a, 1)), xb = xOf(value(metric, state.b, 1));
      svgNode("line", { x1: xa, x2: xb, y1: 20, y2: 20, class: "cmp-connect" }, svg);
      [["a", xa], ["b", xb]].forEach(([which, x]) => {
        const g = svgNode("g", { class: "cmp-dot is-" + which }, svg);
        svgNode("circle", { cx: x, cy: 20, r: 8, class: "cmp-dot-ring" }, g);
        svgText(g, x, 23, which.toUpperCase(), "cmp-dot-letter", { "text-anchor": "middle" });
      });
    });
  }

  function drawMultiples(el, state) {
    el.innerHTML = M.map((metric) => {
      const [lo, hi] = domain(metric);
      const W = 372, H = 164, left = 42, right = W - 66, top = 6, rowH = 29;
      const xOf = (v) => left + ((v - lo) / (hi - lo || 1)) * (right - left);
      const rows = KEYS.slice().sort((a, b) => value(metric, b, 1) - value(metric, a, 1));
      const svg = svgNode("svg", { viewBox: `0 0 ${W} ${H}`, width: "100%", height: H, role: "img",
        "aria-label": metric.label + " in five countries, " + metric.then + " and " + metric.now + ". " + COUNTRIES[state.a].name + " " + fmt(metric, value(metric, state.a, 1)) + ", " + COUNTRIES[state.b].name + " " + fmt(metric, value(metric, state.b, 1)) + "." });
      rows.forEach((k, i) => {
        const y = top + rowH * i + rowH / 2;
        const active = k === state.a || k === state.b;
        const color = COUNTRIES[k].color;
        const xt = xOf(value(metric, k, 0)), xn = xOf(value(metric, k, 1));
        svgNode("line", { x1: left - 4, x2: right + 4, y1: y, y2: y, class: "cmp-multi-track" }, svg);
        svgNode("line", { x1: xt, x2: xn, y1: y, y2: y, class: "cmp-multi-connect" + (active ? " is-active" : ""), stroke: active ? color : null }, svg);
        svgNode("circle", { cx: xt, cy: y, r: 3.4, class: "cmp-multi-then", stroke: active ? color : "var(--ink-2)" }, svg);
        svgNode("circle", { cx: xn, cy: y, r: 4.6, class: "cmp-multi-now", fill: active ? color : "var(--ink-2)" }, svg);
        svgText(svg, 0, y + 3.2, COUNTRIES[k].label, "cmp-multi-country" + (active ? " is-active" : ""), {});
        svgText(svg, W - 2, y + 3.2, short(metric, value(metric, k, 1)), "cmp-multi-value" + (active ? " is-active" : ""), { "text-anchor": "end" });
      });
      return `<article class="cmp-multi${state.a === "NZ" || state.b === "NZ" ? "" : ""}">
        <header><h3>${metric.label}</h3><span>${metric.unit}</span></header>
        ${svg.outerHTML}
        <p class="cmp-multi-years"><span>${metric.then}</span><span>${metric.now}</span></p>
      </article>`;
    }).join("");
  }

  function drawTable(el, state) {
    el.innerHTML = `<div class="data-table-wrap">
      <table class="data-table compare-table">
        <thead><tr>
          <th scope="col">Measure</th>
          <th scope="col" class="num">${COUNTRIES[state.a].name} (A)</th>
          <th scope="col" class="num">${COUNTRIES[state.b].name} (B)</th>
          <th scope="col" class="num">A against B</th>
          <th scope="col" class="num">Five-country range</th>
        </tr></thead>
        <tbody>${M.map((metric) => {
          const vals = KEYS.map((k) => value(metric, k, 1));
          const pair = (k) => `<span class="ct-then">${fmt(metric, value(metric, k, 0))}</span><span class="ct-arrow">–</span><b>${fmt(metric, value(metric, k, 1))}</b>`;
          return `<tr>
            <td class="region-name"><span class="ct-name">${metric.label}</span><span class="ct-years">${metric.then}–${metric.now}</span></td>
            <td class="num">${pair(state.a)}</td>
            <td class="num">${pair(state.b)}</td>
            <td class="num" style="color:var(--ink)">${signedPct(value(metric, state.a, 1), value(metric, state.b, 1))}</td>
            <td class="num ct-range">${short(metric, Math.min(...vals))} – ${short(metric, Math.max(...vals))}</td>
          </tr>`;
        }).join("")}</tbody>
      </table>
    </div>`;
  }

  function phrase(label) {
    return label === "GDP per person" || label === "GDP growth" ? label : label.toLowerCase();
  }

  function statement(state) {
    const lower = [], higher = [];
    M.forEach((metric) => {
      const a = value(metric, state.a, 1), b = value(metric, state.b, 1);
      if (a < b) lower.push(phrase(metric.label));
      else if (a > b) higher.push(phrase(metric.label));
    });
    const A = countryName(state.a), B = countryName(state.b);
    if (!lower.length && !higher.length) return A + " and " + B + " are level on all six measures.";
    let out = A + " is ";
    if (lower.length) out += "lower than " + B + " on " + list(lower);
    if (lower.length && higher.length) out += ", and ";
    if (higher.length) out += (lower.length ? "higher" : "higher than " + B) + " on " + list(higher);
    return out + ".";
  }

  function render(root, ctx) {
    const params = (ctx && ctx.params) || new URLSearchParams();
    let a = (params.get("a") || "NZ").toUpperCase();
    let b = (params.get("b") || "AUS").toUpperCase();
    if (!COUNTRIES[a]) a = "NZ";
    if (!COUNTRIES[b]) b = "AUS";
    if (a === b) b = a === "AUS" ? "CAN" : "AUS";
    const state = { a, b };

    root.innerHTML = `
      <header class="page-head container compare-head">
        <p class="section-mark"><span>06</span>Compare</p>
        <div class="compare-head-grid">
          <h1>How New Zealand<br>measures up.</h1>
          <div>
            <p class="lede">Put New Zealand beside Australia, Canada, Ireland or the UK on six measures, then follow each back to 1990. The selectors change every chart and the address bar, so the comparison can be shared.</p>
            <div class="head-meta"><span>Five countries</span><span>1990 and 2024</span><span>World Bank WDI</span></div>
          </div>
        </div>
      </header>

      <section class="container compare-bar" aria-label="Comparison controls">
        <div class="compare-pickers">
          <div class="cmp-pick">
            <label for="cmp-a">Country A</label>
            <select id="cmp-a" aria-label="Choose country A">${KEYS.map((k) => `<option value="${k}"${k === state.a ? " selected" : ""}>${COUNTRIES[k].name}</option>`).join("")}</select>
          </div>
          <span class="cmp-vs" aria-hidden="true">against</span>
          <div class="cmp-pick">
            <label for="cmp-b">Country B</label>
            <select id="cmp-b" aria-label="Choose country B">${KEYS.map((k) => `<option value="${k}"${k === state.b ? " selected" : ""}>${COUNTRIES[k].name}</option>`).join("")}</select>
          </div>
          <div class="cmp-share">
            <button class="cmp-share-btn" id="cmp-share" type="button">Copy link to this comparison</button>
            <p class="cmp-status" id="cmp-status" role="status" aria-live="polite"></p>
          </div>
        </div>
        <p class="compare-statement" id="cmp-statement" aria-live="polite"></p>
        <div class="cmp-legend">
          <span><i class="cmp-key-dot is-a"></i><b id="cmp-key-a">${COUNTRIES[state.a].name}</b> &middot; A</span>
          <span><i class="cmp-key-dot is-b"></i><b id="cmp-key-b">${COUNTRIES[state.b].name}</b> &middot; B</span>
          <span class="cmp-legend-note">Ticks: the other three countries. Each row has its own scale.</span>
        </div>
      </section>

      <section class="container section compare-main" aria-labelledby="cmp-title">
        <figure class="plate">
          <header class="plate-head">
            <div class="plate-title">
              <h2 id="cmp-title">Six measures, head to head</h2>
              <p id="cmp-deck"></p>
            </div>
            <div class="plate-tools"><span class="cmp-plate-note">A filled, B hollow. Right column: A against B.</span></div>
          </header>
          <div class="chart cmp-slope" id="cmp-slope"></div>
          <figcaption class="plate-foot">
            <span>Source: World Bank World Development Indicators, 2026 release. Latest year 2024; growth is the 1990–99 and 2015–24 average.</span>
            <span class="foot-right">Current US$ &middot; annual data</span>
          </figcaption>
        </figure>
      </section>

      <section class="container section" aria-labelledby="cmp-multi-title">
        <div class="section-head">
          <h2 id="cmp-multi-title">Six measures, five countries</h2>
          <p>The same figures with all five countries in view. Hollow marks the earlier year, solid the latest; A and B stay in their own colours.</p>
        </div>
        <div class="cmp-multiples" id="cmp-multiples"></div>
        <p class="cmp-multi-foot">Read each panel on its own scale. Population is in people; GDP per person in current US dollars; life expectancy in years; infant mortality per 1,000 live births; urban population as a share of the total; growth as an annual average.</p>
      </section>

      <section class="container section" aria-labelledby="cmp-table-title">
        <div class="section-head">
          <h2 id="cmp-table-title">The figures behind the chart</h2>
          <p>Exact values for A and B, the arithmetic difference, and the range across all five countries.</p>
        </div>
        <div id="cmp-table" style="margin-top:20px"></div>
        <p class="table-caption">Difference is (A − B) ÷ B on the latest year. It is arithmetic, not a judgment: a lower infant mortality rate is the better outcome, while a larger population is not better or worse. GDP per person is not adjusted for purchasing power.</p>
      </section>

      <section class="container section">
        <div class="two-col">
          <div class="prose">
            <h2>What a comparison can say</h2>
            <p>All five countries publish through the same World Bank series, so the definitions line up. That makes the direction of a gap reliable even when the level is not: New Zealand's output per person has sat below Australia's for most of the period, and its life expectancy converged with Australia's before slipping back after 2020.</p>
            <p>Ireland is the exception that proves the rule. Its GDP per person is lifted by multinational firms booking production there, so it is shown for scale rather than as a welfare benchmark. The same caution applies to the United Kingdom, whose 2024 figure is affected by the exchange rate used to convert sterling into dollars.</p>
          </div>
          <div class="prose">
            <h2>What it cannot say</h2>
            <p>These are national averages. They say nothing about the distribution of income, the cost of living, hours worked, or the quality of a health system. A country can have a high GDP per person and a long life expectancy while large groups within it are worse off than the average.</p>
            <p>The two-decade view is deliberately short. It starts in 1990, the first year all five series cover without a break, and ends with the latest comparable year. Where a source has revised a figure, the published value is used. <a href="#/sources">The source register and definitions</a> set out the rest.</p>
          </div>
        </div>
      </section>
    `;

    const slopeEl = root.querySelector("#cmp-slope");
    const multiEl = root.querySelector("#cmp-multiples");
    const tableEl = root.querySelector("#cmp-table");
    const statusEl = root.querySelector("#cmp-status");
    const selectA = root.querySelector("#cmp-a");
    const selectB = root.querySelector("#cmp-b");

    function paint() {
      root.querySelector("#cmp-key-a").textContent = COUNTRIES[state.a].name;
      root.querySelector("#cmp-key-b").textContent = COUNTRIES[state.b].name;
      root.querySelector("#cmp-statement").textContent = statement(state);
      root.querySelector("#cmp-deck").textContent = countryName(state.a) + " and " + countryName(state.b) + " on the latest year. The line joins A and B; the ticks place the other three countries on the same row.";
      drawSlope(slopeEl, state);
      drawMultiples(multiEl, state);
      drawTable(tableEl, state);
      selectA.value = state.a;
      selectB.value = state.b;
    }

    function shareUrl() {
      const next = "#/compare?a=" + state.a + "&b=" + state.b;
      if (location.hash !== next) history.replaceState(null, "", next);
    }

    function apply() {
      paint();
      shareUrl();
    }

    selectA.addEventListener("change", () => {
      const next = selectA.value;
      if (next === state.b) state.b = state.a;
      state.a = next;
      statusEl.textContent = "";
      apply();
    });
    selectB.addEventListener("change", () => {
      const next = selectB.value;
      if (next === state.a) state.a = state.b;
      state.b = next;
      statusEl.textContent = "";
      apply();
    });

    root.querySelector("#cmp-share").addEventListener("click", async () => {
      const url = location.href;
      let ok = false;
      try {
        await navigator.clipboard.writeText(url);
        ok = true;
      } catch (e) {
        const ta = document.createElement("textarea");
        ta.value = url;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.left = "-9999px";
        document.body.appendChild(ta);
        ta.select();
        try { ok = document.execCommand("copy"); } catch (err) { ok = false; }
        ta.remove();
      }
      statusEl.textContent = ok ? "Link copied. It carries both countries." : "Copy the address bar to share this comparison.";
    });

    paint();
    shareUrl();
    return "Compare — Tiro";
  }

  window.TIRO_PAGES = window.TIRO_PAGES || {};
  window.TIRO_PAGES.compare = { render };
})();
