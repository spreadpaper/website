# SpreadPaper website

The marketing site for [SpreadPaper](https://github.com/spreadpaper/SpreadPaper), live at **[spreadpaper.app](https://spreadpaper.app/)**.

Astro, Tailwind CSS v4, TypeScript. A static site, deployed to Cloudflare Workers.

## Running it

```bash
npm ci
npm run dev      # Local dev server
npm run build    # Static build to dist/
npm run preview  # Serve the built site
```

Node 24 or later. The rig scripts and the page test are TypeScript run straight through Node's own type stripping, so there is no build step for them and no `tsx`.

TypeScript is held at 6.x: `astro check` needs the programmatic compiler API, which TypeScript 7's native compiler does not expose yet ([tracking](https://github.com/withastro/roadmap/discussions/1321)).

## Checks

```bash
npm run check       # astro check, types across .astro and .ts
npm run rigs:check  # every drawn monitor rig against its geometry source
npm test            # build, rig check, then the built page
```

## Layout

| Path | What lives there |
|---|---|
| `src/pages/` | The routes: the front page and the 404 |
| `src/layouts/Layout.astro` | Document head, metadata, JSON-LD, the script tag |
| `src/components/sections/` | The page's sections, one file each |
| `src/components/Icon.astro` | Inlines one Phosphor glyph at build time |
| `src/scripts/main.ts` | Nav, scrollspy, reveal, copy, sliders, tabs, clock phase |
| `src/scripts/analytics.ts` | Cookieless PostHog page views and click events |
| `worker/index.ts` | Forwards `/ingest/*` to PostHog, redirects the download and hands `/api/photos/*` to `worker/photos.ts` |
| `worker/photos.ts` | Searches Unsplash for the Mac app, with the key and a shared cache |
| `src/styles/` | `style.css` (Cool Dark tokens) and `rigs.css` (the drawn monitors) |
| `scripts/` | Rig geometry and the generators and checker that hang off it |
| `public/` | Photographs, favicons, the social card, `robots.txt` |

## The monitor rigs

Every drawn display on the page comes from one source of truth, `scripts/rigs.ts`. `RIGS.md` and `rigs-preview.html` are generated from it — run `npm run rigs` after changing geometry, never edit either by hand. `npm run rigs:check` is what stops a clip rect and the frame rect that traces it from drifting apart, which fails silently in a browser.

`DESIGN.md` is the art direction, and explains why the monitors are drawn as monitors.

## Deployment

Pushes to `main` build and deploy to Cloudflare Workers via `.github/workflows/release.yml`. Static assets are served directly from Cloudflare's asset store, and asset requests are not billed. The one Worker script, `worker/index.ts`, runs only for `/ingest/*`, `/download/*` and `/api/*`. The photo search needs an Unsplash key: `npx wrangler secret put UNSPLASH_ACCESS_KEY`. Without one it answers 503.

## Analytics

Page views and link clicks go to PostHog in cookieless mode (`src/scripts/analytics.ts`): nothing is stored in the browser, and only `spreadpaper.app` reports, so a dev server or preview sends nothing. Download, GitHub and outbound links are classified by their URL; tag any other link with `data-event="name"` and optional `data-event-*` properties. Guides send `guide_read` at 75 per cent scrolled. The privacy page describes all of this, and changes with it.

Releases are managed by release-please, which opens a PR that bumps the version and writes `CHANGELOG.md` from conventional commits.

To deploy by hand:

```bash
npm run deploy
```

That needs `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` in the environment.

## Photography

The photographs are from Unsplash under the Unsplash Licence, and each is credited in place on the page. The app uses the same ones to illustrate its New Wallpaper dialog and first-run wizard, so the full list with sources is in the app repository's `CREDITS.md`. The app offers none of them as a wallpaper: you bring your own.

## Licence

MIT, same as the app. See `LICENSE`.
