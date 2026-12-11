# InventoryBox Handoff

Last updated: 2026-07-11

## Current State

InventoryBox is a Next.js 16 App Router app for personal inventory, notes, expenses, bills, running records, and workouts.

The app currently supports:

- Simple password login using `APP_PASSWORD`
- Protected routes through `src/proxy.ts`
- Public landing page, login, dashboard, items, shopping cart, shopping list, notes, expenses, bills, running, workouts, and settings pages
- Thai/English language toggle
- Light/dark theme toggle
- Mock data fallback for local UI work
- Supabase production connector for text data
- Cloudinary production connector for item images
- Google Apps Script / Google Sheet / Google Drive fallback connector
- Cross-device pending shopping cart through Supabase `shopping_cart_items`
- Near real-time pending cart review through API polling on `/items/pending`
- Code-drawn cute dashboard SVG icons shared by landing, login preview, and dashboard UI
- Self-drawing route loading screen animation

Production cleanup:

- Mock data arrays are empty.
- Protected pages no longer initialize with sample records.
- Dashboard reads real Supabase data and shows empty states when tables are empty.
- Production defaults are `DATA_BACKEND=supabase` and `IMAGE_BACKEND=cloudinary` when env values are not explicitly set.

## Production Backend Direction

Use Supabase for production.
Use Cloudinary for production item images.

Backend priority when `DATA_BACKEND=auto`:

```txt
Supabase configured -> Google Apps Script configured -> mock data
```

Supabase is considered configured when these env values exist:

```env
DATA_BACKEND=supabase
NEXT_PUBLIC_SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
```

`SUPABASE_SERVICE_ROLE_KEY` must only be used in server-side code.

## Required Supabase Tables

The user already created these tables:

```txt
items
shopping_cart_items
notes
expenses
bills
running_records
workouts
```

Schema and API grant migrations are now stored in:

```txt
supabase/migrations/202607080001_inventorybox_schema.sql
supabase/migrations/202607080002_inventorybox_api_grants.sql
supabase/migrations/202607100001_shopping_cart_items.sql
```

`shopping_cart_items` is used only for in-progress shopping. The `/items/cart` page inserts pending rows there, `/items/pending` reads and deletes pending rows, and `/api/shopping-cart/checkout` promotes all pending rows into `items` before clearing the cart.

`/items/pending` now polls `/api/shopping-cart` only while the page is open and visible. It refreshes every 10 seconds when pending items exist and every 30 seconds while empty so another device, such as an iPad, can still detect the first pending item without constant backend traffic. It intentionally uses backend API polling instead of direct Supabase Realtime so the browser does not need direct table access or a separate public RLS policy.

Earlier Supabase connection check found the tables, but API access failed with:

```txt
permission denied for table items
```

Fix:

1. Open Supabase SQL Editor.
2. Run `supabase/migrations/202607080002_inventorybox_api_grants.sql`.
3. Re-test the app API.

CLI note:

```bash
npx supabase login
npx supabase link --project-ref <project-ref>
npx supabase db push
```

The CLI is initialized locally, but linking failed because the Supabase CLI is not logged in yet. A Supabase personal access token is required for CLI login; the project service role key is not a CLI login token.

Attempted direct database grant from local machine:

```txt
direct database host: DNS not found
pooler host: tenant/user not found
Chrome automation: unavailable in current Codex session
```

The grant migration was run successfully in Supabase SQL Editor.

Latest table access check:

```txt
items: ok
notes: ok
expenses: ok
bills: ok
running_records: ok
workouts: ok
```

Item images are the only images persisted. Expense receipts and running screenshots are only for auto-fill/extraction and should not be stored.

Recommended image backend:

```env
IMAGE_BACKEND=cloudinary
```

Cloudinary stores:

```txt
secure_url -> items.image_url
public_id  -> items.image_file_id
```

## Important Files

Supabase:

```txt
src/lib/supabase/config.ts
src/lib/supabase/server.ts
src/lib/supabase/records.ts
src/lib/supabase/mappers.ts
src/lib/supabase/storage.ts
```

Cloudinary:

```txt
src/lib/api/image-backend.ts
src/lib/cloudinary/config.ts
src/lib/cloudinary/upload.ts
```

Generic API backend selector:

```txt
src/lib/api/resource-route.ts
```

API routes:

```txt
src/app/api/items/route.ts
src/app/api/notes/route.ts
src/app/api/expenses/route.ts
src/app/api/bills/route.ts
src/app/api/running/route.ts
src/app/api/workouts/route.ts
src/app/api/dashboard/route.ts
src/app/api/uploads/route.ts
```

## Data Mapping

The app uses TypeScript `camelCase`, while Supabase uses SQL `snake_case`.

Mapping lives in:

```txt
src/lib/supabase/mappers.ts
```

Examples:

```txt
paidPrice       -> paid_price
unitsPerPack    -> units_per_pack
sizeValue       -> size_value
paymentMethod   -> payment_method
dueDate         -> due_date
runType         -> run_type
distanceKm      -> distance_km
durationMinutes -> duration_minutes
```

## Known Schema Gaps

The first Supabase schema does not include every TypeScript field yet.

Currently not persisted:

```txt
notes.type
notes.remindAt
running.pace
workouts.dayOfWeek
bills.attachmentFileId
bills.attachmentUrl
```

The current mapper avoids sending these missing fields to Supabase, so CRUD should work with the existing tables.

If those fields need production persistence, add SQL migration columns and update `src/lib/supabase/mappers.ts`.

## Environment Variables

Local `.env.local` should include:

```env
APP_PASSWORD="your-password"
AUTH_COOKIE_NAME=inventorybox_auth
DATA_BACKEND=supabase
IMAGE_BACKEND=cloudinary
NEXT_PUBLIC_SUPABASE_URL="https://xxxxx.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="optional-for-now"
SUPABASE_SERVICE_ROLE_KEY="server-only-key"
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
CLOUDINARY_UPLOAD_FOLDER=inventorybox/items
```

Google fallback env values are optional:

```env
GOOGLE_SHEET_ID=
GOOGLE_DRIVE_FOLDER_ID=
GOOGLE_APPS_SCRIPT_URL=
GOOGLE_APPS_SCRIPT_SECRET=
```

## Verification

Run:

```bash
npm run lint
npm run build
```

Current status after Supabase integration:

```txt
build: passing
lint: passing
Supabase env: present locally
Supabase table check: passing for all production tables
Mock sample records: cleared
```

## Recommended Next Steps

1. Put Supabase env values into `.env.local`.
2. Set `DATA_BACKEND=supabase` locally.
3. Run `npm run dev`.
4. Login locally.
5. Add an item from `/items`.
6. Confirm the new row appears in Supabase `items`.
7. Upload an item image and confirm the file appears in Cloudinary folder `inventorybox/items`.
8. Test notes, expenses, bills, running, and workouts create/update/delete flows.
9. Add the same env values in Vercel.
10. Deploy the production Supabase-backed app to Vercel.
