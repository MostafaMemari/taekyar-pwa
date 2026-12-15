# TaekYar

TaekYar is a Persian-first, RTL installable PWA for taekwondo clubs. It gives coaches, students, and administrators one place to manage clubs, class sessions, students, attendance, fees, and belts.

## Tech stack

- Next.js 16 App Router with React 19 and TypeScript
- Tailwind CSS v4 through the `@tailwindcss/turbopack` loader
- shadcn/ui primitives on Base UI
- SWR for server data, `nuqs` for URL state, Zustand for theme state
- React Hook Form with Zod for forms
- `ky` for API requests, Recharts for charts
- Serwist for the service worker and offline fallback

## Source structure

- `src/app` — App Router routes, layouts, `globals.css`, the web manifest, and the `/~offline` page.
- `src/features` — product code grouped by domain: `auth`, `coach`, `admin`, and `pwa`. Forms, hooks, API modules, and screens live with their feature.
- `src/components/ui` — shadcn/Base UI primitives.
- `src/components/shared` — shared app wrappers such as auth screens, pickers, steppers, and brand artwork.
- `src/lib` — domain-agnostic infrastructure: API/SWR helpers, theme, digits, Jalali dates, and utilities.
- `src/sw.ts` and `serwist.config.mts` — Serwist service worker source and build configuration.
- `public` — fonts, icons, and images.
- `design/reference` — static HTML design references.

## Getting started

Install dependencies:

```bash
npm ci
```

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts and validation

```bash
npm run dev         # Next.js dev server
npm run build       # next build + Serwist service worker build
npm start           # serve the production build
npm run lint        # Biome check (reports only, applies no fixes)
npm run guard:ui    # UI standards guard
npm run format      # Biome format --write
```

Additional validation commands:

```bash
npx next typegen
npx tsc --noEmit
```

No test runner is installed in this repository.

## Development notes

- **API:** the app calls the same-origin `/api/v1` API. In development, `next.config.ts` proxies `/api/v1/*` to `API_PROXY_TARGET` when that variable is set. Auth cookies are `SameSite=Lax`, so the API must stay same-site with the app.
- **Tailwind and theme:** Tailwind is wired through the Turbopack loader rule in `next.config.ts`, not PostCSS; there is no `tailwind.config.js`. Theme tokens live in `src/app/globals.css` and the theme registry lives in `src/lib/theme.ts`.
- **PWA:** `npm run build` generates `public/sw.js` through Serwist. The service worker is not built or registered in `next dev`.
- **Persian/RTL:** the UI is RTL and Persian-first. Copy uses regular spaces (no ZWNJ) and displays Persian digits while the model keeps Latin digits.
- **Conventions and docs:** see `AGENTS.md` for project conventions, `DESIGN.md` for the design direction, and `docs/README.md` for the active documents and the historical archive. The backend contract is `docs/coach-api.md`.
