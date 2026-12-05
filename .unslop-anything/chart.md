# Chart

Stack: Next.js 14.2 App Router, React 18, TypeScript, Tailwind CSS 3.4, Framer Motion 13 (LazyMotion async)
Platforms: web (responsive 375px, 768px, 1280px, 1920px; light-only)
Visits: on

## Top tasks
1. Check match fixtures by round and filter by club across 6 European competitions, starting on `/football`.
2. Check league standings and knockout cup brackets, starting on `/football/standings` and `/football/bracket`.
3. Inspect local EA Sports FC 26 / FC 27 Career Mode save files entirely client-side, starting on `/save-reader`.

## Users and context
Vietnamese football fans and EA FC Career Mode players reading match schedules on mobile or browsing dense squad/scout tables on desktop.

## Brand
- Color: light paper surface (`#F6FBFE` ice), thick dark ink borders (`#0A1428` ink, `#3A4A6B` soft, `#51607F` mute), logo blues (`#36538B` navy, `#2563C9` royal, `#4FC3D9` aqua, `#A6D4E3` sky), single warm accent (`#E89796` salmon for LIVE/NEW/Save Reader), semantic status/rating (`win`/`warn`/`lose`), pitch position rings (`pos.gk`/`df`/`mf`/`fw`).
- Type: `Baloo 2` display (`font-display`) and `Be Vietnam Pro` body (`font-sans`), loaded with Vietnamese subsets and `tabular-nums` for numbers.
- Keep: pop-art kawaii aesthetic (kitan.jp inspiration), thick 2px-4px `#0A1428` borders, hard offset shadows (`shadow-pop`, `shadow-pop-sm`), `.pop-halftone` card headers, Kame turtle mascot, Scute hexagonal matchday progress markers, compact 2-column round grid ("Sống mai tinh gọn").
- Style: none (custom brand design system documented in `docs/superpowers/specs/2026-10-02-pop-kawaii-redesign-design.md`).

## Accepted
- None yet beyond standard design system tokens verified by `npm run check:design`.

## Off limits
- Dark mode, `transition-colors`, `transition-all`, `backdrop-filter` behind dense stat tables, hardcoded fake stats, external player face scraping, and sending save files to any server.
