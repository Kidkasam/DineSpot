# Place Module

- **Owner:** Woldemedihn Mezene (`feature/place`) — with **Frezer Getachew** owning claim files (`FR-09`) and **Bilal Usman** owning OSM import services
- **Requirements:** FR-05, FR-07 – FR-09
- **Responsibilities:**
  - Venue detail page API by unique URL slug
  - Verified owner management (venue details, 7-day operating hours, menu sections/items, Cloudinary photos via `app/Support/Storage/`)
  - Real-time UTC+3 (`Africa/Addis_Ababa`) *Open Now* check (including overnight shifts)
  - Ownership claims & transactional admin review (Frezer)
  - OSM fetcher, validator, deduplicator, parser & batch upserter in `Services/` (Bilal)
- **Structure:** `PlaceServiceProvider.php`, `Actions/`, `Contracts/`, `Controllers/`, `Database/Migrations/`, `DTOs/`, `Models/`, `Policies/`, `Requests/`, `Resources/`, `Routes/`, `Services/`
- **Shared Contract:** See `docs/API_CONTRACT.md` and `docs/DB_SCHEMA.md`.

## Endpoints (`/api/v1`)

| Method | Path | Auth | Notes |
|---|---|---|---|
| `GET` | `/places/{slug}` | Public | Hours, menu, photos, categories, `is_open` / `open_status`; `?lat=&lng=` adds `distance_km` |
| `POST` | `/places` | Owner / Admin role | Creates the venue with a unique slug + `location` |
| `PUT` | `/places/{slug}` | Owner (own) / Admin | Partial update; `latitude` and `longitude` must be sent together; slug never changes |
| `PUT` | `/places/{slug}/hours` | Owner (own) / Admin | Exactly 7 entries: `{day_of_week, is_closed, opens_at "HH:MM", closes_at "HH:MM"}` |
| `POST` | `/places/{slug}/menu-sections` | Owner (own) / Admin | `{name, display_order?}` |
| `POST` | `/places/{slug}/menu-items` | Owner (own) / Admin | `{menu_section_id, name, price, description?, image_url?, is_available?}` |
| `PUT` | `/places/{slug}/menu-items/{id}` | Owner (own) / Admin | Item must belong to the place in the URL (404 otherwise) |
| `POST` | `/places/{slug}/images` | Owner (own) / Admin | Multipart `image` (JPEG/PNG/WebP, max 5 MB), `is_cover` (`1`/`0`), `display_order?` |

Owners editing another user's venue get **HTTP 403** (checked before validation).
Cloudinary outages return **HTTP 502**; file problems return **HTTP 422**.

## Conventions (shared with the OSM parser and the test suite)

- **`day_of_week`: `0 = Sunday, 1 = Monday … 6 = Saturday`** (same as Carbon `dayOfWeek` and JS `Date#getDay()`; enforced by a DB `CHECK (day_of_week BETWEEN 0 AND 6)`).
- Times are local **Africa/Addis_Ababa** wall-clock `TIME` values.
- `opens_at > closes_at` → overnight shift (e.g. `18:00–02:00` ends the next morning).
- `opens_at = closes_at` → open 24 hours that day (store `24/7` as `00:00–00:00` on all 7 days).
- `is_closed = true` → closed that day (times are stored as `NULL`).
- No `operating_hours` rows → `is_open: null`, `open_status: "hours_not_listed"` (never guessed).
- A schedule exists but has no row for today → closed today (OSM: days not listed are closed).
- A row with `is_closed = false` but missing times → unknown (`null`) for that day.

## Open Now rule (`Actions/CheckIsOpenNowAction.php`)

With weekday `d`, local time `t` and yesterday `d' = (d + 6) mod 7`:

```
open = (open_d <= t < close_d)                 daytime
    or (open_d > close_d and t >= open_d)      overnight shift starting today
    or (open_d' > close_d' and t < close_d')   overnight shift carried from yesterday
```

Only today's and yesterday's rows are read. Other modules call it through
`PlaceQueryInterface::isOpenNow()`.

## Spatial rules

- `places.location` is `GEOGRAPHY(POINT, 4326)` with a GiST index.
- It is only ever written with bound parameters, in PostGIS `(lng, lat)` order:
  `ST_SetSRID(ST_MakePoint(?, ?), 4326)::geography` (`Place::syncLocation()`).
- `Place::scopeWithinRadius()` / `scopeWithDistanceTo()` bind every value.

## Privacy

`verification_doc_ref`, the raw `location` and the owner's `user_id` are never serialized:
resources whitelist their fields and the model hides `location` / `verification_doc_ref`.

## Integration points

- **Search cache (Bilal):** every edit calls `Services/PlaceSearchCacheInvalidator`, which calls
  `App\Modules\Discovery\Services\SearchCacheService::bumpVersion()` after commit. It is a no-op
  until that service exists.
- **Roles (Abigia):** `PlacePolicy` reads `users.role` (`diner` | `owner` | `admin`, see `docs/DB_SCHEMA.md`).
  Until the Identity migration adds the column, only ownership checks can pass, and creating a place returns 403.
- **Claims (Frezer):** add claim routes in `Routes/claims.php`; `Routes/api.php` loads it automatically.
  Claim approval should set `places.user_id` so the new owner passes `PlacePolicy`.
- **OSM import (Bilal):** set `source_external_id` (unique) as `node/<id>` or `way/<id>` so node and way IDs never collide,
  and write `location` with the same bound `ST_MakePoint(lng, lat)` expression.
- **Cloudinary:** `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
  (optional `CLOUDINARY_UPLOAD_FOLDER`, default `dinespot/places`) from `backend/.env`.
