# Team Workflow & Git Rules

All 6 members contribute real, reviewed work on their own branches so our Git history stays clean and every member can explain their own module during the **Week 8 Mid-Review** and **Week 14 Demo Video**.

## Workstream Assignments (Detailed)

Each member owns **one main workstream** end-to-end on their own branch from `develop` so PRs stay conflict-free and every member can demo and explain their own feature.

> **Backend module convention (`backend/app/Modules/<Name>/`):** `Actions/`, `Contracts/`, `Controllers/`, `Database/Migrations/`, `DTOs/`, `Models/`, `Policies/`, `Requests/`, `Resources/`, `Routes/`, `Services/`, plus `<Name>ServiceProvider.php` *(and `Notifications/` in `Identity/`)*. Shared middleware sits in `backend/app/Http/Middleware/`.

| Member (ID) | Role & Branch | Backend Tasks | Frontend / Docs Tasks | Exact Folders Owned | Done When |
|---|---|---|---|---|---|
| **Kidus Yonas**<br>`UGR/36161/16` | Lead Architect / Senior Dev<br>`feature/discovery` | Docker/PostGIS setup, Laravel providers/routes & base BCNF migrations + GiST index; `ST_DWithin` radius + `<->` k-NN search, multi-filters, suggestions, categories, bookmarks API. | Shared Axios client (`src/api/`), Search/Nearby page, Filter Bar, venue cards, Bookmarks / Saved Places UI, layouts, loading & empty states. | `docker-compose.yml`<br>`backend/app/{Providers,Http/Controllers}/`<br>`backend/{config,database,routes,public,resources}/`<br>`backend/app/Modules/Discovery/`<br>`frontend/src/api/`<br>`frontend/src/modules/discovery/{api,components,pages}/`<br>`frontend/src/modules/bookmarks/{components,context,pages}/`<br>`frontend/src/shared/{components,hooks,layouts,pages,ui}/` | GiST-indexed search & filters work end-to-end, bookmarks save/toggle, and PRs are reviewed promptly. |
| **Woldemedihn Mezene**<br>`Ugr/35559/16` | Documentation & Frontend Dev<br>`feature/place` | Venue detail API by slug, owner CRUD (details, 7-day hours, menu sections/items, Cloudinary photos via `Support/Storage/`), live UTC+3 *"Open Now"* check (incl. overnight shifts). | **Leaflet map** (**Mapbox tiles + CARTO backup** + ODbL 1.0 credit), pins synced with results, Venue Detail Page, Menu list, Weekly Schedule, `README.md`. | `backend/app/Modules/Place/` *(claims files owned by Frezer)*<br>`backend/app/Support/Storage/`<br>`frontend/src/modules/places/{api,components,pages}/`<br>`frontend/src/shared/{map,utils}/`<br>`README.md` | Map & cards stay synced (`360px–1440px`), CARTO fallback works if Mapbox fails, and venue pages display live data. |
| **Abigia Alemayehu**<br>`Ugr/33835/16` | Project Manager / Scrum Master<br>`feature/identity` | Register/login (Sanctum, bcrypt-12), Google OAuth 2.0, `10/min` rate limit, 5-try lockout (`HTTP 423`) + rescue email (`Notifications/`), password reset (generic reply, `5/min`), role middleware (`Http/Middleware/`). | Login, Register, OAuth callback, Forgot/Reset Password & Profile pages; GitHub Issues / Project board tracking. | `backend/app/Modules/Identity/` *(incl. `Notifications/`)*<br>`backend/app/Http/Middleware/`<br>`frontend/src/modules/identity/{api,components,context,hooks,pages}/`<br>GitHub Project board | Full auth, lockout, reset & RBAC work end-to-end; sprint board tracks all 6 members weekly. |
| **Frezer Getachew**<br>`UGR/34472/16` | Project Coordinator (Rep.)<br>`feature/review-claims` | 1–5 star ratings & reviews API (CRUD + summary); claim submission & transactional admin approve/reject (`FR-09`, `HTTP 403` guard). | Review section/form, Claim modal, Admin Claims review page; advisor emails, PAD submission & Week 8 scheduling. | `backend/app/Modules/Review/`<br>`backend/app/Modules/Place/` *(claim migration, actions, policy, requests, resources, controllers)*<br>`frontend/src/modules/reviews/{api,components}/`<br>`frontend/src/modules/admin/pages/` | 1–5 ratings/reviews work, claims approve/reject in one DB transaction, and non-admins get `HTTP 403`. |
| **Bilal Usman**<br>`ugr/30308/15` | Backend & Data Engineer<br>`feature/osm-etl` | `osm:ingest` Artisan command (Overpass API), Addis Ababa bounding-box validation, opening-hours parser, deduplication (external ID, slug + 50 m), chunked upserts + bulk `ST_MakePoint` + `ANALYZE places`, area-rounded cache & invalidation. | Document import stats, duplicate counts, source bounding box, and ODbL 1.0 attribution notes. | `backend/app/Console/Commands/` *(`osm:ingest`)*<br>`backend/app/Modules/Place/Services/` *(OSM services)*<br>`backend/app/Modules/Discovery/Services/` *(`SearchCacheService`)*<br>`docs/data-pipeline.md` | Re-running `osm:ingest` loads **≥ 1,000 real venues** in ≤ 30 s with **0 duplicates** and clears stale cached searches. |
| **Mitiku Tadesse**<br>`UGR/25289/14` | Quality Assurance (QA) Lead<br>`feature/qa-benchmarks` | Configure PHPUnit on isolated **PostGIS** test DB (`dinespot_test`, port `5433`); unit tests (≥ 12 UTC+3 overnight cases, deduplication); feature tests (search, `per_page <= 50`, auth/lockout/reset, reviews, claims/`403`); benchmark command (`1k / 10k / 50k` Haversine vs. GiST vs. cache). | Record real benchmark tables (`EXPLAIN ANALYZE`, median/p95/p99 ms, speedup) & test coverage summary. | `backend/phpunit.xml`<br>`backend/tests/{Unit,Feature}/`<br>`backend/app/Console/Commands/` *(benchmark command)*<br>`scripts/`<br>`docs/benchmarks/` | Core action test coverage targets **≥ 80%**, all tests pass against PostGIS, and real benchmark data is saved. |

### Quick Note: OSM vs. Mapbox vs. PostGIS
- **OpenStreetMap (OSM):** Free, bulk-importable *venue data* (names, coordinates, hours) saved in our DB — **Bilal**
- **PostGIS:** *Spatial search engine* (GiST index, `ST_DWithin`, k-NN) running on our DB — **Kidus**
- **Leaflet + Mapbox / CARTO:** *Visual map picture & pins* rendered in the browser — **Woldemedihn**

## Git Branching Rules

1. **Never push directly to `main`.**
2. **Always branch from an up-to-date `develop`:**
   ```bash
   git checkout develop
   git pull origin develop
   git checkout -b feature/<your-module>
   ```
3. **Commit small, clear changes often:**
   ```bash
   git add <your-files>
   git commit -m "Add PostGIS radius filter to SearchPlacesAction"
   git push -u origin feature/<your-module>
   ```
4. **Open a Pull Request into `develop`** using the PR template checklist.
5. **Wait for review** before merging. Keep changes inside your assigned module whenever possible to avoid merge conflicts.
6. **At milestones (Week 8, Week 14):** Lead Architect merges `develop` → `main` via PR.

## Initializing Frameworks (Sprint 1 Step 1)

- **Backend (Laravel 12):** install framework files into `backend/` while preserving `backend/app/Modules/`, `backend/app/Http/Middleware/`, `backend/app/Support/Storage/`, and `backend/.env.example`.
- **Frontend (React 18 + Vite + Tailwind):** install Vite/React files into `frontend/` while preserving `frontend/src/api/`, `frontend/src/modules/`, `frontend/src/shared/`, and `frontend/.env.example`.

## Milestones

- **Week 4:** PAD submitted + `develop` skeleton ready
- **Week 8:** Mid-Project Review (working search, map, *Open Now*, OSM import, initial benchmarks)
- **Week 11:** Feature freeze (bug fixes, test coverage, deploy polish only)
- **Week 14:** Public GitHub repo + 10–15 min YouTube Demo Video (all 6 members speaking)
