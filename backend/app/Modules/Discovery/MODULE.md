# Discovery Module

- **Owner:** Kidus Yonas (`feature/discovery`)
- **Requirements:** FR-01 – FR-06, FR-11, NFR-01 – NFR-03, NFR-08
- **Responsibilities:**
  - PostGIS radius search (`ST_DWithin`) and nearest-neighbor (`<->` k-NN) queries backed by the GiST index
  - Multi-filter discovery (keyword/menu search, category, amenities, price range, photo filter, UTC+3 overnight `open_now`, sort)
  - Autocomplete suggestions, active categories listing, and diner bookmarks
  - Safe hook into `Services/SearchCacheService.php` *(owned by **Bilal** on `feature/osm-etl`)*
- **Structure:** `DiscoveryServiceProvider.php`, `Actions/`, `Contracts/`, `Controllers/`, `Database/{Migrations,Seeders}/`, `DTOs/`, `Models/`, `Policies/`, `Requests/`, `Resources/`, `Routes/`, `Services/`
- **Shared Contract:** See `docs/API_CONTRACT.md` and `docs/DB_SCHEMA.md`.

## Endpoints (`/api/v1`)

| Method | Path | Auth | Notes |
|---|---|---|---|
| `GET` | `/discovery/search` | Public | Radius (`0.1–25 km`), k-NN, filters, `open_now`, `sort`, `per_page <= 50` |
| `GET` | `/discovery/suggestions` | Public | Autocomplete across active venue & available menu item names (`limit <= 15`) |
| `GET` | `/categories` | Public | Active root categories with active subcategories |
| `GET` | `/bookmarks` | Sanctum | Authenticated user's saved venues |
| `POST` | `/places/{slug}/bookmark` | Sanctum | Idempotent toggle (`201` saved / `200` removed) |

## Query Validation Rules (`Requests/SearchPlacesRequest.php`)

- `lat` and `lng` must be provided **together** (`-90..90`, `-180..180`); invalid inputs return **`HTTP 422`**.
- `per_page` is capped at **`50`** (`HTTP 422` above `50`).
- `open_now` and `has_photo` accept query-string `"true"` / `"false"` as well as `1` / `0` (normalized in `prepareForValidation()`).
- `max_price >= min_price` is enforced **only when `min_price` is provided** (sending `max_price` alone is valid).
- All coordinates, radii, keywords, and prices use **bound SQL parameters** — zero string interpolation.

## Privacy & Response Rules

- `SearchResultResource` whitelists fields and never exposes raw `location` WKB or private `verification_doc_ref`.
- Exact user GPS coordinates are never stored permanently in the database or logs.

## Seeding & GiST Verification

Once Docker Desktop is running (`docker compose up -d`):

```bash
cd backend
php artisan migrate --seed
```

To verify that PostGIS chooses an **`Index Scan`** using the GiST index (after loading ≥ 1,000 venues):

```bash
docker exec -i dinespot-postgres psql -U dinespot -d dinespot < scripts/verify_discovery_gist.sql
```
