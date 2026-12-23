# nickstamp93.github.io

My personal site: a spider's web of the apps I make. Live at <https://nickstamp93.github.io/>.

- `src/web/` has the web itself. `silk.ts` is a damped wave equation over an orb web, `spider.ts` finds a real thread for each of eight feet, `dew.ts` bends app icons through drops, `scene.ts` moves the forest behind the page, and `night.ts` is a sixty-second game that is switched off in `src/data/flags.ts`.
- From 1 December to 6 January, by the visitor's own calendar, every page gets snow, a garland and a tree that throws snowballs when tapped. The dates are in `src/layouts/Page.astro`, the rest is in `src/styles/xmas.css`, `src/web/tree.ts` and `public/xmas/`.
- `src/data/` has all the words and projects, in English and Greek.
- `worker/` is a small Cloudflare Worker for the shared web, where visitors leave bugs, and for the ideas they send. The rest of the site works without it.

```bash
npm install
npm run dev        # http://localhost:4391
npm run typecheck
npm run deploy     # builds and publishes to the gh-pages branch
```

To run the Worker locally: `npx wrangler dev --port 8791 --var SITE:http://localhost:4391` inside `worker/`, after `npx wrangler d1 migrations apply arachne --local`.

To read the ideas people have sent, inside `worker/`: `npx wrangler d1 execute arachne --remote --command "SELECT * FROM ideas ORDER BY id DESC LIMIT 20"`.

The Worker can also announce each new idea, without the email or the words. It posts JSON to the address in the `ALERT_URL` secret, with `ALERT_TOKEN` as the bearer token. Without those secrets it only saves the idea.

`public/app-ads.txt` has to stay at the root of the site. Ad networks read it to verify the apps.

`public/scene/` holds the painted layers: forest, moon, trunks, branches, mist, cobweb, undergrowth, roots and lake. They were made with Gemini, then cut out so each one can move on its own. Files ending in `-s` are the phone versions.
