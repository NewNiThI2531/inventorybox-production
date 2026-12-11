# InventoryBox

InventoryBox is a personal dashboard web application for managing daily-use items, notes, expenses, and monthly bills in one place.

This project is both a real personal-use app and a portfolio project.

## Tech Stack

- Next.js 16 App Router
- TypeScript
- Tailwind CSS
- Lucide React icons
- Vercel
- Supabase Database
- Cloudinary image storage / CDN
- Google Apps Script Web App
- Google Sheet / Google Drive fallback connector

## Current Direction

The app is moving to Supabase for production use.

Production storage:

- Supabase Postgres: text data for items, notes, expenses, bills, running records, and workouts
- Cloudinary: item images only
- Google Sheet / Drive connector remains available as a fallback or legacy option
- Simple password login for personal use

## Current Status

Completed so far:

- Public landing page at `/`
- Login page at `/login`
- Simple password login with `.env.local`
- Protected routes through `src/proxy.ts`
- Logout API route
- Dashboard page at `/dashboard`
- Responsive login UI for mobile and desktop
- Responsive dashboard UI with mock data
- Items page at `/items` with mock data, summary cards, add/edit item modal, delete action, barcode field, image preview, star rating, package/size fields, category donut chart, a separate shopping list page, and a temporary today cart page
- Bills page at `/bills` with mock data, summary cards, add bill form, and paid/unpaid status toggle
- Notes page at `/notes` with mock notes, tasks, due date/time, in-days scheduling, to-do done toggle, and filters
- Running page at `/running` with mock run records, yearly/monthly/daily drilldown, left yearly dashboard, run type, zone, pace, monthly distance chart, add run form, and mock image import
- Workouts page at `/workouts` with mock weekly schedule, add workout form, summary cards, and planned/done/skipped status controls
- Expenses page at `/expenses` with mock expense records, add expense form, category/month filters, monthly summary, category totals, and receipt image auto-fill without storing the image
- Placeholder pages for:
  - `/settings`
- Tailwind global setup through `src/app/globals.css`
- Root App Router layout through `src/app/layout.tsx`
- Mobile dev access configured in `next.config.ts`
- Basic Thai/English language system with a language cookie, `TH/EN` toggle, and shared dictionaries
- API routes for items, notes, expenses, bills, running, workouts, uploads, and dashboard
- Supabase server-side connector for production CRUD
- Cloudinary server-side connector for item image uploads
- Google Apps Script connector prepared for Google Sheet / Drive production sync
- Lucide icons added to dashboard summary cards, quick links, login, logout, settings, and back navigation

## Environment Variables

Create `.env.local` locally:

```env
APP_PASSWORD="your-personal-password"
AUTH_COOKIE_NAME=inventorybox_auth
DATA_BACKEND=auto
IMAGE_BACKEND=auto
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
SUPABASE_ITEM_IMAGES_BUCKET=item-images
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
CLOUDINARY_UPLOAD_FOLDER=inventorybox/items
GOOGLE_SHEET_ID=
GOOGLE_DRIVE_FOLDER_ID=
GOOGLE_APPS_SCRIPT_URL=
GOOGLE_APPS_SCRIPT_SECRET=
```

Notes:

- `.env.local` must not be committed to GitHub.
- Put real values in Vercel Environment Variables before deploy.
- `APP_PASSWORD` should be wrapped in quotes if it contains special characters.
- `DATA_BACKEND` controls which backend the API routes use.
- Use `DATA_BACKEND=supabase` for production to prevent accidental mock fallback.
- `IMAGE_BACKEND` controls where item images are uploaded.
- Use `IMAGE_BACKEND=cloudinary` for production image uploads.
- `SUPABASE_SERVICE_ROLE_KEY` is server-only. Never expose it in browser code.
- `CLOUDINARY_API_SECRET` is server-only. Never expose it in browser code.
- `NEXT_PUBLIC_SUPABASE_URL` is used by server-side API routes and can be public.
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` is reserved for future Supabase client/Auth usage.
- When Supabase env values are present, API routes use Supabase first.
- With `DATA_BACKEND=auto`, if Supabase env values are missing, API routes fall back to Google Apps Script if configured, then mock data.
- `GOOGLE_APPS_SCRIPT_URL` is the deployed Google Apps Script Web App URL.
- `GOOGLE_APPS_SCRIPT_SECRET` must match the `SCRIPT_SECRET` value in Google Apps Script project properties.
- `GOOGLE_SHEET_ID` and `GOOGLE_DRIVE_FOLDER_ID` are kept for legacy local reference, but Apps Script also needs them in Script Properties.

## Supabase Production Setup

Create these Supabase tables:

```txt
items
notes
expenses
bills
running_records
workouts
```

The SQL files for the production schema and API permissions are in:

```txt
supabase/migrations/202607080001_inventorybox_schema.sql
supabase/migrations/202607080002_inventorybox_api_grants.sql
```

Run them in Supabase SQL Editor in this order, or apply them with Supabase CLI after linking the project.

If the app returns this error:

```txt
permission denied for table items
```

Run the grant migration:

```txt
supabase/migrations/202607080002_inventorybox_api_grants.sql
```

The app uses `SUPABASE_SERVICE_ROLE_KEY` only inside Next.js API routes, so the required table grants are for `service_role`.
Do not grant public browser access to `anon` unless the auth model changes later.

If using Supabase Storage as image fallback, create this Storage bucket:

```txt
item-images
```

The app writes to Supabase only from Next.js API routes using `SUPABASE_SERVICE_ROLE_KEY`.
Do not use the service role key in client components.

Current database naming uses `snake_case`, while TypeScript uses `camelCase`.
Mapping is handled in:

```txt
src/lib/supabase/mappers.ts
```

Important mappings:

```txt
unitsPerPack    -> units_per_pack
packUnit        -> pack_unit
sizeValue       -> size_value
sizeUnit        -> size_unit
paidPrice       -> paid_price
priceNote       -> price_note
imageUrl        -> image_url
imageFileId     -> image_file_id
paymentMethod   -> payment_method
dueDate         -> due_date
runType         -> run_type
distanceKm      -> distance_km
durationMinutes -> duration_minutes
workoutType     -> workout_type
```

Backend selection order when `DATA_BACKEND=auto`:

```txt
Supabase configured -> Google Apps Script configured -> mock data
```

Available `DATA_BACKEND` values:

```txt
auto
supabase
google
mock
```

Recommended production value:

```env
DATA_BACKEND=supabase
```

With `DATA_BACKEND=supabase`, API routes return an error if Supabase env values are missing. This prevents production from silently falling back to mock data.

## Cloudinary Image Setup

Cloudinary is the recommended production image backend.

The app uploads images server-side from:

```txt
src/app/api/uploads/route.ts
```

The upload helper is:

```txt
src/lib/cloudinary/upload.ts
```

Recommended production value:

```env
IMAGE_BACKEND=cloudinary
```

Available `IMAGE_BACKEND` values:

```txt
auto
cloudinary
supabase
google
mock
```

Image backend selection order when `IMAGE_BACKEND=auto`:

```txt
Cloudinary configured -> Supabase Storage configured -> Google Drive configured -> mock
```

For each uploaded item image, the app stores Cloudinary values in the existing `items` columns:

```txt
Cloudinary secure_url -> items.image_url
Cloudinary public_id  -> items.image_file_id
```

This keeps the current Supabase table compatible without a migration.

Required Cloudinary values:

```env
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
CLOUDINARY_UPLOAD_FOLDER=inventorybox/items
```

Cloudinary server-side uploads use `api_key` and `api_secret`; keep `CLOUDINARY_API_SECRET` private.

Current Supabase schema intentionally stores only columns that exist in the first production tables.
Some TypeScript-only fields are not persisted yet:

```txt
notes.type
notes.remindAt
running.pace
workouts.dayOfWeek
bills.attachmentFileId
bills.attachmentUrl
```

Add migration columns later if those fields need to be stored.

## Google Sheet / Drive Production Setup

This is now a fallback / legacy option. Supabase is the recommended production backend.

The Next.js app calls a Google Apps Script Web App. Apps Script writes to your Google Sheet and uploads files to your Google Drive using your main Google account.

Recommended Google Drive structure:

```txt
InventoryBox/
  database/
    InventoryBox
  uploads/
```

Use the Google Sheet file inside `database` as the database. Use the `uploads` folder for item images only.

Google Sheet tabs used by the app:

```txt
items
notes
expenses
bills
running
workouts
```

The Apps Script can create missing tabs and header rows automatically when the app first calls each API.

Setup steps:

1. Open the Google Sheet.
2. Go to `Extensions` > `Apps Script`.
3. Paste the code from `google-apps-script/Code.gs`.
4. Open Apps Script `Project Settings`.
5. Add Script Properties:

```txt
SHEET_ID=your_google_sheet_id
DRIVE_FOLDER_ID=your_uploads_folder_id
SCRIPT_SECRET=your_long_random_secret
```

6. Deploy with `Deploy` > `New deployment`.
7. Select type `Web app`.
8. Set `Execute as` to `Me`.
9. Set `Who has access` to `Anyone with the link`.
10. Copy the Web App URL into `.env.local` and Vercel as `GOOGLE_APPS_SCRIPT_URL`.
11. Put the same `SCRIPT_SECRET` value into `.env.local` and Vercel as `GOOGLE_APPS_SCRIPT_SECRET`.

Example:

```env
GOOGLE_APPS_SCRIPT_URL="https://script.google.com/macros/s/xxxxx/exec"
GOOGLE_APPS_SCRIPT_SECRET="use-a-long-random-secret"
```

Because the Web App URL is public by link, keep `GOOGLE_APPS_SCRIPT_SECRET` private. Do not commit it.

## How To Run Locally

Install dependencies:

```bash
npm install
```

Run on the current computer:

```bash
npm run dev
```

Open:

```txt
http://localhost:3000
```

Run for mobile testing on the same Wi-Fi:

```bash
npm run dev -- -H 0.0.0.0
```

Then open the network URL shown by Next.js, for example:

```txt
http://172.20.10.5:3000
```

## Current Project Structure

```txt
src/
  app/
    globals.css
    layout.tsx
    page.tsx
    login/
      page.tsx
    dashboard/
      page.tsx
    items/
      page.tsx
      shopping/
        page.tsx
      cart/
        page.tsx
    notes/
      page.tsx
    expenses/
      page.tsx
    bills/
      page.tsx
    running/
      page.tsx
    workouts/
      page.tsx
    settings/
      page.tsx
    api/
      login/
        route.ts
      logout/
        route.ts
      items/
        route.ts
      notes/
        route.ts
      expenses/
        route.ts
      bills/
        route.ts
      dashboard/
        route.ts
      running/
        route.ts
      workouts/
        route.ts
      uploads/
        route.ts

  components/
    auth/
      login-form.tsx
      login-preview-panel.tsx
      mobile-login-header.tsx
    dashboard/
      logout-button.tsx
    items/
      items-manager.tsx
      items-cart-page.tsx
      shopping-list-page.tsx
    bills/
      bills-manager.tsx
    notes/
      notes-manager.tsx
    expenses/
      expenses-manager.tsx
    running/
      running-manager.tsx
    workouts/
      workouts-manager.tsx

  data/
    mock-items.ts
    mock-bills.ts
    mock-notes.ts
    mock-expenses.ts
    mock-running.ts
    mock-workouts.ts

  types/
    item.ts
    note.ts
    expense.ts
    bill.ts
    running.ts
    workout.ts

  proxy.ts

google-apps-script/
  Code.gs
```

## What Works Now

- User can open `/login`.
- User can switch language between Thai and English on `/login` and `/dashboard`.
- User can login with `APP_PASSWORD`.
- Auth cookie is set after login.
- Protected pages redirect to `/login` when not authenticated.
- Dashboard loads after login.
- Logout clears the auth cookie and returns to `/login`.
- `/items` shows item records from Supabase when configured, otherwise Google fallback or mock data.
- `/items` can add/edit/delete items through a modal/action buttons and upload item images to Cloudinary when configured.
- `/items` includes mock barcode scan, image preview, mock image auto-fill, star rating, package/size tracking, and a donut chart by category.
- `/items` links to `/items/shopping` for a focused shopping list view.
- `/items/shopping` shows item images/placeholders and category filters, including All.
- `/items/cart` provides a Supabase-backed pending shopping cart for buying multiple items across devices: add-to-cart first, remove items before saving, see live total price, then save all items only after checkout.
- `/items/pending` shows only pending shopping rows from `shopping_cart_items`, with delete actions and a total before checkout.
- `/api/shopping-cart/checkout` promotes pending cart rows into `items` and clears the pending cart.
- Item records added in `/items` are saved through the same API backend selector; shopping list reads from the same API.
- `/bills` shows monthly bills, can add bills, and can toggle paid/unpaid status.
- `/notes` shows notes and tasks, can add records, can set due date/time or due in days, and can toggle tasks done.
- `/expenses` shows expense records, can add expenses, can filter by month/category, and can use receipt images to help fill data without storing the image.
- `/running` shows run records, can add runs, use running screenshots to help fill distance/time/pace/zone without storing the image, and calculates yearly/monthly/daily summaries.
- `/running` supports run type such as easy, long, tempo, interval, recovery, and race.
- `/running` stores core running fields: zone, distance, duration, pace, route, note, and optional image preview.
- `/running` includes a mock image import flow for later OCR/AI extraction from running screenshots. The screenshot is not persisted.
- `/workouts` shows a weekly workout schedule, can add workouts, and can switch status between planned/done/skipped.
- `/settings` no longer crashes because it has a default React component.
- If Supabase env values are present, API routes read/write Supabase.
- If Supabase env values are missing but Google Apps Script is configured, API routes read/write Google Sheet / Drive.
- If neither production backend is configured, API routes fall back to mock data so local UI development still works.

## Next Steps

Recommended order:

1. Add Supabase values to `.env.local`.
2. Test adding records locally and confirm rows appear in Supabase tables.
3. Test uploading item images and confirm files appear in Cloudinary Media Library under `inventorybox/items`.
4. Test edit/delete flows across items, notes, expenses, bills, running, and workouts.
5. Add the same Supabase environment variables in Vercel.
6. Deploy to Vercel.
7. Add shared dashboard layout/navigation for protected pages.
8. Continue moving hard-coded UI text into `src/i18n/dictionaries.ts`.
9. Replace mock receipt/running image import with real OCR/AI extraction without storing those images.

## Google Drive / Sheet Plan

Recommended Google Drive structure:

```txt
InventoryBox
├── database
│   └── InventoryBox Database
│       ├── tab: items
│       ├── tab: notes
│       ├── tab: expenses
│       ├── tab: bills
│       ├── tab: workouts
│       └── tab: running
└── uploads
```

Recommended sheet tabs:

```txt
items
notes
expenses
bills
workouts
running
```

Recommended `items` tab columns:

```txt
id
name
category
quantity
unit
unitsPerPack
packUnit
sizeValue
sizeUnit
price
paidPrice
priceNote
rating
status
note
barcode
imageUrl
imageFileId
created_at
updated_at
```

Example for water: 1 pack, 6 bottles, 1.5 L each:

```txt
quantity=1
unit=pack
unitsPerPack=6
packUnit=bottle
sizeValue=1.5
sizeUnit=L
```

Recommended `expenses` tab columns:

```txt
id
date
title
amount
category
paymentMethod
merchant
note
created_at
updated_at
```

Recommended `running` tab columns:

```txt
id
date
title
runType
distanceKm
durationMinutes
pace
zone
route
note
created_at
updated_at
```

The current production direction is Supabase for text data and Cloudinary for item images. Google Sheet / Drive remains as a fallback connector. Receipt images and running screenshots are used only for auto-fill/extraction and should not be persisted.

## Vendor Setup Checklist

### Vercel

Vercel runs the Next.js app.

Add these Environment Variables in the Vercel project:

```env
APP_PASSWORD=
AUTH_COOKIE_NAME=inventorybox_auth
DATA_BACKEND=supabase
IMAGE_BACKEND=cloudinary
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
CLOUDINARY_UPLOAD_FOLDER=inventorybox/items
```

After changing Vercel Environment Variables, redeploy the project.

### Supabase

Supabase stores text data only.

Required tables:

```txt
items
notes
expenses
bills
running_records
workouts
```

Required values:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
```

Get the URL and keys from the Supabase project API settings.

### Cloudinary

Cloudinary stores item images only.

Required values:

```env
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
CLOUDINARY_UPLOAD_FOLDER=inventorybox/items
```

Get these from the Cloudinary dashboard API keys section. Uploaded item images should appear in the Media Library folder:

```txt
inventorybox/items
```

## Verification

Last checked:

```bash
npm run lint
npm run build
```

Status: passing.
