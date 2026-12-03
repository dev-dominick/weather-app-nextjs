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
- Semantic weather design tokens with restrained condition-based atmospheric treatments.

## Application architecture

- **App shell**: [`src/features/weather/components/weather-dashboard.tsx`](./src/features/weather/components/weather-dashboard.tsx) orchestrates search, location selection, unit state, layout composition, and state-specific rendering.
- **Presentation layer**: focused weather UI components in [`src/features/weather/components/`](./src/features/weather/components/) render current conditions, hourly timeline, precipitation chart, daily ranges, and compact metric cards.
- **Progressive disclosure**: dashboard components open a shared accessible native `<dialog>` detail system. Desktop uses a centered panel; narrow viewports use the same internally scrollable full-width sheet behavior.
- **Data + state layer**: `useWeather` and `useCitySearch` hooks coordinate async loading with TanStack Query.
- **Validation layer**: provider responses and browser-storage payloads are runtime-validated through Zod schemas in [`src/features/weather/schemas/index.ts`](./src/features/weather/schemas/index.ts).

## Weather data pipeline

1. `LocationSearch` resolves user input through Open-Meteo geocoding.
2. `useWeather` requests forecast + air-quality feeds in parallel for the selected coordinates.
3. `requestJson` validates API response shape and normalizes request failures.
4. `mapWeatherReport` transforms provider payloads into typed app models used across all weather widgets.

## Provider integration and resilience

- Open-Meteo forecast and air-quality integrations live in [`src/features/weather/api/open-meteo.ts`](./src/features/weather/api/open-meteo.ts) and [`src/features/weather/api/air-quality.ts`](./src/features/weather/api/air-quality.ts).
- Requests use cancellation signals from TanStack Query, plus timeout classification and malformed-response handling in [`src/features/weather/api/http.ts`](./src/features/weather/api/http.ts).
- Query caching (`staleTime`, `gcTime`, interval refresh, retries) is configured in [`src/features/weather/hooks/use-weather.ts`](./src/features/weather/hooks/use-weather.ts).
- City search is debounced in [`src/features/weather/hooks/use-city-search.ts`](./src/features/weather/hooks/use-city-search.ts) to reduce redundant provider requests while typing.
- Location search suggestions render in a fixed-position portal popover to avoid clipping and stacking-context issues across responsive layouts.

## Interactive detail system

- Every major weather summary card opens a shared detail panel with consistent structure and keyboard/touch interaction.
- Detail charts support pointer hover/click, keyboard arrow navigation, and explicit previous/next controls rather than slider scrubbing.
- Daily details include a selectable day list with in-panel low/high range visualization.

## Accessibility

- Keyboard-accessible location combobox with Arrow/Escape/Enter behavior.
- Visible focus states and reduced-motion handling in global styles.
- Color palette targets high contrast for dark-mode-first weather presentation.

## Testing

- Unit and component tests: Vitest + React Testing Library in [`src/features/weather/**/*.test.ts*`](./src/features/weather/).
- Browser tests: Playwright scenarios in [`tests/e2e/weather-dashboard.spec.ts`](./tests/e2e/weather-dashboard.spec.ts) covering search flow and mobile overflow constraints.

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

### Deployment reconciliation (2026-12-03)

- Deployed revision: `db9764d90e0d682e11a30972bb21b23488de5076`
- Static artifact SHA-256: `26c86ae69583cbbc3efe6e8f5b9ea6ae37cd7d748eaf9c3edfce55602f687ea6`
- Nginx package: `1.24.0-2ubuntu7.21`
- Origin endpoint: `http://127.0.0.1:3110`
- Active web root: `/srv/weather/current`
- Active release directory: `/srv/weather/releases/db9764d90e0d682e11a30972bb21b23488de5076`
- Nginx site file: `/etc/nginx/sites-available/weather.conf`
- Service state: enabled and active
- Origin health: HTTP 200 with security response headers
- Host boundary checks: no listeners on ports 80 or 443, portfolio PID unchanged, cloudflared PID unchanged, existing Docker container identities unchanged, no unrelated service restarts, no package upgrades/removals during deployment

Public DNS routing, Cloudflare public exposure, provider eligibility confirmation, and final browser acceptance remain pending.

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
sudo install -d -m 0755 /srv/weather/releases/<approved-sha>
sudo rsync -a --delete out/ /srv/weather/releases/<approved-sha>/
sudo ln -sfn /srv/weather/releases/<approved-sha> /srv/weather/current.next
sudo mv -Tf /srv/weather/current.next /srv/weather/current
```

The final `mv` requires the existing symlink layout and must be reviewed by the
operator. Do not run it as a substitute for a host-specific release procedure.

### Rollback

Retain the previous release directory and switch the `current` symlink back to it:

```bash
sudo ln -sfn /srv/weather/releases/<previous-approved-sha> /srv/weather/current.next
sudo mv -Tf /srv/weather/current.next /srv/weather/current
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

## Known limitations

- Forecast and air-quality freshness depend on upstream Open-Meteo cadence and network availability.
- Geolocation requires explicit browser permission and can be unavailable in private or locked-down browsing contexts.
- The app is currently optimized for English labels and units only.
- This project currently assumes portfolio/demo traffic. Open-Meteo free non-commercial usage limits and CC-BY 4.0 attribution terms should be re-validated before public commercial use.
- CI trigger implication: [quality-gate.yml](./.github/workflows/quality-gate.yml) runs on both `push` and `pull_request`, so release-branch pushes and the associated PR both execute checks; no deploy workflow is defined in this repository.

## Security / audit status

- Ran `npm audit fix` with non-breaking updates.
- Remaining vulnerabilities require breaking-major upgrades (currently tied to transitive `vitest` and `eslint` dependency trees).
