# Task Guide — Kidus Yonas

- **Name & Student ID:** Kidus Yonas (`UGR/36161/16`)
- **Formal Role:** Lead Architect / Senior Developer
- **Workstream:** Core Architecture, PostGIS Setup & `Discovery` Module (+ Bookmarks)
- **Git Branch:** `feature/discovery` *(branch from `develop`, PR back into `develop`)*
- **Repo:** https://github.com/Kidkasam/DineSpot
- **Requirements Owned:** **FR-01 – FR-04, FR-06, FR-11** (shared caching contract with Bilal), **NFR-01, NFR-02, NFR-03, NFR-08**, Objectives **O1, O4, O6**

---

## 1. Core Responsibilities

1. **Project bootstrap & Day-1 foundation:**
   - Maintain `docker-compose.yml` (PostgreSQL 16 + PostGIS 3.4 on `5432`, test DB on `5433`, Redis 7 on `6379`).
   - Initialize **Laravel 12** in `backend/` and **React 18 + Vite + Tailwind** in `frontend/` while preserving our existing folder skeleton and `.env.example` templates.
   - Wire all 4 module `ServiceProvider` classes inside `backend/app/Providers/` / `bootstrap/providers.php` and configure shared `/api/v1` routing, CORS, trusted proxies, and `/up` health check (`HTTP 200`).
2. **Database foundation & PostGIS indexing:**
   - Ensure `CREATE EXTENSION IF NOT EXISTS postgis;` runs first, followed by base migrations in dependency order before teammates add foreign keys.
   - Ensure `places.location` uses `GEOGRAPHY(POINT, 4326)` with a **GiST spatial index**.
3. **Geospatial `Discovery` engine:**
   - Radius filtering (`ST_DWithin`) on spherical Earth distances (meters).
   - Nearest-neighbor ranking (`ORDER BY location <-> pt LIMIT k`) returning exact `distance_km` via `ST_Distance`.
   - Combined filters: keyword (`q`), category slug, amenity, menu item name & price (`min_price`/`max_price`), `has_photo`, `open_now` (calling `Place`'s UTC+3 rule), sort (`distance` | `rating` | `newest`), and hard pagination cap (`per_page <= 50`).
   - Autocomplete suggestions, categories listing, and diner bookmarks (save/unsave + list saved places).
4. **Shared Frontend Shell & Discovery/Bookmarks UI:**
   - Axios API client with base URL, bearer token interceptor, and clean `401`/`423`/`429` handling.
   - Home, Search/Nearby page, Filter Bar, venue cards, loading skeletons, empty states, Bookmark button, and Saved Places page.
5. **Architecture & PR Governance:**
   - Review and merge teammate PRs into `develop` (never allow direct pushes to `main`).
   - Merge `develop` → `main` at **Week 8** and **Week 14**.
   - Lead cloud deployment setup (free tiers: frontend CDN, Docker API, managed PostGIS) once MVP stabilizes.

---

## 2. Exact Backend Folders & Files

### Shared Bootstrap (`backend/`)
- `Dockerfile` *(PHP 8.2+ with `pdo_pgsql`, `redis` extensions)*
- `composer.json`, `artisan`, `bootstrap/`, `config/` *(app timezone `Africa/Addis_Ababa`, CORS, Sanctum, database, cache)*
- `app/Providers/AppServiceProvider.php` *(registers `Discovery`, `Identity`, `Place`, `Review` providers & rate limiters)*
- `app/Http/Controllers/Controller.php` *(base controller)*
- `routes/api.php` *(shared `/api/v1` group + `/up` health check)*
- `database/migrations/`, `database/factories/`, `database/seeders/` *(only shared/base stubs)*
- `public/`, `resources/`

### `backend/app/Modules/Discovery/` *(all 11 subfolders + ServiceProvider)*
- `DiscoveryServiceProvider.php` *(binds `DiscoveryQueryInterface` → `DiscoveryQueryService`, loads module routes & migrations)*
- `MODULE.md` *(already created)*
- `Database/Migrations/`:
  - `*_create_categories_table.php` *(`id`, `parent_id` FK nullable, `name`, `slug` UNIQUE, `icon`, `is_active`)*
  - `*_create_category_place_table.php` *(PK `category_id`, `place_id`)*
  - `*_create_amenities_table.php` *(`id`, `name`, `slug` UNIQUE, `icon`)*
  - `*_create_amenity_place_table.php` *(PK `amenity_id`, `place_id`)*
  - `*_create_place_bookmarks_table.php` *(`id`, `user_id` FK, `place_id` FK, UNIQUE `user_id`+`place_id`)*
- `Models/`:
  - `Category.php`
  - `Amenity.php`
  - `PlaceBookmark.php`
- `Contracts/`:
  - `DiscoveryQueryInterface.php`
- `DTOs/`:
  - `SearchFilterDTO.php`
  - `SuggestionQueryDTO.php`
- `Actions/`:
  - `SearchPlacesAction.php` *(parameterized PostGIS `ST_DWithin` + `<->` k-NN + filters + calls cache)*
  - `GetSearchSuggestionsAction.php`
  - `GetCategoriesAction.php`
  - `ToggleBookmarkAction.php`
  - `ListBookmarksAction.php`
- `Services/`:
  - `DiscoveryQueryService.php`
  - *(Note: `SearchCacheService.php` in this folder is owned by **Bilal** — do not duplicate it.)*
- `Policies/`:
  - `BookmarkPolicy.php`
- `Requests/`:
  - `SearchPlacesRequest.php` *(strict float casts, `radius_km` bounds, `per_page <= 50`)*
  - `SuggestionRequest.php`
- `Resources/`:
  - `SearchResultResource.php` *(returns `distance_km`, `is_open`, cover image, categories, rating summary)*
  - `CategoryResource.php`
  - `BookmarkResource.php`
- `Controllers/`:
  - `SearchController.php`
  - `SuggestionController.php`
  - `CategoryController.php`
  - `BookmarkController.php`
- `Routes/`:
  - `api.php`

---

## 3. Exact Frontend Folders & Files (`frontend/`)

- Config: `package.json`, `vite.config.js`, `tailwind.config.js`, `postcss.config.js`, `index.html`, `public/`
- Root: `src/main.jsx`, `src/App.jsx` *(React Router wiring all modules)*, `src/index.css`
- `src/api/`:
  - `client.js` *(Axios instance using `VITE_API_URL`, Bearer token header, error interceptor)*
- `src/shared/components/`:
  - `Navbar.jsx`, `Footer.jsx`, `ErrorBoundary.jsx`, `ProtectedRoute.jsx`, `AdminRoute.jsx`, `ScrollToTop.jsx`
- `src/shared/hooks/`: `.gitkeep` or shared helpers (e.g., `useGeolocation.js`, `useDebounce.js`)
- `src/shared/layouts/`: `MainLayout.jsx`
- `src/shared/pages/`: `NotFoundPage.jsx`
- `src/shared/ui/`: `LoadingSkeleton.jsx`, `EmptyState.jsx`, `ErrorBanner.jsx`
- `src/modules/discovery/`:
  - `api/discoveryApi.js`
  - `components/FilterBar.jsx` *(keyword, category, amenities, price range, `has_photo`, `Open Now` toggle, sort)*
  - `components/PlaceCard.jsx`
  - `components/SearchSuggestions.jsx`
  - `pages/HomePage.jsx`
  - `pages/SearchPage.jsx` *(integrates **Woldemedihn's** `LeafletMap` component + `FilterBar` + `PlaceCard` list)*
- `src/modules/bookmarks/`:
  - `components/BookmarkButton.jsx`
  - `context/BookmarkContext.jsx`
  - `pages/SavedPlacesPage.jsx`

---

## 4. API Endpoints Owned

| Method | Path | Auth | Notes |
|---|---|---|---|
| `GET` | `/up` | Public | Returns `HTTP 200` health status |
| `GET` | `/api/v1/discovery/search` | Public | Radius, k-NN, filters, `open_now`, sort, `per_page <= 50` |
| `GET` | `/api/v1/discovery/suggestions` | Public | Autocomplete for venue/menu names |
| `GET` | `/api/v1/categories` | Public | Active categories |
| `GET` | `/api/v1/bookmarks` | Diner | Authenticated user's saved venues |
| `POST` | `/api/v1/places/{slug}/bookmark` | Diner | Toggle bookmark (`200`/`201`) |

---

## 5. Security & Performance Rules

- **NEVER interpolate user input into raw SQL** — bind `:lng`, `:lat`, `:radius_m`, `:k`, and cast coordinates strictly to floats.
- Return `HTTP 422` for invalid `lat`/`lng`, negative radius, or `per_page > 50`.
- Do **not** permanently log or store exact user GPS coordinates.
- Confirm `EXPLAIN ANALYZE` shows **`Index Scan` using the GiST index** (not `Seq Scan`) on `places.location`.

---

## 6. Boundaries (Do NOT Edit)

- `backend/app/Modules/Place/` *(Woldemedihn + Frezer claims + Bilal OSM services)*
- `backend/app/Modules/Identity/` & `backend/app/Http/Middleware/` *(Abigia)*
- `backend/app/Modules/Review/` *(Frezer)*
- `backend/app/Console/Commands/IngestOsmPlacesCommand.php` & `Discovery/Services/SearchCacheService.php` *(Bilal)*
- `backend/tests/` & `docs/benchmarks/` *(Mitiku)*
- `README.md` *(Woldemedihn — coordinate before editing)*

---

## 7. Git Commands

```bash
git clone https://github.com/Kidkasam/DineSpot.git
cd DineSpot
git checkout develop
git pull origin develop
git checkout -b feature/discovery
# ...work in small commits...
git add <your-files>
git commit -m "Implement PostGIS ST_DWithin and k-NN search in Discovery"
git push -u origin feature/discovery
```
Then open a Pull Request: **`feature/discovery` → `develop`**.

---

## 8. Done When Checklist

- [ ] `docker compose up -d` starts `postgres` (`5432`), `postgres_test` (`5433`), and `redis` (`6379`) cleanly.
- [ ] All 4 module providers register cleanly in Laravel and `/up` returns `HTTP 200`.
- [ ] `GET /api/v1/discovery/search` runs parameterized `ST_DWithin` + `<->` k-NN backed by the GiST index.
- [ ] `per_page > 50` and invalid coordinates return `HTTP 422`.
- [ ] Filters, suggestions, categories, and bookmarks work from the React UI.
- [ ] Zero secrets or `.env` files committed.
- [ ] All teammate PRs reviewed cleanly against the PR template checklist.

## 9. Demo Video Talking Points (Week 8 & Week 14)

1. Why we chose a **Modular Monolith** over microservices for latency and cost.
2. How the **GiST spatial index** + `ST_DWithin` + `<->` k-NN drops search from `O(N)` to `O(log N + k log k)`.
3. Live demo of nearby search, multi-filtering, and bookmarks (plus cloud deployment overview).
