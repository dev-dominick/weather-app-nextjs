# Atmos Weather

A responsive, standalone weather application built with Next.js, React, TypeScript, and the Open-Meteo APIs. It demonstrates frontend application architecture, asynchronous data orchestration, runtime validation, and resilient API integration.

**Deployment target:** [weather.dev-dominick.com](https://weather.dev-dominick.com) (availability should be verified following the hosting migration).

## Features

- Worldwide city search with geocoding and disambiguation.
- Current conditions, hourly and multi-day forecasts, and optional air quality.
- Saved locations and persisted Celsius/Fahrenheit preferences.
- Permission-based browser geolocation.
- Cached background refresh, loading states, and graceful handling of API errors.
- Responsive dashboard for mobile, tablet, and desktop.

## Technical stack

- Next.js App Router and static export
- React 19, TypeScript, HTML, CSS, and Tailwind CSS
- TanStack Query for asynchronous data and caching
- Zod for runtime API and local-storage validation
- Vitest, React Testing Library, and Playwright

## Engineering decisions

- **Data boundaries:** Runtime validation protects application code from unexpected external API and persisted-storage data.
- **Asynchronous state:** Query caching and background refresh avoid treating every render as a new network request.
- **Client-side persistence:** Saved preferences and locations do not need a server-side database.
- **Deployment:** Static export separates the application from a runtime Node.js service; weather requests are made to Open-Meteo from the browser.
- **Verification:** Unit and browser tests cover application behavior alongside linting, type checks, and builds.

## Local development

With Node.js and npm installed:

```bash
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Verification

```bash
npm run check
npm run test:e2e
```

The check script runs linting, TypeScript checking, unit tests, and the production build. Browser tests require the Playwright browser dependencies.

## Deployment

`npm run build` creates the static export in `out/`. Serve it at the root of its own hostname rather than assuming a portfolio subpath. No application database or runtime Node.js service is required to serve the export.

Historical host-specific release instructions remain in Git history; they describe the previous hosting environment and must not be treated as current configuration.

## Maintenance

The previous README recorded unresolved dependency-audit findings involving development-tool dependencies. Re-run the dependency audit and review any outstanding findings before approving a release; this documentation update is not a claim that those findings have been resolved.

Part of [Dominick Albano's independent engineering portfolio](https://dev-dominick.com).
