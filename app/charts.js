/* Tiro — hand-built SVG charts. No library, no canvas, no network.
   Every chart is drawn from the arrays in data.js at the container's real width,
   so labels stay legible at 390px as well as 1280px. */

window.TiroChart = (function () {
  const NS = "http://www.w3.org/2000/svg";
  const observers = [];
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const nf = new Intl.NumberFormat("en-NZ");
  const fmt = {
    int: (v) => (v == null ? "—" : nf.format(Math.round(v))),
    dec: (v, d = 1) => (v == null ? "—" : Number(v).toFixed(d)),
    pct: (v, d = 1) => (v == null ? "—" : Number(v).toFixed(d) + "%"),
    signed: (v, d = 1) => (v == null ? "—" : (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v).toFixed(d)),
    money: (v) => (v == null ? "—" : "US$" + nf.format(Math.round(v))),
    nzd: (v) => (v == null ? "—" : "NZ$" + nf.format(Math.round(v))),
    bn: (v) => (v == null ? "—" : "US$" + Number(v).toFixed(1) + "b"),
  };

  function el(name, attrs, parent) {
    const node = document.createElementNS(NS, name);
    if (attrs) for (const k of Object.keys(attrs)) {
      if (attrs[k] == null) continue;
      node.setAttribute(k, attrs[k]);
    }
    if (parent) parent.appendChild(node);
    return node;
  }

  function text(parent, x, y, content, cls, attrs) {
    const t = el("text", Object.assign({ x, y, class: cls || "" }, attrs || {}), parent);
    t.textContent = content;
    return t;
  }

  function clearAll() {
    while (observers.length) observers.pop().disconnect();
    revealers.forEach((io) => io.disconnect());
    revealers.clear();
  }

  function plain(html) {
    return String(html).replace(/<[^>]*>/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\s+/g, " ").trim();
  }

  /* Draw-in waits until the plate is actually on screen. The marks carry their
     animation paused; the class below releases it once, and only once. */
  const revealers = new Map();
  function reveal(container, svg) {
    if (!svg || reduced) { if (svg) svg.classList.add("is-drawn"); return; }
    if (!("IntersectionObserver" in window)) { svg.classList.add("is-drawn"); return; }
    const old = revealers.get(container);
    if (old) old.disconnect();
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        svg.classList.add("is-drawn");
        io.disconnect();
        revealers.delete(container);
      }
    }, { threshold: .12, rootMargin: "0px 0px -30px 0px" });
    io.observe(container);
    revealers.set(container, io);
  }

  function frame(container, height, draw) {
    container.innerHTML = "";
    const tip = document.createElement("div");
    tip.className = "chart-tip";
    tip.setAttribute("aria-hidden", "true");
    container.appendChild(tip);
    const live = document.createElement("p");
    live.className = "chart-live sr-only";
    live.setAttribute("aria-live", "polite");
    container.appendChild(live);
    let lastWidth = 0;
    let pending = 0;
    const render = () => {
      const width = Math.max(272, Math.round(container.getBoundingClientRect().width));
      if (!width) return;
      lastWidth = width;
      container.querySelectorAll("svg").forEach((n) => n.remove());
      const svg = draw(width, height, tip, live);
      reveal(container, svg);
    };
    render();
    const ro = new ResizeObserver((entries) => {
      const w = Math.round(entries[0].contentRect.width);
      if (Math.abs(w - lastWidth) < 3) return;
      cancelAnimationFrame(pending);
      pending = requestAnimationFrame(render);
    });
    ro.observe(container);
    observers.push(ro);
  }

  function showTip(tip, html, x, y, container) {
    tip.innerHTML = html;
    tip.classList.add("is-on");
    const w = container.clientWidth;
    if (window.matchMedia("(max-width: 620px)").matches) {
      tip.style.left = "8px";
      tip.style.top = "4px";
      tip.style.width = Math.max(160, w - 16) + "px";
      return;
    }
    tip.style.width = "";
    const half = Math.min(105, Math.max(64, tip.offsetWidth / 2));
    const left = Math.max(half + 2, Math.min(w - half - 2, x));
    tip.style.left = left + "px";
    tip.style.top = Math.max(tip.offsetHeight + 4, y) + "px";
  }

  function hideTip(tip) {
    tip.classList.remove("is-on");
  }

  function esc(s) {
    return String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  }

  function ticks(min, max, count) {
    if (!isFinite(min) || !isFinite(max)) return [0];
    if (min === max) { min -= 1; max += 1; }
    const raw = (max - min) / Math.max(2, count);
    const mag = Math.pow(10, Math.floor(Math.log10(Math.abs(raw) || 1)));
    const norm = raw / mag;
    const step = (norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 2.5 ? 2.5 : norm <= 5 ? 5 : 10) * mag;
    const lo = Math.floor(min / step) * step;
    const hi = Math.ceil(max / step) * step;
    const out = [];
    for (let v = lo; v <= hi + step / 2; v += step) out.push(+v.toFixed(10));
    return out;
  }

  function domainOf(series, axis) {
    let min = Infinity, max = -Infinity;
    for (const s of series) {
      if ((s.axis || "left") !== axis) continue;
      for (const v of s.values) {
        if (v == null) continue;
        if (v < min) min = v;
        if (v > max) max = v;
      }
    }
    if (!isFinite(min)) return [0, 1];
    return [min, max];
  }

  function pathFrom(points) {
    let d = "", open = false;
    points.forEach((p) => {
      if (p == null) { open = false; return; }
      d += (open ? "L" : "M") + p[0].toFixed(2) + " " + p[1].toFixed(2) + " ";
      open = true;
    });
    return d;
  }

  function aria(svg, label, interactive) {
    svg.setAttribute("role", interactive ? "group" : "img");
    svg.setAttribute("aria-label", interactive ? label + ". Use the arrow keys to read values." : label);
  }

  function line(container, opts) {
    const o = Object.assign({
      height: 330, x: [], series: [], yFormat: fmt.int, y2Format: fmt.int,
      yTicks: 5, xTicks: 6, xFormat: (v) => v, annotations: [], area: false,
      lastPoint: true, min: null, max: null, ariaLabel: "Line chart", tipFor: null,
      legend: false, endLabels: false,
    }, opts);
    frame(container, o.height, (w, h, tip, live) => {
      const hasRight = o.series.some((s) => s.axis === "right");
      const narrow = w < 560;
      const showEnd = o.endLabels && w >= 700;
      const m = { t: 18, r: showEnd ? 82 : hasRight ? (narrow ? 40 : 52) : (narrow ? 10 : 18), b: narrow ? 28 : 34, l: narrow ? 42 : 52 };
      const pw = w - m.l - m.r;
      const ph = h - m.t - m.b;
      const svg = el("svg", { viewBox: `0 0 ${w} ${h}`, width: "100%", height: h }, container);
      aria(svg, o.ariaLabel, true);
      const leftSeries = o.series.filter((s) => (s.axis || "left") === "left");
      const rightSeries = o.series.filter((s) => s.axis === "right");
      let [lmin, lmax] = domainOf(o.series, "left");
      if (o.min != null) lmin = o.min;
      if (o.max != null) lmax = o.max;
      if (o.zero) { lmin = Math.min(0, lmin); lmax = Math.max(0, lmax); }
      if (lmin > 0 && o.zero === false) lmin = 0;
      const pad = (lmax - lmin) * 0.08 || 1;
      const lTicks = ticks(o.zero ? Math.min(0, lmin) : lmin, lmax + (o.zero ? 0 : pad), o.yTicks);
      const ly0 = Math.min(...lTicks), ly1 = Math.max(...lTicks);
      const yOf = (v, ax) => {
        const d = ax === "right" ? rTicks : lTicks;
        const lo = Math.min(...d), hi = Math.max(...d);
        return m.t + ph - ((v - lo) / (hi - lo || 1)) * ph;
      };
      let rTicks = null;
      if (hasRight) {
        let [rmin, rmax] = domainOf(o.series, "right");
        rTicks = ticks(Math.min(0, rmin), rmax + (rmax - rmin) * 0.08 || 1, o.yTicks);
      }
      const xOf = (i) => m.l + (o.x.length <= 1 ? pw / 2 : (i / (o.x.length - 1)) * pw);

      // grid + left axis
      lTicks.forEach((v) => {
        const y = yOf(v, "left");
        el("line", { x1: m.l, x2: m.l + pw, y1: y, y2: y, class: "grid-line" + (v === 0 ? " is-zero" : "") }, svg);
        text(svg, m.l - 7, y + 3, o.yFormat(v), "axis-label", { "text-anchor": "end" });
      });
      if (hasRight) {
        rTicks.forEach((v) => text(svg, m.l + pw + 7, yOf(v, "right") + 3, o.y2Format(v), "axis-label", { "text-anchor": "start" }));
      }
      // x labels: evenly spaced ticks that always include both ends
      const xCount = Math.max(2, narrow ? 3 : o.xTicks);
      for (let k = 0; k <= xCount; k++) {
        const i = Math.round((k / xCount) * (o.x.length - 1));
        const anchor = k === 0 ? "start" : k === xCount ? "end" : "middle";
        text(svg, xOf(i), h - 10, o.xFormat(o.x[i], i), "axis-label", { "text-anchor": anchor });
      }
      el("line", { x1: m.l, x2: m.l + pw, y1: m.t + ph, y2: m.t + ph, class: "axis-line" }, svg);

      // stipple pattern for the area
      const defs = el("defs", null, svg);
      const pattern = el("pattern", { id: "tiro-stipple", width: 6, height: 6, patternUnits: "userSpaceOnUse" }, defs);
      el("circle", { cx: 1.4, cy: 1.4, r: 1, fill: "currentColor", opacity: .34 }, pattern);

      // series
      o.series.forEach((s, si) => {
        const ax = s.axis || "left";
        const points = s.values.map((v, i) => (v == null ? null : [xOf(i), yOf(v, ax)]));
        if (s.area) {
          const axisTicks = ax === "right" ? rTicks : lTicks;
          const zeroInView = Math.min(...axisTicks) <= 0 && Math.max(...axisTicks) >= 0;
          const baseY = yOf(zeroInView ? 0 : Math.min(...axisTicks), ax);
          let d = "";
          let run = [];
          const flush = () => {
            if (run.length < 2) { run = []; return; }
            d += "M" + run[0][0].toFixed(2) + " " + baseY.toFixed(2);
            run.forEach((p) => { d += "L" + p[0].toFixed(2) + " " + p[1].toFixed(2); });
            d += "L" + run[run.length - 1][0].toFixed(2) + " " + baseY.toFixed(2) + "Z";
            run = [];
          };
          points.forEach((p) => { if (p) run.push(p); else flush(); });
          flush();
          const area = el("path", { d, fill: s.color || "var(--sea)", opacity: s.areaOpacity == null ? .1 : s.areaOpacity, class: "series-area" }, svg);
          if (s.stipple) area.setAttribute("fill", "url(#tiro-stipple)");
        }
        const p = el("path", { d: pathFrom(points), stroke: s.color || "var(--sea)", class: "series-line" + (s.dashed ? " is-dashed" : "") }, svg);
        if (s.width) p.style.strokeWidth = s.width;
        if (!reduced) {
          const len = p.getTotalLength();
          p.style.strokeDasharray = len;
          p.style.strokeDashoffset = len;
          p.style.animation = `tiro-draw .85s cubic-bezier(.2,.7,.2,1) ${si * 0.08}s forwards`;
          p.style.animationPlayState = "paused";
        }
        if (o.lastPoint) {
          for (let i = points.length - 1; i >= 0; i--) {
            if (points[i]) {
              el("circle", { cx: points[i][0], cy: points[i][1], r: 4.2, class: "last-dot" }, svg);
              break;
            }
          }
        }
      });

      // direct labels at the line ends (wide screens only)
      if (showEnd) {
        o.series.forEach((s) => {
          for (let i = s.values.length - 1; i >= 0; i--) {
            if (s.values[i] == null) continue;
            const px = xOf(i);
            const py = yOf(s.values[i], s.axis || "left");
            text(svg, px + 8, py + 3, s.label || s.name, "end-label", { "text-anchor": "start" });
            break;
          }
        });
      }

      // annotations
      (o.annotations || []).forEach((a) => {
        const i = o.x.indexOf(a.x);
        if (i < 0) return;
        if (narrow && !a.strong) return;
        const x = xOf(i);
        const yTop = m.t + 6;
        el("line", { x1: x, x2: x, y1: yTop, y2: m.t + ph - 4, class: "annotation-line" }, svg);
        const anchor = a.align === "start" ? "start" : a.align === "end" ? "end" : "middle";
        const dx = anchor === "start" ? 4 : anchor === "end" ? -4 : 0;
        text(svg, x + dx, yTop - 3, a.text, "annotation-text" + (a.strong ? " is-strong" : ""), { "text-anchor": anchor });
      });

      // hover + keyboard layer
      const hover = el("g", { opacity: 0 }, svg);
      const hline = el("line", { class: "hover-line", y1: m.t, y2: m.t + ph }, hover);
      const dots = o.series.map((s) => el("circle", { r: 4, class: "hover-dot", fill: s.color || "var(--sea)" }, hover));
      const hit = el("rect", { x: m.l, y: m.t, width: pw, height: ph, class: "hit", tabindex: "0", role: "slider",
        "aria-label": "Read chart values", "aria-valuemin": "0", "aria-valuemax": String(o.x.length - 1) }, svg);
      let pinned = -1;
      let focused = -1;
      const activate = (i, atX, atY) => {
        i = Math.max(0, Math.min(o.x.length - 1, i));
        focused = i;
        const x = xOf(i);
        hline.setAttribute("x1", x); hline.setAttribute("x2", x);
        let topY = m.t + ph;
        o.series.forEach((s, k) => {
          const v = s.values[i];
          if (v == null) { dots[k].setAttribute("opacity", 0); return; }
          const yy = yOf(v, s.axis || "left");
          dots[k].setAttribute("opacity", 1);
          dots[k].setAttribute("cx", x); dots[k].setAttribute("cy", yy);
          topY = Math.min(topY, yy);
        });
        hover.setAttribute("opacity", 1);
        const html = o.tipFor ? o.tipFor(i) : `<span class="tip-year">${esc(o.xFormat(o.x[i], i))}</span>` +
          o.series.map((s) => `<span class="tip-row"><i style="background:${s.color}"></i><span>${esc(s.name)}</span><b>${esc((s.axis === "right" ? o.y2Format : o.yFormat)(s.values[i]))}</b></span>`).join("");
        showTip(tip, html, atX == null ? x : atX, Math.max(32, atY == null ? topY - 8 : atY), container);
        live.textContent = plain(html);
        hit.setAttribute("aria-valuenow", String(i));
        hit.setAttribute("aria-valuetext", plain(html));
      };
      const move = (ev) => {
        const rect = svg.getBoundingClientRect();
        const scale = w / rect.width;
        const px = (ev.clientX - rect.left) * scale;
        activate(Math.round(((px - m.l) / pw) * (o.x.length - 1)));
      };
      const hide = () => { if (document.activeElement === hit) return; hover.setAttribute("opacity", 0); hideTip(tip); };
      hit.addEventListener("pointermove", move);
      hit.addEventListener("pointerdown", (ev) => { pinned = 1; move(ev); });
      hit.addEventListener("pointerleave", () => { if (pinned > 0) return; hide(); });
      hit.addEventListener("focus", () => {
        if (focused < 0) focused = o.x.length - 1;
        activate(focused);
      });
      hit.addEventListener("blur", () => { hover.setAttribute("opacity", 0); hideTip(tip); });
      hit.addEventListener("keydown", (e) => {
        let j = null;
        if (e.key === "ArrowLeft" || e.key === "ArrowDown") j = focused - 1;
        else if (e.key === "ArrowRight" || e.key === "ArrowUp") j = focused + 1;
        else if (e.key === "Home") j = 0;
        else if (e.key === "End") j = o.x.length - 1;
        else if (e.key === "Escape") { hover.setAttribute("opacity", 0); hideTip(tip); return; }
        if (j == null) return;
        e.preventDefault();
        activate(j);
      });
      container.onpointerdown = (ev) => {
        if (!hit.contains(ev.target)) { pinned = -1; hover.setAttribute("opacity", 0); hideTip(tip); }
      };
      return svg;
    });
  }

  function bars(container, opts) {
    const o = Object.assign({
      height: 300, labels: [], series: [], horizontal: false, yFormat: fmt.int,
      valueFormat: fmt.int, ariaLabel: "Bar chart", max: null, labelWidth: 54,
      zero: true, barLabels: false, tipFor: null, target: null, legend: false,
    }, opts);
    frame(container, o.height, (w, h, tip, live) => {
      const narrow = w < 560;
      const m = o.horizontal
        ? { t: 8, r: narrow ? 40 : 54, b: 24, l: narrow ? 96 : 118 }
        : { t: 16, r: narrow ? 8 : 18, b: narrow ? 46 : 42, l: narrow ? 40 : 50 };
      const pw = w - m.l - m.r;
      const ph = h - m.t - m.b;
      const svg = el("svg", { viewBox: `0 0 ${w} ${h}`, width: "100%", height: h }, container);
      aria(svg, o.ariaLabel, true);
      let max = o.max;
      if (max == null) {
        max = 0;
        o.series.forEach((s) => s.values.forEach((v) => { if (v != null && v > max) max = v; }));
      }
      const t = ticks(0, max, 4);
      const top = Math.max(...t);

      if (o.horizontal) {
        const n = o.labels.length;
        const band = ph / n;
        const barH = Math.min(22, band * .58);
        t.forEach((v, ti) => {
          const x = m.l + (v / top) * pw;
          el("line", { x1: x, x2: x, y1: m.t, y2: m.t + ph, class: "grid-line" }, svg);
          const anchor = ti === 0 ? "start" : ti === t.length - 1 ? "end" : "middle";
          text(svg, x, h - 8, o.yFormat(v), "axis-label", { "text-anchor": anchor });
        });
        o.labels.forEach((lab, i) => {
          const cy = m.t + band * i + band / 2;
          text(svg, m.l - 8, cy + 3, lab, "hlabel", { "text-anchor": "end" });
          o.series.forEach((s, si) => {
            const v = s.values[i];
            if (v == null) return;
            const len = Math.max(1, (v / top) * pw);
            const bh = o.series.length > 1 ? barH / o.series.length : barH;
            const y = cy - barH / 2 + si * bh;
            const rect = el("rect", { x: m.l, y, width: len, height: bh - 1, fill: s.color, class: "hbar" }, svg);
            if (!reduced) {
              rect.style.transformOrigin = "left center";
              rect.style.transform = "scaleX(0)";
              rect.style.animation = `tiro-grow-x .55s cubic-bezier(.2,.7,.2,1) ${Math.min(i * .02, .25)}s forwards`;
              rect.style.animationPlayState = "paused";
            }
            if (o.barLabels) text(svg, m.l + len + 5, y + bh / 2 + 3, o.valueFormat(v), "hvalue");
            const html = o.tipFor ? o.tipFor(i) : `<span class="tip-year">${esc(lab)}</span><span class="tip-row"><i style="background:${s.color}"></i><span>${esc(s.name)}</span><b>${esc(o.valueFormat(v))}</b></span>`;
            rect.setAttribute("tabindex", "0");
            rect.setAttribute("role", "img");
            rect.setAttribute("aria-label", plain(html));
            const showBar = (ev) => {
              const r = svg.getBoundingClientRect();
              const left = ev && ev.clientX ? ev.clientX - r.left : m.l + len;
              showTip(tip, html, left, Math.max(24, y), container);
              live.textContent = plain(html);
            };
            rect.addEventListener("pointermove", showBar);
            rect.addEventListener("focus", () => showBar(null));
            rect.addEventListener("blur", () => hideTip(tip));
            rect.addEventListener("pointerleave", () => { if (document.activeElement !== rect) hideTip(tip); });
          });
        });
      } else {
        const n = o.labels.length;
        const band = pw / n;
        t.forEach((v) => {
          const y = m.t + ph - (v / top) * ph;
          el("line", { x1: m.l, x2: m.l + pw, y1: y, y2: y, class: "grid-line" + (v === 0 ? " is-zero" : "") }, svg);
          text(svg, m.l - 7, y + 3, o.yFormat(v), "axis-label", { "text-anchor": "end" });
        });
        o.labels.forEach((lab, i) => {
          const bw = Math.min(o.series.length > 1 ? 22 : 40, (band * .62) / o.series.length);
          const groupW = bw * o.series.length;
          const x0 = m.l + band * i + (band - groupW) / 2;
          text(svg, m.l + band * i + band / 2, h - 10, lab, "axis-label", { "text-anchor": "middle" });
          o.series.forEach((s, si) => {
            const v = s.values[i];
            if (v == null) return;
            const bh = (v / top) * ph;
            const x = x0 + si * bw;
            const y = m.t + ph - bh;
            const rect = el("rect", { x, y, width: Math.max(1, bw - 2), height: bh, fill: s.color, class: "bar" }, svg);
            if (o.target && o.target[i] != null) {
              const ty = m.t + ph - (o.target[i] / top) * ph;
              el("line", { x1: x - 2, x2: x + bw + 1, y1: ty, y2: ty, stroke: "var(--ink)", "stroke-width": 1.5 }, svg);
            }
            if (!reduced) {
              rect.style.transformOrigin = "bottom center";
              rect.style.transform = "scaleY(0)";
              rect.style.animation = `tiro-grow-y .55s cubic-bezier(.2,.7,.2,1) ${Math.min(i * .04, .3)}s forwards`;
              rect.style.animationPlayState = "paused";
            }
            if (o.barLabels && o.series.length === 1) text(svg, x + bw / 2 - 1, y - 5, o.valueFormat(v), "bar-value", { "text-anchor": "middle" });
            const html = o.tipFor ? o.tipFor(i) : `<span class="tip-year">${esc(lab)}</span><span class="tip-row"><i style="background:${s.color}"></i><span>${esc(s.name)}</span><b>${esc(o.valueFormat(v))}</b></span>`;
            rect.setAttribute("tabindex", "0");
            rect.setAttribute("role", "img");
            rect.setAttribute("aria-label", plain(html));
            const showBar = (ev) => {
              const r = svg.getBoundingClientRect();
              const left = ev && ev.clientX ? ev.clientX - r.left : x + bw / 2;
              showTip(tip, html, left, Math.max(24, y - 6), container);
              live.textContent = plain(html);
            };
            rect.addEventListener("pointermove", showBar);
            rect.addEventListener("focus", () => showBar(null));
            rect.addEventListener("blur", () => hideTip(tip));
            rect.addEventListener("pointerleave", () => { if (document.activeElement !== rect) hideTip(tip); });
          });
        });
      }
      el("line", { x1: m.l, x2: m.l + pw, y1: m.t + ph, y2: m.t + ph, class: "axis-line" }, svg);
      return svg;
    });
  }

  function stacked(container, opts) {
    const o = Object.assign({
      height: 340, x: [], series: [], yFormat: (v) => v + "%", max: 100,
      ariaLabel: "Stacked area chart", tipFor: null, yTicks: 5,
    }, opts);
    frame(container, o.height, (w, h, tip, live) => {
      const narrow = w < 560;
      const m = { t: 18, r: narrow ? 10 : 18, b: 30, l: narrow ? 38 : 46 };
      const pw = w - m.l - m.r;
      const ph = h - m.t - m.b;
      const svg = el("svg", { viewBox: `0 0 ${w} ${h}`, width: "100%", height: h }, container);
      aria(svg, o.ariaLabel, true);
      const max = o.max || Math.max(...o.x.map((_, i) => o.series.reduce((a, s) => a + (s.values[i] || 0), 0)));
      const t = ticks(0, max, o.yTicks);
      const top = Math.max(...t);
      const xOf = (i) => m.l + (o.x.length <= 1 ? pw / 2 : (i / (o.x.length - 1)) * pw);
      const yOf = (v) => m.t + ph - (v / top) * ph;
      t.forEach((v) => {
        el("line", { x1: m.l, x2: m.l + pw, y1: yOf(v), y2: yOf(v), class: "grid-line" }, svg);
        text(svg, m.l - 7, yOf(v) + 3, o.yFormat(v), "axis-label", { "text-anchor": "end" });
      });
      const xCount = Math.max(2, narrow ? 3 : 6);
      for (let k = 0; k <= xCount; k++) {
        const i = Math.round((k / xCount) * (o.x.length - 1));
        text(svg, xOf(i), h - 10, o.x[i], "axis-label", { "text-anchor": k === 0 ? "start" : k === xCount ? "end" : "middle" });
      }
      let base = o.x.map(() => 0);
      o.series.forEach((s, si) => {
        const upper = o.x.map((_, i) => base[i] + (s.values[i] || 0));
        let d = "M" + xOf(0) + " " + yOf(base[0]);
        for (let i = 0; i < o.x.length; i++) d += "L" + xOf(i).toFixed(2) + " " + yOf(upper[i]).toFixed(2);
        for (let i = o.x.length - 1; i >= 0; i--) d += "L" + xOf(i).toFixed(2) + " " + yOf(base[i]).toFixed(2);
        d += "Z";
        const p = el("path", { d, fill: s.color, opacity: .88, stroke: "var(--paper)", "stroke-width": 1, class: "stacked-area" }, svg);
        if (!reduced) {
          p.style.opacity = 0;
          p.style.animation = `tiro-fade .45s linear ${si * .06}s forwards`;
          p.style.animationPlayState = "paused";
        }
        base = upper;
      });
      el("line", { x1: m.l, x2: m.l + pw, y1: m.t + ph, y2: m.t + ph, class: "axis-line" }, svg);
      const hit = el("rect", { x: m.l, y: m.t, width: pw, height: ph, class: "hit", tabindex: "0", role: "slider",
        "aria-label": "Read chart values", "aria-valuemin": "0", "aria-valuemax": String(o.x.length - 1) }, svg);
      const rule = el("line", { class: "hover-line", y1: m.t, y2: m.t + ph, opacity: 0 }, svg);
      let focused = o.x.length - 1;
      const activate = (i) => {
        i = Math.max(0, Math.min(o.x.length - 1, i));
        focused = i;
        const x = xOf(i);
        rule.setAttribute("x1", x); rule.setAttribute("x2", x); rule.setAttribute("opacity", 1);
        const html = o.tipFor ? o.tipFor(i) : `<span class="tip-year">${o.x[i]}</span>` + o.series.map((s) => `<span class="tip-row"><i style="background:${s.color}"></i><span>${esc(s.name)}</span><b>${esc(o.yFormat(s.values[i]))}</b></span>`).join("");
        showTip(tip, html, x, m.t + 44, container);
        live.textContent = plain(html);
        hit.setAttribute("aria-valuenow", String(i));
        hit.setAttribute("aria-valuetext", plain(html));
      };
      hit.addEventListener("pointermove", (ev) => {
        const r = svg.getBoundingClientRect();
        const px = (ev.clientX - r.left) * (w / r.width);
        activate(Math.round(((px - m.l) / pw) * (o.x.length - 1)));
      });
      hit.addEventListener("focus", () => activate(focused));
      hit.addEventListener("blur", () => { rule.setAttribute("opacity", 0); hideTip(tip); });
      hit.addEventListener("pointerleave", () => { if (document.activeElement !== hit) { rule.setAttribute("opacity", 0); hideTip(tip); } });
      hit.addEventListener("keydown", (e) => {
        let j = null;
        if (e.key === "ArrowLeft" || e.key === "ArrowDown") j = focused - 1;
        else if (e.key === "ArrowRight" || e.key === "ArrowUp") j = focused + 1;
        else if (e.key === "Home") j = 0;
        else if (e.key === "End") j = o.x.length - 1;
        else if (e.key === "Escape") { rule.setAttribute("opacity", 0); hideTip(tip); return; }
        if (j == null) return;
        e.preventDefault();
        activate(j);
      });
      return svg;
    });
  }

  function map(container, opts) {
    const o = Object.assign({ data: [], geo: null, active: null, selected: null, onHover: null, onSelect: null, onOpen: null, ariaLabel: "Regional map" }, opts);
    container.innerHTML = "";
    const tip = document.createElement("div");
    tip.className = "chart-tip";
    tip.setAttribute("aria-hidden", "true");
    container.appendChild(tip);
    const live = document.createElement("p");
    live.className = "chart-live sr-only";
    live.setAttribute("aria-live", "polite");
    container.appendChild(live);
    const geo = o.geo;
    const svg = el("svg", { viewBox: geo.viewBox, width: "100%", class: "map-svg", preserveAspectRatio: "xMidYMid meet" }, container);
    svg.setAttribute("role", "group");
    svg.setAttribute("aria-label", o.ariaLabel + ". Tab through the regions; Enter " + (o.onOpen ? "opens the selected profile." : "holds the selected region."));
    const growths = o.data.map((d) => d.change).filter((v) => v != null);
    const gmin = Math.min(...growths), gmax = Math.max(...growths);
    const shade = (v) => {
      if (v == null) return "#B9D2CA";
      const t = (v - gmin) / (gmax - gmin || 1);
      const mix = (a, b, u) => Math.round(a + (b - a) * u);
      return `rgb(${mix(221, 12, t)},${mix(232, 91, t)},${mix(222, 85, t)})`;
    };
    const byName = new Map(o.data.map((d) => [d.name, d]));
    const paths = new Map();
    let selected = o.selected || null;

    const anchorFor = (r, ev) => {
      if (ev && ev.clientX) {
        const rect = svg.getBoundingClientRect();
        return [ev.clientX - rect.left, ev.clientY - rect.top];
      }
      const rect = svg.getBoundingClientRect();
      try {
        const pt = svg.createSVGPoint();
        pt.x = r.label[0]; pt.y = r.label[1];
        const screen = pt.matrixTransform(svg.getScreenCTM());
        return [Math.max(12, screen.x - rect.left), Math.max(24, screen.y - rect.top)];
      } catch (e) {
        return [rect.width / 2, 40];
      }
    };

    const select = (name) => {
      selected = selected === name ? null : name;
      paths.forEach((path, key) => {
        const on = key === selected;
        path.classList.toggle("is-selected", on);
        path.setAttribute("aria-pressed", on ? "true" : "false");
      });
      if (o.onSelect) o.onSelect(selected);
      live.textContent = selected ? selected + " selected." : "Region selection cleared.";
      return selected;
    };

    const highlight = (name) => {
      paths.forEach((path, key) => path.classList.toggle("is-active", key === name));
    };

    geo.regions.forEach((r) => {
      const d = byName.get(r.name);
      const p = el("path", { d: r.d, class: "region", fill: d ? shade(d.change) : "#B9D2CA", tabindex: "0", role: o.onOpen ? "link" : "button",
        "aria-pressed": o.onOpen ? null : (r.name === selected ? "true" : "false"),
        "aria-label": d ? `${r.name}: ${fmt.int(d.pop2023)} people, ${d.change > 0 ? "plus " : "minus "}${Math.abs(d.change)} per cent growth since 2018. ${o.onOpen ? "Open for detail." : "Select for detail."}` : r.name }, svg);
      if (r.name === selected) p.classList.add("is-selected");
      paths.set(r.name, p);
      const html = d ? `<span class="tip-year">${esc(r.name)}</span><span class="tip-row"><i style="background:${shade(d.change)}"></i><span>Population, 2023</span><b>${fmt.int(d.pop2023)}</b></span><span class="tip-row"><i style="background:transparent"></i><span>Change, 2018–23</span><b>${d.change > 0 ? "+" : ""}${d.change}%</b></span><span class="tip-note">${o.onOpen ? "Click or press Enter to open the region profile" : "Click or press Enter to hold this region"}</span>` : `<span class="tip-year">${esc(r.name)}</span>`;
      const show = (ev) => {
        if (o.active && o.active !== r.name) return;
        p.classList.add("is-active");
        if (d) {
          const at = anchorFor(r, ev);
          showTip(tip, html, at[0], at[1], container);
          live.textContent = plain(html);
        }
        if (o.onHover) o.onHover(r.name);
      };
      const hide = () => {
        p.classList.remove("is-active");
        hideTip(tip);
        if (o.onHover) o.onHover(null);
      };
      p.addEventListener("pointermove", show);
      p.addEventListener("pointerleave", () => { if (document.activeElement !== p) hide(); });
      p.addEventListener("focus", () => show(null));
      p.addEventListener("blur", hide);
      p.addEventListener("click", (ev) => {
        if (o.onOpen) { live.textContent = "Opening the " + r.name + " profile."; o.onOpen(r.name); return; }
        select(r.name); show(ev);
      });
      p.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          if (o.onOpen) { live.textContent = "Opening the " + r.name + " profile."; o.onOpen(r.name); }
          else { select(r.name); show(null); }
        }
        else if (e.key === "Escape") { selected = null; select(null); hide(); }
      });
    });

    // bubbles: people, not area
    const pops = o.data.map((d) => d.pop2023);
    const pmax = Math.max(...pops);
    const rOf = (v) => 3 + Math.sqrt(v / pmax) * 17;
    o.data.forEach((d) => {
      const r = geo.regions.find((x) => x.name === d.name);
      if (!r) return;
      el("circle", { cx: r.label[0], cy: r.label[1], r: rOf(d.pop2023).toFixed(1), class: "bubble" }, svg);
    });
    o.data.slice(0, 3).forEach((d) => {
      const r = geo.regions.find((x) => x.name === d.name);
      if (!r) return;
      const radius = rOf(d.pop2023);
      let lx = r.label[0] + radius + 5;
      let anchor = "start";
      if (lx + d.name.length * 4.6 > 352) { lx = r.label[0] - radius - 5; anchor = "end"; }
      const label = text(svg, lx, r.label[1] + 3, d.name, "bubble-label", { "text-anchor": anchor });
      label.setAttribute("paint-order", "stroke");
      label.setAttribute("stroke", "var(--paper)");
      label.setAttribute("stroke-width", "3");
      label.setAttribute("stroke-linejoin", "round");
    });
    // north arrow + scale bar
    el("line", { x1: 26, x2: 26, y1: 56, y2: 26, class: "north-line" }, svg);
    el("path", { d: "M26 20 L30 32 L26 29 L22 32 Z", fill: "var(--ink)" }, svg);
    text(svg, 26, 68, "N", "north", { "text-anchor": "middle" });
    el("line", { x1: 22, x2: 92, y1: 438, y2: 438, class: "scale-line" }, svg);
    el("line", { x1: 22, x2: 22, y1: 433, y2: 443, class: "scale-line" }, svg);
    el("line", { x1: 92, x2: 92, y1: 433, y2: 443, class: "scale-line" }, svg);
    text(svg, 57, 432, "200 km", "scale-text", { "text-anchor": "middle" });
    return { highlight, select, getSelected: () => selected, svg };
  }

  function dumbbell(container, opts) {
    const o = Object.assign({ height: 280, rows: [], max: null, ariaLabel: "Change chart", tipFor: null }, opts);
    frame(container, o.height, (w, h, tip, live) => {
      const narrow = w < 560;
      const m = { t: 16, r: narrow ? 40 : 54, b: 26, l: narrow ? 108 : 128 };
      const pw = w - m.l - m.r;
      const ph = h - m.t - m.b;
      const svg = el("svg", { viewBox: `0 0 ${w} ${h}`, width: "100%", height: h }, container);
      aria(svg, o.ariaLabel, true);
      const max = o.max || Math.max(...o.rows.flatMap((r) => [r.from, r.to])) * 1.12;
      const t = ticks(0, max, 4);
      const top = Math.max(...t);
      t.forEach((v, ti) => {
        const x = m.l + (v / top) * pw;
        el("line", { x1: x, x2: x, y1: m.t, y2: m.t + ph, class: "grid-line" }, svg);
        text(svg, x, h - 8, v + "%", "axis-label", { "text-anchor": ti === 0 ? "start" : ti === t.length - 1 ? "end" : "middle" });
      });
      const band = ph / o.rows.length;
      o.rows.forEach((r, i) => {
        const cy = m.t + band * i + band / 2;
        text(svg, m.l - 10, cy + 3, r.name, "db-label", { "text-anchor": "end" });
        const x1 = m.l + (r.from / top) * pw;
        const x2 = m.l + (r.to / top) * pw;
        el("line", { x1: x1, x2: x2, y1: cy, y2: cy, stroke: "var(--rule)", "stroke-width": 1.5 }, svg);
        el("rect", { x: m.l, y: cy - 5, width: Math.max(1, x2 - m.l), height: 10, class: "db-bar" }, svg);
        el("circle", { cx: x1, cy, r: 4, class: "db-marker" }, svg);
        const valX = Math.max(x1, x2) + 6;
        const valAnchor = valX + 38 > w - 4 ? "end" : "start";
        text(svg, valAnchor === "end" ? Math.max(x1, x2) - 6 : valX, cy + 3, r.to + "%", "db-value", { "text-anchor": valAnchor });
        const grow = el("rect", { x: m.l, y: cy - 5, width: Math.max(1, x2 - m.l), height: 10, class: "db-hit", fill: "transparent" }, svg);
        if (!reduced) {
          grow.style.transformOrigin = "left center";
          grow.style.transform = "scaleX(0)";
          grow.style.animation = `tiro-grow-x .6s cubic-bezier(.2,.7,.2,1) ${i * .05}s forwards`;
          grow.style.animationPlayState = "paused";
        }
        const html = o.tipFor ? o.tipFor(i) : `<span class="tip-year">${esc(r.name)}</span><span class="tip-row"><i style="background:var(--sea)"></i><span>2023</span><b>${r.to}%</b></span><span class="tip-row"><i style="background:var(--paper)"></i><span>2013</span><b>${r.from}%</b></span>`;
        grow.setAttribute("tabindex", "0");
        grow.setAttribute("role", "img");
        grow.setAttribute("aria-label", plain(html));
        const show = (ev) => {
          const rect = svg.getBoundingClientRect();
          const left = ev && ev.clientX ? ev.clientX - rect.left : Math.max(x1, x2);
          showTip(tip, html, left, Math.max(26, cy - 8), container);
          live.textContent = plain(html);
        };
        grow.addEventListener("pointermove", show);
        grow.addEventListener("focus", () => show(null));
        grow.addEventListener("blur", () => hideTip(tip));
        grow.addEventListener("pointerleave", () => { if (document.activeElement !== grow) hideTip(tip); });
      });
      el("line", { x1: m.l, x2: m.l + pw, y1: m.t + ph, y2: m.t + ph, class: "axis-line" }, svg);
      return svg;
    });
  }

  return { line, bars, stacked, map, dumbbell, clearAll, fmt, escape: esc };
})();

/* The draw/grow keyframes live here so every chart shares one definition. */
(function () {
  const s = document.createElement("style");
  s.textContent = "@keyframes tiro-draw{to{stroke-dashoffset:0}}" +
    "@keyframes tiro-grow-y{to{transform:scaleY(1)}}" +
    "@keyframes tiro-grow-x{to{transform:scaleX(1)}}" +
    "@keyframes tiro-fade{to{opacity:.88}}" +
    "@media (prefers-reduced-motion: reduce){.series-line{stroke-dashoffset:0 !important;stroke-dasharray:none !important;animation:none !important}}";
  document.head.appendChild(s);
})();
