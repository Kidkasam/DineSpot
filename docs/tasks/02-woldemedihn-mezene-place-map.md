# Task Guide — Woldemedihn Mezene

- **Name & Student ID:** Woldemedihn Mezene (`Ugr/35559/16`)
- **Formal Role:** Documentation Specialist & Frontend Engineer
- **Workstream:** `Place` Module (Venues, Menus, Hours, Photos, Live *Open Now*) + Map UI + `README.md`
- **Git Branch:** `feature/place` *(branch from `develop`, PR back into `develop`)*
- **Repo:** https://github.com/Kidkasam/DineSpot
- **Requirements Owned:** **FR-05, FR-07, FR-08, NFR-07**, Objective **O2** (live schedule & venue display)

---

## 1. Core Responsibilities

1. **PostGIS & `Place` Database Schema (BCNF):**
   - Enable PostGIS extension (`SRID 4326`) and create `places`, `operating_hours`, `menu_sections`, `menu_items`, and `place_images`.
   - Maintain strict **BCNF**: `menu_items` references `menu_section_id` only (no redundant `place_id`).
   - Add unique `(place_id, day_of_week)` on `operating_hours` and **GiST index** on `places.location`.
2. **Venue Detail & Owner Management API:**
   - Public venue detail page endpoint by unique URL `slug` (hours, menus, photos, categories, distance if `lat`/`lng` passed, `is_open` status).
   - Protected owner CRUD: create/edit venue, 7-day operating hours, menu sections/items, and photo uploads via **Cloudinary** (`backend/app/Support/Storage/`).
3. **Real-Time UTC+3 *"Open Now"* Rule:**
   - Evaluate strictly in **`Africa/Addis_Ababa` (UTC+3)**.
   - Correctly handle: daytime shift (`open <= now < close`), overnight start (`open > close && now >= open`), overnight rollover from yesterday (`prev_open > prev_close && now < prev_close`), closed day, and missing hours (*display "Hours not listed" honestly*).
4. **Interactive Map UI (`Leaflet`):**
   - Build reusable `LeafletMap.jsx` using **Mapbox tiles** with automatic **CARTO fallback** if `VITE_MAPBOX_TOKEN` is missing or fails.
   - Display visible attribution: **`© OpenStreetMap contributors (ODbL 1.0)`**.
   - Sync map pins cleanly with search result cards and allow clicking a pin or dropping a search center pin.
5. **Venue Detail & Owner Pages + Main Documentation:**
   - Build Venue Detail Page, Menu list, Weekly Schedule, Photo Gallery, and Owner edit dashboard (responsive `360px–1440px`).
   - Keep `README.md` accurate with setup steps, env keys, Docker usage, and open-source/ODbL 1.0 credits.

---

## 2. Exact Backend Folders & Files

### `backend/app/Support/Storage/`
- `CloudinaryStorageService.php` *(handles image uploads & safe MIME/size validation; no local ephemeral disk storage)*

### `backend/app/Modules/Place/` *(all 11 subfolders + ServiceProvider)*
- `PlaceServiceProvider.php` *(binds `PlaceQueryInterface` → `PlaceQueryService`, loads routes & migrations)*
- `MODULE.md` *(already created)*
- `Database/Migrations/`:
  - `*_enable_postgis_extension.php` *(`CREATE EXTENSION IF NOT EXISTS postgis;`)*
  - `*_create_places_table.php` *(`id`, `user_id`, `name`, `slug` UNIQUE, `address`, `latitude`, `longitude`, `location GEOGRAPHY(POINT,4326)` + **GiST index**, `phone`, `website`, `is_active`, `is_verified`, `source_external_id`, timestamps — note: claim columns added separately by **Frezer**)*
  - `*_create_operating_hours_table.php` *(`id`, `place_id`, `day_of_week` `0..6`, `opens_at`, `closes_at`, `is_closed`, UNIQUE `place_id`+`day_of_week`)*
  - `*_create_menu_sections_table.php` *(`id`, `place_id`, `name`, `display_order`)*
  - `*_create_menu_items_table.php` *(`id`, `menu_section_id`, `name`, `price DEC(8,2)`, `description`, `image_url`, `is_available`)*
  - `*_create_place_images_table.php` *(`id`, `place_id`, `image_url`, `is_cover`, `display_order`)*
- `Models/`:
  - `Place.php` *(includes `scopeWithinRadius` & `scopeWithDistanceTo` with **bound parameters only**)*
  - `OperatingHour.php` *(includes `isOvernight()` helper)*
  - `MenuSection.php`
  - `MenuItem.php`
  - `PlaceImage.php`
- `Contracts/`:
  - `PlaceQueryInterface.php`
- `DTOs/`:
  - `CreatePlaceDTO.php`
  - `UpdatePlaceDTO.php`
- `Actions/`:
  - `GetPlaceDetailAction.php`
  - `CreatePlaceAction.php` *(auto-generates unique slug + computes `location` via bound `ST_MakePoint`)*
  - `UpdatePlaceAction.php` *(invalidates search cache via Bilal's cache service)*
  - `UpdateOperatingHoursAction.php`
  - `CheckIsOpenNowAction.php` *(UTC+3 overnight rule, `O(1)` lookup on today + yesterday rows)*
  - `CreateMenuSectionAction.php`
  - `CreateMenuItemAction.php`
  - `UpdateMenuItemAction.php`
  - `UploadPlaceImageAction.php`
- `Services/`:
  - `PlaceQueryService.php`
  - *(Note: OSM import services in this folder belong to **Bilal** — do not edit them.)*
- `Policies/`:
  - `PlacePolicy.php` *(owner of venue or admin only)*
  - `MenuItemPolicy.php`
- `Requests/`:
  - `StorePlaceRequest.php`
  - `UpdatePlaceRequest.php`
  - `UpdateHoursRequest.php`
  - `StoreMenuSectionRequest.php`
  - `StoreMenuItemRequest.php`
  - `UpdateMenuItemRequest.php`
  - `UploadPlaceImageRequest.php` *(restrict image MIME types & max file size)*
- `Resources/`:
  - `PlaceDetailResource.php` *(NEVER expose `verification_doc_ref`!)*
  - `PlaceSummaryResource.php`
  - `OperatingHourResource.php`
  - `MenuSectionResource.php`
  - `MenuItemResource.php`
  - `PlaceImageResource.php`
- `Controllers/`:
  - `PlaceController.php` *(public detail by slug)*
  - `OwnerPlaceController.php` *(create/update venue)*
  - `OperatingHourController.php`
  - `MenuController.php`
  - `PlaceImageController.php`
- `Routes/`:
  - `api.php` *(claims routes added by Frezer in separate route group/file)*

---

## 3. Exact Frontend Folders & Files (`frontend/src/`)

- `shared/map/`:
  - `LeafletMap.jsx` *(Mapbox tile layer + CARTO fallback + visible `"© OpenStreetMap contributors (ODbL 1.0)"` attribution + clickable pins + pin-drop support)*
- `shared/utils/`:
  - `formatHours.js` *(renders `Africa/Addis_Ababa` times cleanly & `"Hours not listed"` when empty)*
- `modules/places/`:
  - `api/placesApi.js`
  - `components/PlaceHero.jsx`
  - `components/PlaceLocation.jsx` *(embedded mini map + coordinates/address)*
  - `components/WeeklySchedule.jsx` *(highlights today in UTC+3 + live Open/Closed badge)*
  - `components/MenuList.jsx` *(grouped by `menu_sections`, shows prices & availability)*
  - `components/PlaceGallery.jsx`
  - `pages/PlaceDetailPage.jsx`
  - `pages/OwnerDashboardPage.jsx` *(edit details, 7-day hours, menu items, upload photos)*

### Docs Owned
- `README.md` *(setup, Docker, env vars, architecture summary, team table, ODbL 1.0 attribution)*

---

## 4. API Endpoints Owned

| Method | Path | Auth | Notes |
|---|---|---|---|
| `GET` | `/api/v1/places/{slug}` | Public | Full detail, hours, menus, photos, `is_open` |
| `POST` | `/api/v1/places` | Owner / Admin | Create venue + `location` |
| `PUT` | `/api/v1/places/{slug}` | Owner (own) / Admin | `HTTP 403` if another user's place |
| `PUT` | `/api/v1/places/{slug}/hours` | Owner (own) / Admin | Upsert 7-day schedule |
| `POST` | `/api/v1/places/{slug}/menu-sections` | Owner (own) / Admin | Create menu section |
| `POST` | `/api/v1/places/{slug}/menu-items` | Owner (own) / Admin | Create menu item |
| `POST` | `/api/v1/places/{slug}/images` | Owner (own) / Admin | Upload to Cloudinary |

---

## 5. Boundaries (Do NOT Edit)

- Claim files inside `Place/` (`add_claim_fields_to_places_table.php`, `SubmitClaimAction`, `ApproveOrRejectClaimAction`, `ClaimController`, `AdminClaimController`, `ClaimPolicy`, `ClaimResource`, claim requests) → **Frezer**
- OSM import files inside `Place/Services/` → **Bilal**
- `Discovery/`, `Identity/`, `Review/`, `tests/`, `docs/benchmarks/` → respective owners

---

## 6. Key Technical Rules

- **Never use string interpolation in SQL** when writing `places.location` — always use parameterized `ST_SetSRID(ST_MakePoint(?, ?), 4326)::geography`.
- Keep `day_of_week` convention documented and consistent (`0 = Sunday .. 6 = Saturday` or ISO `1..7`) so **Bilal's** parser and **Mitiku's** tests match!
- **Never fabricate missing hours** — display `"Hours not listed"` if a venue has no hours.
- Verify responsive layouts at **360px**, **768px**, and **1440px**.

---

## 7. Git Commands

```bash
git clone https://github.com/Kidkasam/DineSpot.git
cd DineSpot
git checkout develop
git pull origin develop
git checkout -b feature/place
# ...work in small commits...
git add <your-files>
git commit -m "Build Place module API, overnight Open Now logic, and Leaflet map"
git push -u origin feature/place
```
Then open a Pull Request: **`feature/place` → `develop`**.

---

## 8. Done When Checklist

- [ ] Migrations run cleanly with PostGIS enabled, GiST index created, and BCNF keys enforced.
- [ ] `CheckIsOpenNowAction` handles daytime, overnight (`18:00–02:00`), closed day, and missing hours in `Africa/Addis_Ababa` (UTC+3).
- [ ] Owners can edit *only* their own venues (`HTTP 403` otherwise); edits trigger cache flush.
- [ ] `LeafletMap.jsx` falls back cleanly to CARTO tiles and displays ODbL 1.0 credit.
- [ ] `PlaceDetailPage.jsx`, menu list, and schedule render cleanly on mobile and desktop.
- [ ] `README.md` lets a new reviewer set up the app from scratch.

## 9. Demo Video Talking Points (Week 8 & Week 14)

1. Why **BCNF** separates `menu_sections` → `menu_items` and `operating_hours` with unique `(place_id, day_of_week)`.
2. How the **UTC+3 overnight *"Open Now"*** formula avoids bugs after midnight.
3. Live demo of the **Leaflet map** (with Mapbox/CARTO fallback + ODbL credit), venue page, menu, and owner editing.
