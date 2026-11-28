# Tiro — design specification

**Tiro** (te reo Māori: *to look, to observe*) is an independent statistical annual for Aotearoa New Zealand. It is a working national statistics portal: five linked chapters, hand-drawn SVG plates, a real regional map, and a source register for every figure. This document fixes the visual system before any page code is written.

## 1. Visual theme & atmosphere

**The measured atlas.** The site should feel like a surveyor's field book that was typeset by a good newspaper: chalk-green paper, deep sea-teal ink, a kōwhai-gold marker, and a fine cartographic grid. It is analytical, quiet, and specific to Aotearoa — a country measured in coastlines, census counts, and the movement of people across water.

The atmosphere is **cool, exact, and human**, never corporate-SaaS and never faux-government clip-art. Numbers are the loudest element on every page. Ornament is limited to two devices that carry meaning: the survey grid (a page is a measured sheet) and the coastline (the country is the unit of analysis). There are no stock photographs, no decorative illustrations, and no rounded card shadows.

**One line:** a national ledger, drawn by hand, for people who need the number and the source behind it.

## 2. Colour palette & roles

| Token | Hex | Role |
|---|---|---|
| `--paper` | `#F2F3EC` | page ground; a cool chalk with a green cast, not cream |
| `--paper-2` | `#E7E9DE` | table headers, inset panels, chart plot ground |
| `--ink` | `#0F2422` | body and display text (13.9:1 on paper) |
| `--ink-2` | `#485D57` | secondary text, captions, axis labels |
| `--rule` | `#C6CBBC` | hairlines, grid, table rules |
| `--sea` | `#0C5B55` | primary data series, links, active nav (7.2:1) |
| `--sea-2` | `#2C8A7F` | second series, map fill, hover wash |
| `--paua` | `#4A4E9B` | third series; pāua-shell indigo, used sparingly |
| `--gold` | `#D8A321` | the marker: latest point, active tab, selection |
| `--rust` | `#A8452F` | negative change only; never decoration |
| `--white` | `#FCFCF7` | chart plate ground |

RGB helpers are declared for translucent washes: `--ink-rgb: 15 36 34`, `--sea-rgb: 12 91 85`, `--gold-rgb: 216 163 33`.

Rules: gold is a graphic accent and never small text on paper (contrast 2.2:1); use `--sea` for text accents. Rust is reserved for values that fall. Charts use sea → sea-2 → paua → gold in that order. No gradients as decoration; the only fill gradient is a data area's fade, and flat stipple is preferred.

## 3. Typography rules

| Role | Face | Weights | Notes |
|---|---|---|---|
| Display, chapter titles, giant figures | **Bodoni Moda** (variable, opsz 6–96) | 400, 500 | high-contrast Didone; set tight (`-0.025em`), line-height 0.92–1.02 |
| UI, body, ledes, tables | **Public Sans** (variable) | 300, 400, 500, 600 | plain-spoken civic sans; body 16–17px, line-height 1.62 |
| Data, axes, source stamps, labels | **Spline Sans Mono** (variable) | 400, 500 | tabular by nature; 11–13px, no wide tracking |

All three are self-hosted WOFF2 subsets containing Latin, macrons (ā ē ī ō ū) and the punctuation the site uses. No Google Fonts request, no system fallback for the brand.

Type scale (desktop → mobile):

| Step | Size | Use |
|---|---|---|
| Display | `clamp(4.2rem, 9.2vw, 7.4rem)` | home hero |
| H1 | `clamp(2.6rem, 5vw, 4.4rem)` | chapter title |
| H2 | `clamp(1.6rem, 2.6vw, 2.2rem)` | plate titles |
| H3 | `1.05rem` | row titles, sub-heads |
| Lede | `clamp(1.05rem, 1.6vw, 1.3rem)` | chapter standfirst, 28–34ch measure |
| Body | `1rem` / 1.62 | 62–72ch measure |
| Data XL | `clamp(2.1rem, 4vw, 3.2rem)` | KPI numbers, Bodoni |
| Data | `0.9rem` mono | tables, chart labels |
| Caption | `0.78rem` mono | source and year lines |

No all-caps eyebrow labels, no letter-spaced uppercase running heads, no gradient text, no single-word italic accent in headlines. Small labels are sentence case in mono. Numerals in tables use `font-variant-numeric: tabular-nums`.

## 4. Component stylings

**Masthead.** Utility strip (mono, 11px, `--ink-2`) above a brand row: `TIRO` in Bodoni 34px with a gold full stop, `Aotearoa in numbers` beside it in mono 11px. Navigation is text, 14px Public Sans; the active chapter carries a 6px gold square at its baseline, not a pill. On scroll the masthead compresses to a 58px solid bar with a hairline bottom.

**Search.** A bordered text button with a drawn magnifier and the word `Search`; opens a full-width command sheet (paper ground, 1px ink border) listing chapters and indicators. Keyboard: `/` or `⌘K`, arrows, Enter, Esc. It is a real filter, not decoration.

**Buttons.** Rectangular, 1px `--ink` border, paper ground, 44px minimum height, 2px offset ink shadow on hover, no radius. Primary buttons are solid `--sea` with paper text. Download buttons use the same system and a small drawn arrow.

**Ledger table.** Hairline rules only, header in mono 11px `--ink-2`, rows 48–56px, first column in Public Sans 500, numeric columns mono right-aligned. Hover: `rgba(44,138,127,.07)` wash and a 2px sea left edge. Links inside rows are the whole row; focus shows a 2px gold outline. No zebra striping.

**Chart plate.** A white plate with a 1px rule top and bottom, title in Bodoni 26px, a one-sentence reading in Public Sans, controls on the right as underlined text tabs. The plot has a faint 8px survey grid, mono axes, a source line at the foot, and a small gold "latest" marker. Plate corners are square.

**KPI band.** Four columns divided by 1px rules, no boxes. Label (mono 11px, ink-2), value (Bodoni 42px), change (mono, rust or sea), year + source (mono 10.5px). On mobile it becomes a 2×2 grid.

**Nameplate.** The first screen carries one measured band under the headline: four linked figures (population, GDP per person, life expectancy, net migration), each with a mono label, a Bodoni number that counts up once, its change, year and source. To its right, a hand-drawn 20-year population sparkline draws in with the plate; a gold dot marks the latest year. The band becomes a 2×2 grid at 900px and keeps its rules rather than becoming cards.

**Map.** Sea-2 land, paper hairlines between regions, no drop shadow, no faux 3D. Hover fills a region gold at 35%; the matching table row gets a sea left edge. Click, tap or Enter holds a region with an ink outline and a gold fill, and fills a detail readout beneath the map; Escape clears it. Every region is a keyboard button with a population-and-growth label. Population bubbles are 1px ink circles with 8% sea fill, sized by square root. A north arrow and a 200 km scale are drawn in mono.

**Footer.** Four columns of small text on `--paper-2`, separated by a 1px rule; the final line names the licence, the edition, and the independent status.

## 5. Layout principles

A 12-column survey grid, 1240px max, 32px gutters, 40px outer margin on desktop, 20px on mobile. Content is left-aligned; no centred marketing blocks. The page is a sequence of **plates**: a headline field, a full-bleed chart plate, a two-column analytical spread (7/5 or 8/4), then a table. Vertical rhythm is 96px between plates on desktop, 56px on mobile.

```
┌ utility strip ─────────────────────────────────────────────┐
│ TIRO  Aotearoa in numbers          chapters      Search    │
├────────────────────────────────────────────────────────────┤
│ section 01 / Overview                                      │
│ Aotearoa,                 │  the record at a glance        │
│ in numbers.               │  4 figures, years, sources     │
├───────────────────────────┴────────────────────────────────┤
│ full-width population plate with tabs and hover            │
├────────────────────────────────────────────────────────────┤
│ the national ledger (table, 12 rows)                       │
├───────────────────────────────┬────────────────────────────┤
│ map plate                     │ where we live table        │
└───────────────────────────────┴────────────────────────────┘
```

On mobile every spread collapses to one column in reading order: headline → figures → chart → table. Tables never force the page wider than 390px; low-priority columns drop and the primary table scrolls inside its own frame with a sticky first column. Tap targets are at least 44×44px. Charts are rendered at their container's real width, not a scaled desktop canvas.

## 6. Depth & elevation

No ambient shadows. Depth comes from **rules and paper tone**: plates are white on chalk, insets are `--paper-2`, overlays (search sheet, mobile menu) sit on paper with a 1px ink border and a 12px offset ink shadow. The only blur is the masthead's 8px backdrop on scroll (never over a large scrolling area). This keeps charts crisp and the site fast.

## 7. Animation & interaction

**Level L1–L2, restrained.** One orchestrated arrival per page, then motion only in answer to a person.

- Page arrival: headline lines clip-reveal upward (420ms, stagger 70ms); the four nameplate figures count up once (900ms) and the sparkline draws with `stroke-dashoffset` (1.45s). The final values are in the markup and in a screen-reader span, so motion is never the only carrier of the number.
- Chart draw-in waits for `IntersectionObserver`: a plate is drawn only when at least 12% of it is on screen, then lines draw once (850ms), bars grow once (550ms), and stacked areas fade in. Re-renders at a new width draw again; scrolling back does not replay the arrival.
- The editorial signature — four 1990/2024 slopes for life expectancy, GDP per person, infant mortality and urban population — draws its connecting lines when the section enters view.
- Chart hover: crosshair rule, series dots, tooltip with year/value/source. Keyboard: each plot is a focusable slider; arrows step through years, Home/End jump to the ends, and the same text is written to a polite live region. Bars, dumbbell rows and map regions are focusable individually. Touch: tap a point to pin the tooltip; the tooltip becomes a full-width bar at the top of the plot; tap elsewhere to dismiss. Tabs swap series with a 160ms cross-fade; arrow keys move between tabs; no layout jump.
- Table row hover highlights the matching map region and vice versa.
- Mobile menu and search sheet: 180ms opacity + 6px rise.
- All transitions use `cubic-bezier(.2,.7,.2,1)`; `prefers-reduced-motion: reduce` removes transforms, count-ups, draw animations and scroll-triggered arrivals, leaving the final state instantly.
- No parallax, no scroll-jacking, no cursor followers, no looping background animation.

## 8. Do's and don'ts

**Do**
1. Put the number, its year, and its source within one glance of each other.
2. Let the map and the charts carry the visual identity; keep the surrounding page quiet.
3. Use the 12-column grid asymmetrically: 7/5 and 8/4, not repeated equal cards.
4. Keep every chart hand-built from inline data: no chart library, no remote tile, no image.
5. Use mono for every figure in a table, axis, or source stamp.
6. Design the 390px view first for tables and the masthead.
7. Show change with a sign and a word (`+0.7%`, `−35,500`), not colour alone.
8. Make every control change real content: tabs, filters, sorts, downloads, search.
9. Respect reduced motion and keyboard focus.
10. Name the edition and the retrieval date in the footer and the source register.

**Don't**
1. No cream-and-terracotta, near-black-and-acid-green, or purple-gradient "AI" palette.
2. No identical rounded cards with soft shadows for every section.
3. No all-caps tracked eyebrow labels, no `01 / 02 / 03` decoration where the content is not a sequence.
4. No stock photography, flags, or clip-art kiwis.
5. No external fonts, scripts, map tiles, or network calls at runtime.
6. No placeholder figures, `Lorem ipsum`, or a control that does nothing.
7. No red/green as the only signal of change; pair it with a sign and text.
8. No full-page scroll effects or animated backgrounds.
9. No chart without a source line and a year.
10. No horizontal page scroll on a 390px phone.

## 9. Responsive behaviour

| Breakpoint | Behaviour |
|---|---|
| ≥1200px | 12-col grid, 1240px container, 40px margins, sticky masthead, 4-up KPIs |
| 900–1199px | 8-col grid, 32px margins, 2×2 KPIs, chart plates full width |
| 600–899px | single column, nav becomes a menu button, side-by-side plates stack, tables drop secondary columns |
| ≤599px | 20px margins, display 3.4rem, 2×2 KPI grid, 300px chart height, region table becomes a compact 3-column list, search sheet full-screen, 44px targets |

At 390px the page must have zero horizontal overflow. The map scales to the column width with its labels at 10px; the nameplate and the signature become 2×2 grids; the chart tooltip becomes a contained bar across the top of the plot. The mobile menu and search sheet trap Tab, close on Escape and return focus to the control that opened them.

---

**Review against the brief.** The first draft of this plan reached for a warm cream serif look with a terracotta accent — the exact default the brief warns against. It was replaced with a cool chalk/sea/kōwhai system drawn from the subject (Aotearoa's bush, coast, and kōwhai), and with a Didone + civic sans + instrument mono trio instead of the usual display-serif/Inter pairing. The second draft used a grid of equal cards for the homepage; that was replaced by a national ledger table and plate sequence, so the page reads like a publication rather than a dashboard template.
