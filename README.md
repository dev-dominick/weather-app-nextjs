# Atmos Weather (Next.js 16)

Production-style, Apple Weather–inspired weather dashboard built with Next.js App Router, React 19, TypeScript, Tailwind v4, TanStack Query, and Open-Meteo APIs.

## Highlights

- Worldwide city search with disambiguated geocoding results.
- Live current weather, 24-hour forecast, and 10-day forecast.
- Sunrise/sunset/daylight, UV, humidity, wind, and optional air-quality cards.
- Celsius/Fahrenheit switching with persisted user settings.
- Saved locations and optional browser geolocation (permission-based).
- Background data refresh with query caching and graceful error handling.
- Responsive sidebar + dashboard layout for mobile, tablet, and desktop.

## Tech stack

- Next.js `16.4.5` (App Router, static export)
- React `19`
- TypeScript (strict)
- Tailwind CSS v4 with semantic design tokens in [`src/styles/tokens.css`](./src/styles/tokens.css)
- TanStack Query for client data orchestration
- Zod for API and local-storage validation
- Vitest + React Testing Library
- Playwright for browser-level E2E coverage

## Local development

```bash
npm ci
npm run dev
```

Then open: <http://localhost:3000>

## Validation

```bash
npm run lint
npm run typecheck
npm run test
npm run build
npm run test:e2e
```

## Deployment notes

- The project uses static export (`output: "export"`), so the `out/` directory can be served by a dedicated host or static web server.
- The application is deployed at the root of its independent hostname or port. It must not inherit the portfolio's `/weather-demo` mount.
- Weather data is fetched client-side from Open-Meteo and does not require application secrets.
- Subpath hosting requires an intentional `basePath` and `assetPrefix` configuration rather than the independent root deployment.

## White-node static release

The prepared production target is `weather.dev-dominick.com` with an optional loopback
origin at `127.0.0.1:3110`. The static build requires no database, worker process,
environment secret or application Node.js runtime after the export is completed.

The checked-in Nginx file is a template only. It must not be installed or activated
until port 3110, DNS, Cloudflare routing and TLS are verified by the operator.

### Operator release sequence

Run only after an approved release SHA is selected:

```bash
cd ~/Developer/weather-app-nextjs
npm ci
npm run check
npm run test:e2e
npm run build
git rev-parse HEAD
```

On the authorized White-node host, copy the verified `out/` directory into a
revision-specific release directory and update the active symlink atomically:

```bash
# Replace <approved-sha> only with the SHA verified in GitHub and locally.
sudo install -d -m 0755 /home/dominick/apps/weather/releases/<approved-sha>
sudo rsync -a --delete out/ /home/dominick/apps/weather/releases/<approved-sha>/
sudo ln -sfn /home/dominick/apps/weather/releases/<approved-sha> /home/dominick/apps/weather/current.next
sudo mv -Tf /home/dominick/apps/weather/current.next /home/dominick/apps/weather/current
```

The final `mv` requires the existing symlink layout and must be reviewed by the
operator. Do not run it as a substitute for a host-specific release procedure.

### Rollback

Retain the previous release directory and switch the `current` symlink back to it:

```bash
sudo ln -sfn /home/dominick/apps/weather/releases/<previous-approved-sha> /home/dominick/apps/weather/current.next
sudo mv -Tf /home/dominick/apps/weather/current.next /home/dominick/apps/weather/current
```

No database rollback is required.

### Verification

After explicit operator activation:

```bash
curl --fail --show-error http://127.0.0.1:3110/
curl --fail --show-error https://weather.dev-dominick.com/
```

Verify live geocoding, forecast, unit switching, saved locations, mobile layout,
desktop layout and browser console behavior in Chromium.

## Security / audit status

- Ran `npm audit fix` with non-breaking updates.
- Remaining vulnerabilities require breaking-major upgrades (currently tied to transitive `vitest` and `eslint` dependency trees).
