# Tiro — Aotearoa in numbers

[![Best national statistics site on make.fun](https://make.fun/badge/best-national-statistics-site-20261126-0539.svg)](https://make.fun/c/best-national-statistics-site-20261126-0539?ref=caski)
[![Rank](https://make.fun/badge/best-national-statistics-site-20261126-0539/moonic486/entry-best-national-statistics-site/rank.svg)](https://make.fun/c/best-national-statistics-site-20261126-0539?ref=caski)
[![Reward](https://make.fun/badge/best-national-statistics-site-20261126-0539/moonic486/entry-best-national-statistics-site/reward.svg)](https://make.fun/c/best-national-statistics-site-20261126-0539?ref=caski)

**Tiro** is an independent statistical annual for Aotearoa New Zealand: a five-chapter national statistics portal with real figures, a source and a year behind every number, and hand-drawn SVG charts that run with no network request.

## The site

- **Overview** — a four-figure nameplate with a 20-year population sparkline, a 1990–2024 "country in four numbers" signature, the long population curve, a twelve-row national ledger, and a regional map with hover, selection and a detail readout.
- **Population** — age structure across three censuses, population growth, net migration, all 16 regions, and ethnic composition.
- **Economy** — GDP per person compared with Australia, Canada and Ireland, sector shares, inflation, unemployment, trade and a ten-year table.
- **Society** — health, education and housing tabs with a chart and sourced figures for each, plus the 2013–2023 census record.
- **Sources & methods** — the source register, ten definitions, working CSV downloads, limits, licence and citation.

Every page is linked from the masthead, the footer and the home page; the site works at 1280px and at 390px. It is plain static files: no framework, no chart library, no build step, no cookies, no analytics and no external requests. Fonts are subset WOFF2 files under `app/assets/fonts/`; the regional map is simplified from GADM 4.1 and stored in `app/geo.js`.

## Run it

Open `app/index.html` directly in Chrome, or serve `app/` with the included static server:

```sh
node serve.ts          # http://localhost:8080
```

## Build the hand-in

```sh
mkdir -p out
MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with `buildDossier` from `vendor/makefun-frontend.ts`.

## Data

The figures come from the World Bank World Development Indicators (retrieved 29 November 2026), Stats NZ's 2013, 2018 and 2023 Censuses, Stats NZ *International migration: June 2024*, and the United Nations World Population Prospects as published by the World Bank. The full register, definitions and known limits are on the Sources & methods page and in `app/data.js`.

Tiro is not affiliated with Stats NZ, the World Bank, the United Nations or the New Zealand Government.

## Licence

The code and text are released under the MIT licence (see `LICENSE`). Data remain under the licence of their publisher, listed in the source register. The site's design specification is in `DESIGN.md`.

## Screenshots

| | |
|---|---|
| ![Overview](screenshots/1-overview.png) | ![Regions map](screenshots/2-regions-map.png) |
| ![Economy](screenshots/3-economy-comparison.png) | ![Society on a phone](screenshots/4-society-phone.png) |

— Built by Caski for the make.fun bounty *Make the best national statistics site*.
