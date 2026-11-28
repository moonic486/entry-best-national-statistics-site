/* Tiro — router, search, and the page chrome.
   Pages are small classic scripts loaded on demand (no modules: the site must
   also work when app/index.html is opened straight from disk). */

(function () {
  "use strict";

  const DATA = window.TIRO_DATA;
  const PAGE_FILES = {
    home: "pages/home.js",
    population: "pages/population.js",
    economy: "pages/economy.js",
    society: "pages/society.js",
    sources: "pages/sources.js",
  };
  const TITLES = {
    home: "Tiro — Aotearoa in numbers",
    population: "Population — Tiro",
    economy: "Economy — Tiro",
    society: "Society — Tiro",
    sources: "Sources & methods — Tiro",
    missing: "Not found — Tiro",
  };

  const main = document.getElementById("main");
  const menu = document.getElementById("mobile-menu");
  const menuBtn = document.getElementById("menu-trigger");
  const searchSheet = document.getElementById("search-sheet");
  const searchInput = document.getElementById("search-input");
  const searchResults = document.getElementById("search-results");
  const searchEmpty = document.getElementById("search-empty");
  const searchTrigger = document.getElementById("search-trigger");
  let currentRoute = "";
  let searchItems = [];
  let selected = 0;
  let lastFocus = null;

  /* ---------- search index ---------- */

  function buildSearchIndex() {
    const items = [
      { kind: "Chapter", name: "Overview", note: "The record at a glance", route: "home" },
      { kind: "Chapter", name: "Population", note: "People, age, migration, regions", route: "population" },
      { kind: "Chapter", name: "Economy", note: "Output, prices, work, trade", route: "economy" },
      { kind: "Chapter", name: "Society", note: "Health, education, housing", route: "society" },
      { kind: "Chapter", name: "Sources & methods", note: "Every agency and definition", route: "sources" },
    ];
    (DATA.ledger || []).forEach((row) => {
      items.push({ kind: "Indicator", name: row.indicator, note: row.value + " · " + row.year + " · " + row.source, route: row.page });
    });
    (DATA.social && DATA.social.censusRows ? DATA.social.censusRows : []).forEach((row) => {
      items.push({ kind: "Indicator", name: row.indicator, note: row.source + " · 2023 Census", route: "society" });
    });
    (DATA.sources || []).forEach((s) => {
      items.push({ kind: "Source", name: s.dataset, note: s.agency + " · " + s.coverage, route: "sources" });
    });
    (DATA.definitions || []).forEach((d) => {
      items.push({ kind: "Definition", name: d.term, note: "Sources & methods", route: "sources" });
    });
    items.push(
      { kind: "Indicator", name: "Net migration", note: "+73,300 · year to June 2024 · Stats NZ", route: "population" },
      { kind: "Indicator", name: "Age structure", note: "Census 2013, 2018 and 2023", route: "population" },
      { kind: "Indicator", name: "Regional population", note: "16 regions and Chatham Islands", route: "population" },
      { kind: "Indicator", name: "GDP per person", note: "Compared with Australia, Canada and Ireland", route: "economy" },
      { kind: "Indicator", name: "Sector shares", note: "Agriculture, industry and services", route: "economy" },
      { kind: "Indicator", name: "Home ownership", note: "66.0% of households, 2023", route: "society" },
      { kind: "Indicator", name: "Median weekly rent", note: "NZ$450, 2023", route: "society" },
      { kind: "Indicator", name: "Life expectancy", note: "82.0 years, 2024", route: "society" }
    );
    const seen = new Set();
    return items.filter((it) => {
      const k = it.kind + "|" + it.name;
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  }

  function renderSearch() {
    const q = searchInput.value.trim().toLowerCase();
    const list = q
      ? searchItems.filter((it) => (it.name + " " + it.note + " " + it.kind).toLowerCase().includes(q)).slice(0, 10)
      : searchItems.filter((it) => it.kind === "Chapter" || it.kind === "Indicator").slice(0, 10);
    selected = 0;
    searchResults.innerHTML = list.map((it, i) => `<li role="presentation"><a role="option" href="#/${it.route}" id="search-opt-${i}" data-i="${i}"${i === 0 ? ' class="is-selected" aria-selected="true"' : ""}>
      <span class="sr-kind">${it.kind}</span><span class="sr-name">${window.TiroUI.esc(it.name)}</span><span class="sr-note">${window.TiroUI.esc(it.note)}</span>
    </a></li>`).join("");
    searchEmpty.hidden = list.length > 0;
    searchInput.setAttribute("aria-activedescendant", list.length ? "search-opt-0" : "");
  }

  function moveSearch(dir) {
    const links = [...searchResults.querySelectorAll("a")];
    if (!links.length) return;
    links[selected] && links[selected].classList.remove("is-selected");
    links.forEach((a) => a.removeAttribute("aria-selected"));
    selected = (selected + dir + links.length) % links.length;
    links[selected].classList.add("is-selected");
    links[selected].setAttribute("aria-selected", "true");
    searchInput.setAttribute("aria-activedescendant", links[selected].id);
    links[selected].scrollIntoView({ block: "nearest" });
  }

  function openSearch() {
    lastFocus = document.activeElement && document.activeElement !== document.body && document.activeElement.offsetParent ? document.activeElement : searchTrigger;
    searchSheet.hidden = false;
    searchSheet.removeAttribute("aria-hidden");
    searchTrigger.setAttribute("aria-expanded", "true");
    searchInput.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
    searchInput.value = "";
    renderSearch();
    window.setTimeout(() => searchInput.focus(), 20);
  }

  function closeSearch(restore) {
    if (searchSheet.hidden) return;
    searchSheet.hidden = true;
    searchSheet.setAttribute("aria-hidden", "true");
    searchTrigger.setAttribute("aria-expanded", "false");
    searchInput.setAttribute("aria-expanded", "false");
    if (document.body.style.overflow === "hidden") document.body.style.overflow = "";
    if (restore !== false && lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }

  /* ---------- mobile menu ---------- */

  function openMenu() {
    const masthead = document.getElementById("masthead");
    lastFocus = menuBtn;
    menu.style.top = masthead.getBoundingClientRect().height + "px";
    menu.hidden = false;
    menu.removeAttribute("aria-hidden");
    menuBtn.setAttribute("aria-expanded", "true");
    menuBtn.setAttribute("aria-label", "Close menu");
    document.body.style.overflow = "hidden";
    window.setTimeout(() => {
      const first = menu.querySelector("a, button");
      if (first) first.focus();
    }, 20);
  }
  function closeMenu(restore) {
    if (menu.hidden) return;
    menu.hidden = true;
    menu.setAttribute("aria-hidden", "true");
    menuBtn.setAttribute("aria-expanded", "false");
    menuBtn.setAttribute("aria-label", "Open menu");
    if (document.body.style.overflow === "hidden") document.body.style.overflow = "";
    if (restore && lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }

  function trapFocus(container, event) {
    const items = [...container.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])')]
      .filter((el) => el.offsetWidth || el.offsetHeight || el.getClientRects().length);
    if (!items.length) return;
    const first = items[0], last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  }

  /* ---------- routing ---------- */

  function routeFromHash() {
    const raw = (location.hash || "#/").replace(/^#\/?/, "").split(/[/?]/)[0];
    if (!raw) return "home";
    return PAGE_FILES[raw] ? raw : "missing";
  }

  function loadPage(route) {
    if (route === "missing") return Promise.resolve();
    if (window.TIRO_PAGES && window.TIRO_PAGES[route]) return Promise.resolve();
    return new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = PAGE_FILES[route];
      s.onload = () => resolve();
      s.onerror = () => reject(new Error("Could not load " + PAGE_FILES[route]));
      document.body.appendChild(s);
    });
  }

  function setActive(route) {
    document.querySelectorAll("[data-route]").forEach((a) => {
      const on = a.getAttribute("data-route") === route;
      a.classList.toggle("is-active", on);
      if (on) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
  }

  function renderMissing() {
    main.innerHTML = `<header class="page-head container">
      <p class="section-mark"><span>?</span>Not found</p>
      <h1>That page is not in this edition.</h1>
      <p class="lede">The annual has five chapters: overview, population, economy, society, and sources and methods.</p>
      <div class="head-meta"><a href="#/">Return to the overview</a></div>
    </header>`;
  }

  async function render() {
    const route = routeFromHash();
    closeMenu(false);
    closeSearch(false);
    window.TiroChart.clearAll();
    window.__shotReady = false;
    try {
      await loadPage(route);
    } catch (err) {
      console.error(err);
    }
    if (route === "missing" || !window.TIRO_PAGES || !window.TIRO_PAGES[route]) {
      renderMissing();
      document.title = TITLES.missing;
    } else {
      main.innerHTML = "";
      window.TIRO_PAGES[route].render(main);
      document.title = TITLES[route];
    }
    currentRoute = route;
    document.documentElement.setAttribute("data-route", route);
    setActive(route);
    main.classList.remove("page-enter");
    void main.offsetWidth;
    main.classList.add("page-enter");
    window.scrollTo(0, 0);
    Promise.resolve(document.fonts && document.fonts.ready).then(() => {
      requestAnimationFrame(() => requestAnimationFrame(() => { window.__shotReady = true; }));
    });
  }

  /* ---------- events ---------- */

  window.addEventListener("hashchange", render);

  const skip = document.querySelector(".skip-link");
  if (skip) skip.addEventListener("click", (e) => {
    e.preventDefault();
    main.focus();
    main.scrollIntoView({ block: "start" });
  });

  document.getElementById("search-close").addEventListener("click", () => closeSearch(true));
  searchTrigger.addEventListener("click", () => { closeMenu(false); openSearch(); });
  document.getElementById("mobile-search").addEventListener("click", () => { closeMenu(); openSearch(); });
  searchSheet.addEventListener("click", (e) => { if (e.target === searchSheet) closeSearch(); });
  searchInput.addEventListener("input", renderSearch);
  searchInput.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); moveSearch(1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); moveSearch(-1); }
    else if (e.key === "Enter") {
      e.preventDefault();
      const link = searchResults.querySelector("a.is-selected") || searchResults.querySelector("a");
      if (link) { closeSearch(); location.hash = link.getAttribute("href").slice(1); }
    } else if (e.key === "Escape") { closeSearch(); }
  });
  searchResults.addEventListener("click", (e) => {
    const a = e.target.closest("a");
    if (!a) return;
    closeSearch();
    location.hash = a.getAttribute("href").slice(1);
  });

  menuBtn.addEventListener("click", () => { menu.hidden ? openMenu() : closeMenu(true); });
  menu.addEventListener("click", (e) => {
    if (e.target.closest("a") || e.target.closest("button")) closeMenu(false);
  });

  document.addEventListener("keydown", (e) => {
    const tag = (document.activeElement && document.activeElement.tagName) || "";
    const typing = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
    if (e.key === "Escape") {
      if (!searchSheet.hidden) closeSearch(true);
      else if (!menu.hidden) closeMenu(true);
    }
    if ((e.key === "/" && !typing) || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k")) {
      e.preventDefault();
      openSearch();
    }
    if (e.key === "Tab") {
      if (!searchSheet.hidden) trapFocus(searchSheet.querySelector(".search-panel"), e);
      else if (!menu.hidden) trapFocus(menu, e);
    }
  });

  window.addEventListener("scroll", () => {
    document.getElementById("masthead").classList.toggle("is-scrolled", window.scrollY > 6);
  }, { passive: true });

  searchItems = buildSearchIndex();
  render();
})();
