# Changelog

## 2026-07-11

### Added

- Added code-drawn cute dashboard SVG icons for dashboard cards, landing preview, and login preview.
- Added self-drawing loading screen animation for route transitions.
- Added automatic pending cart refresh on `/items/pending` so another device can see new pending shopping rows without manually reloading.
- Added visible pending cart sync status, last-updated time, and manual refresh button.

### Changed

- Rebalanced the protected dashboard layout with a compact action strip, tighter summary cards, and a more stable desktop two-column layout.
- Updated landing and login preview visuals to use the same dashboard icon language.
- Improved pending cart mutation flow so delete and checkout actions refresh from the server after completing.
- Tuned pending cart auto-refresh to poll every 10 seconds when items exist, every 30 seconds when empty, and stop while the page is hidden.

## 2026-07-10

### Added

- Added Supabase-backed `shopping_cart_items` for cross-device pending shopping carts.
- Added `/api/shopping-cart` CRUD route and `/api/shopping-cart/checkout` promotion route.
- Added `/items/pending` for reviewing pending shopping items and totals before saving.

### Changed

- `/items/cart` now writes pending shopping rows to Supabase instead of local browser storage.
- Checkout now promotes pending cart rows into `items` and clears the temporary cart rows.

## 2026-07-08

### Added

- Added `@supabase/supabase-js`.
- Added `cloudinary`.
- Added `DATA_BACKEND` mode control with `auto`, `supabase`, `google`, and `mock`.
- Added `IMAGE_BACKEND` mode control with `auto`, `cloudinary`, `supabase`, `google`, and `mock`.
- Added Supabase server-side client setup.
- Added Cloudinary server-side upload helper for item images.
- Added Supabase CRUD helpers for production data routes.
- Added Supabase mappers for converting app `camelCase` records to database `snake_case` rows.
- Added Supabase Storage upload helper for item images.
- Added Supabase env examples to `.env.example`.
- Added Supabase schema migration SQL.
- Added Supabase API grant migration SQL for `service_role`.
- Added this changelog.
- Added `HANDOFF.md` for future developers or agents.

### Changed

- API routes now prefer Supabase when configured:

  ```txt
  Supabase -> Google Apps Script -> mock data
  ```

- Production can now use `DATA_BACKEND=supabase` to prevent accidental fallback to mock data.
- `/api/items`, `/api/notes`, `/api/expenses`, `/api/bills`, `/api/running`, and `/api/workouts` are wired to Supabase tables.
- `/api/dashboard` reads Supabase data when Supabase is configured.
- `/api/uploads` uploads item images to Cloudinary when `IMAGE_BACKEND=cloudinary`.
- `/api/uploads` can still fall back to Supabase Storage, Google Drive, or mock when configured that way.
- README now documents Supabase as the production backend and Google Apps Script as fallback / legacy.
- README and HANDOFF now document the Supabase permission fix when PostgREST returns `permission denied for table items`.
- HANDOFF now records that local direct DB grant attempts were blocked by unavailable DB host / pooler tenant and unavailable Chrome automation.
- Confirmed Supabase `service_role` can read all production tables after the grant migration was run.
- Cleared sample mock records before production deploy.
- Protected pages now initialize empty and load real records from Supabase.
- Dashboard now reads real Supabase data and shows empty states instead of hardcoded sample items and bills.
- Production defaults now prefer Supabase for data and Cloudinary for item images.

### Notes

- The current Supabase schema does not yet persist these TypeScript fields:

  ```txt
  notes.type
  notes.remindAt
  running.pace
  workouts.dayOfWeek
  bills.attachmentFileId
  bills.attachmentUrl
  ```

- The mapper intentionally omits those missing columns so the current Supabase tables work without additional migrations.
- `SUPABASE_SERVICE_ROLE_KEY` is server-only and must never be exposed in client components.
