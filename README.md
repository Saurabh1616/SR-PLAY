# SR PLAY

A hand-picked directory of legal places to watch films, shows, anime, live TV and sport, and to read manga and comics. Filter by country and price, save the ones you use, and share a list as a link.

Live at [srplay.vercel.app](https://srplay.vercel.app/).

## Run it

Needs Node 22 or newer.

```bash
npm install
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run build` | Type-checks, builds to `dist/`, writes a page per route and the sitemap |
| `npm run preview` | Serves the build locally |
| `npm test` | Unit tests for the catalogue, search, filters and 3D layouts |
| `npm run check-links` | Requests every listed address and fails on dead ones |

## Add or change a service

Edit `src/data/catalog.ts`. Every page, the search, the sitemap and the 3D scene read from it.

A service must own, license or publish what it shows, or be an app for media people already have. Never rename an `id`: it is used in URLs, saved lists and shared links.

## How it fits together

- `src/data` holds the catalogue, its types, and the labels and colours. Colour always means price: lime is free, cyan is free and paid, violet is paid.
- `src/lib` holds search, filters, saved state and motion helpers.
- `src/scene` is the 3D scene. Pages give it DOM boxes through `stage.set()`, and `PanelField` keeps the panels inside them. One panel per service, drawn in a single call.
- `src/pages` and `src/components` are the interface. Without WebGL they show a flat version of the panels.

## Privacy

Saved services, recent services and country stay in `localStorage`. Visits are counted on the production domain only.
