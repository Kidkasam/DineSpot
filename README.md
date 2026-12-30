# DineSpot

A high-performance local dining discovery platform for finding nearby restaurants, cafés, bakeries, and eateries in Addis Ababa.

Built as an **ASTU Capstone Project (CSE / SE)** using a **Laravel 12 Modular Monolith**, **PostgreSQL + PostGIS (GiST spatial indexing)**, **Redis caching**, **automated OpenStreetMap ingestion**, and a **React 18 + Leaflet** frontend.

> **Scope note:** Generic social feeds and promotional vouchers are intentionally deferred so engineering effort stays focused on geospatial search performance, real-time schedules, and data integrity.

## Architecture Overview

- **Backend (`backend/`):** Laravel 12 Modular Monolith — **4 active modules**: `Discovery`, `Place`, `Identity`, `Review`
- **Data Pipeline (`backend/app/Console/Commands/`):** Automated OpenStreetMap ingestion (`osm:ingest`), validation, 50 m deduplication, batch upsert, bulk `ST_MakePoint`, and cache invalidation
- **Database:** PostgreSQL + PostGIS 3.x (`GEOGRAPHY(POINT, 4326)` with GiST index, BCNF core tables)
- **Cache:** Redis (with database cache fallback for cloud hosting)
- **Frontend (`frontend/`):** React 18 + Vite + Tailwind CSS + Leaflet (Mapbox tiles with CARTO fallback)
- **Testing & Benchmarks (`backend/tests/`, `scripts/`, `docs/benchmarks/`):** PHPUnit against real PostGIS + reproducible Haversine vs. GiST vs. cache benchmarks

See [docs/API_CONTRACT.md](docs/API_CONTRACT.md), [docs/DB_SCHEMA.md](docs/DB_SCHEMA.md), and [docs/TEAM_WORKFLOW.md](docs/TEAM_WORKFLOW.md) for the shared contracts.

## Repository Structure

```text
DineSpot/
├── .github/
│   └── PULL_REQUEST_TEMPLATE.md
├── backend/
│   ├── .env.example
│   ├── app/
│   │   ├── Console/Commands/            # osm:ingest & benchmark CLI commands
│   │   ├── Http/
│   │   │   ├── Controllers/
│   │   │   └── Middleware/              # Shared API, CORS & role middleware
│   │   ├── Modules/
│   │   │   ├── Discovery/               # Actions, Contracts, Controllers, DTOs, Database/Migrations,
│   │   │   ├── Identity/                #   Models, Policies, Requests, Resources, Routes, Services
│   │   │   ├── Place/                   #   (+ Notifications/ in Identity)
│   │   │   └── Review/
│   │   ├── Providers/
│   │   └── Support/Storage/             # Media/cloud storage helpers
│   ├── bootstrap/cache/
│   ├── config/
│   ├── database/{factories,migrations,seeders}/
│   ├── public/
│   ├── resources/
│   ├── routes/
│   ├── storage/logs/
│   └── tests/{Feature,Unit}/
├── frontend/
│   ├── .env.example
│   ├── public/
│   └── src/
│       ├── api/                         # Shared Axios API client
│       ├── modules/
│       │   ├── admin/pages/
│       │   ├── bookmarks/{components,context,pages}/
│       │   ├── discovery/{api,components,pages}/
│       │   ├── identity/{api,components,context,hooks,pages}/
│       │   ├── places/{api,components,pages}/
│       │   └── reviews/{api,components}/
│       └── shared/{components,hooks,layouts,map,pages,ui,utils}/
├── scripts/                             # Benchmark & helper scripts
├── docs/
│   ├── API_CONTRACT.md
│   ├── DB_SCHEMA.md
│   ├── TEAM_WORKFLOW.md
│   ├── data-pipeline.md
│   └── benchmarks/
├── docker-compose.yml
└── README.md
```

## Team & Module Ownership

Each member owns **one main workstream** end-to-end on their own branch from `develop` so pull requests stay conflict-free and everyone can demo and explain their own work.

| Member (ID) | Role & Branch | What to Build (Detailed Tasks) | Exact Folders Owned | Done When |
|---|---|---|---|---|
| **Kidus Yonas**<br>`UGR/36161/16` | Lead Architect / Senior Dev<br>`feature/discovery` | **Core & Geospatial Search:** Docker/PostGIS setup, Laravel providers/routes & base BCNF migrations (`places`, `users`, etc.) + GiST spatial index; radius search (`ST_DWithin`), nearest-neighbor sorting (`<->` k-NN), multi-filters, autocomplete suggestions, categories, bookmarks API; shared `src/api/` client, Discovery, Filter Bar, & Saved Places UI. | `docker-compose.yml`<br>`backend/app/{Providers,Http/Controllers}/`<br>`backend/{config,database,routes,public,resources}/`<br>`backend/app/Modules/Discovery/` *(all 11 subfolders + ServiceProvider)*<br>`frontend/src/api/`<br>`frontend/src/modules/discovery/{api,components,pages}/`<br>`frontend/src/modules/bookmarks/{components,context,pages}/`<br>`frontend/src/shared/{components,hooks,layouts,pages,ui}/` | `GET /api/v1/discovery/search` uses the GiST index, filters + bookmarks work end-to-end, and PR reviews stay on track. |
| **Woldemedihn Mezene**<br>`Ugr/35559/16` | Documentation & Frontend Dev<br>`feature/place` | **Venues, Menus & Map UI:** Venue detail API by slug, owner management (venue info, 7-day hours, menu sections/items, Cloudinary photos via `Support/Storage/`), and live *"Open Now"* check (UTC+3, handles overnight shifts); React **Venue Detail Page**, menu list, weekly schedule, **Leaflet map UI** (**Mapbox tiles + CARTO backup** + *"© OpenStreetMap contributors"* credit); main `README.md`. | `backend/app/Modules/Place/` *(all 11 subfolders + ServiceProvider; claims files owned by Frezer)*<br>`backend/app/Support/Storage/`<br>`frontend/src/modules/places/{api,components,pages}/`<br>`frontend/src/shared/{map,utils}/`<br>`README.md` | Pins & venue cards sync cleanly on desktop/mobile (`360px–1440px`), Mapbox falls back to CARTO if missing, and venue/menu pages render real data. |
| **Abigia Alemayehu**<br>`Ugr/33835/16` | Project Manager / Scrum Master<br>`feature/identity` | **Auth, Security & Sprint Tracking:** Register/login (Sanctum tokens, bcrypt-12), Google OAuth 2.0, login rate limit (`10/min`), 5-try account lockout (`HTTP 423`) + rescue email, password reset (generic response + `5/min`), role middleware (`diner` / `owner` / `admin` in `Http/Middleware/`); Login, Register, Forgot/Reset Password & Profile pages; GitHub Issues/Project board. | `backend/app/Modules/Identity/` *(all 11 subfolders + `Notifications/` + ServiceProvider)*<br>`backend/app/Http/Middleware/` *(role & rate-limit middleware)*<br>`frontend/src/modules/identity/{api,components,context,hooks,pages}/`<br>GitHub Project board | Full auth flow + lockout + password reset + role checks work end-to-end, and weekly PR tracking confirms ≥ 5/6 members active. |
| **Frezer Getachew**<br>`UGR/34472/16` | Project Coordinator (Rep.)<br>`feature/review-claims` | **Reviews, Claims & Advisor Comms:** 1–5 star ratings & diner reviews API (create/edit/delete + summary); ownership claim submission & transactional admin approval/rejection (`FR-09`, `HTTP 403` guard for non-admins); Reviews section/form, Claim modal & Admin Claims page; advisor emails, PAD submission & Week 8 scheduling. | `backend/app/Modules/Review/` *(all 11 subfolders + ServiceProvider)*<br>`backend/app/Modules/Place/` *(claim migration, actions, policy, requests, resources, controllers)*<br>`frontend/src/modules/reviews/{api,components}/`<br>`frontend/src/modules/admin/pages/` | Diners can rate/review (1–5), owners can submit claims, admins approve/reject safely, and non-admins get `HTTP 403`. |
| **Bilal Usman**<br>`ugr/30308/15` | Backend & Data Engineer<br>`feature/osm-etl` | **OSM Data Import & Caching:** `osm:ingest` Artisan command fetching Addis Ababa restaurants/cafés/bakeries/fast-food from **OpenStreetMap (Overpass API)**; bounding-box validation, field cleanup & opening-hours parsing; deduplication (external ID, slug + 50 m proximity); chunked DB-transaction upserts + bulk `ST_MakePoint` + `ANALYZE places`; area-rounded search caching & flush after imports/edits. | `backend/app/Console/Commands/` *(`osm:ingest`)*<br>`backend/app/Modules/Place/Services/` *(OSM fetcher, validator, deduplicator, parser, batch upserter)*<br>`backend/app/Modules/Discovery/Services/` *(`SearchCacheService`)*<br>`docs/data-pipeline.md` | Re-running `osm:ingest` loads **≥ 1,000 real venues** in ≤ 30 s with **0 duplicates** and clears stale cached searches cleanly. |
| **Mitiku Tadesse**<br>`UGR/25289/14` | Quality Assurance (QA) Lead<br>`feature/qa-benchmarks` | **Automated Testing & Benchmarks:** Configure PHPUnit on the isolated **PostGIS** test DB (`dinespot_test`, port `5433` — not SQLite); unit tests for **UTC+3 overnight *"Open Now"*** (≥ 12 edge cases) & OSM deduplication; feature tests for spatial search, `per_page <= 50`, auth/lockout/reset, reviews, claims & `403`; reproducible benchmark script comparing Haversine scan vs. PostGIS GiST vs. cache (`1k / 10k / 50k` rows). | `backend/phpunit.xml`<br>`backend/tests/{Unit,Feature}/`<br>`backend/app/Console/Commands/` *(benchmark command)*<br>`scripts/`<br>`docs/benchmarks/` | Core action coverage targets **≥ 80%**, all tests pass against PostGIS, and real CSV/table benchmark results (`EXPLAIN ANALYZE`, p95/p99) are saved. |

> **Inside each backend module (`backend/app/Modules/<Name>/`):** `Actions/`, `Contracts/`, `Controllers/`, `Database/Migrations/`, `DTOs/`, `Models/`, `Policies/`, `Requests/`, `Resources/`, `Routes/`, `Services/`, plus `<Name>ServiceProvider.php` *(and `Notifications/` in `Identity/`)*.

> **Quick note — OSM vs. Mapbox vs. PostGIS:**
> - **OpenStreetMap (OSM)** = free, bulk-importable *restaurant/café data* saved into our database (`Bilal`).
> - **PostGIS** = our *spatial search engine* running GiST-indexed radius & k-NN queries on that data (`Kidus`).
> - **Leaflet + Mapbox / CARTO** = the *visual map picture & pins* rendered in the browser (`Woldemedihn`).

## Branching Workflow

- **`main`** — Milestone/release-ready code only (protected; merge via PR from `develop`).
- **`develop`** — Integration branch for active sprint work.
- **`feature/<module>`** — Individual branches created from `develop` and merged back via Pull Request after review.

See [docs/TEAM_WORKFLOW.md](docs/TEAM_WORKFLOW.md) for exact Git commands and PR rules.

## Local Setup (from scratch)

### Prerequisites

| Tool | Version | Used for |
|---|---|---|
| Docker + Docker Compose | recent | PostgreSQL 16 + PostGIS 3.4 and Redis 7 |
| PHP | 8.2+ with `pdo_pgsql`, `mbstring`, `bcmath`, `intl`, `zip` | Laravel 12 API |
| Composer | 2.x | PHP dependencies |
| Node.js + npm | 20 LTS | React 18 + Vite frontend |

> The Laravel and React application shells come from the Sprint 1 framework setup (`feature/discovery`). Run the steps below on a `develop` that already includes it.

### 1. Start PostGIS & Redis

```bash
docker compose up -d
docker compose ps        # postgres, postgres_test and redis should be "healthy"
```

This starts:
- **PostgreSQL 16 + PostGIS 3.4** on `localhost:5432` (`dinespot`) and `localhost:5433` (`dinespot_test`, in-memory, for PHPUnit)
- **Redis 7** on `localhost:6379`

Stop everything with `docker compose down` (add `-v` to also delete the local database volume).

### 2. Backend API (`backend/`)

```bash
cd backend
cp .env.example .env          # the defaults match docker-compose.yml
composer install
php artisan key:generate
php artisan migrate           # enables PostGIS, then creates all module tables
php artisan osm:ingest        # import Addis Ababa venues from OpenStreetMap (once available)
php artisan serve             # http://localhost:8000  (health: /up and /api/v1/health)
```

Without Redis, set `CACHE_STORE=database` in `.env`.

### 3. Frontend (`frontend/`)

```bash
cd frontend
cp .env.example .env
npm install
npm run dev                   # http://localhost:5173
```

Production build: `npm run build` (output in `frontend/dist/`).

### 4. Container image for the API (optional)

```bash
docker build -t dinespot-api backend
docker run --rm -p 8000:8000 --env-file backend/.env dinespot-api
```

When the API runs in a container, set `DB_HOST` and `REDIS_HOST` in `.env` to an address the container can reach, such as the compose service names on a shared network or `host.docker.internal`.

## Environment Variables

Copy each `.env.example` to `.env`. **Never commit `.env` files or real keys.**

### Backend (`backend/.env`)

| Key | Example / default | Purpose |
|---|---|---|
| `APP_KEY` | *(generated)* | `php artisan key:generate` |
| `APP_TIMEZONE` | `Africa/Addis_Ababa` | Local time (UTC+3), used by Open Now |
| `FRONTEND_URL` | `http://localhost:5173` | CORS allowed origin |
| `DB_*` | `pgsql` / `127.0.0.1` / `5432` / `dinespot` | PostgreSQL + PostGIS (matches `docker-compose.yml`) |
| `CACHE_STORE` | `redis` (or `database`) | Search cache store |
| `REDIS_*` | `127.0.0.1:6379` | Redis connection |
| `RESEND_KEY`, `MAIL_*` | *(empty)* | Transactional email (lockout and password reset) |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI` | *(empty)* | Google OAuth 2.0 |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | *(empty)* | Venue photo uploads. Without them, uploads return HTTP 502 |
| `CLOUDINARY_UPLOAD_FOLDER` | `dinespot/places` *(optional)* | Cloudinary folder prefix |
| `OSM_OVERPASS_URL`, `OSM_BBOX_*` | Overpass API, Addis Ababa bounds | OpenStreetMap import |

### Frontend (`frontend/.env`)

| Key | Example / default | Purpose |
|---|---|---|
| `VITE_API_URL` | `http://localhost:8000/api/v1` | API base URL |
| `VITE_MAPBOX_TOKEN` | *(empty)* | Mapbox tiles. If empty or failing, the map falls back to CARTO |
| `VITE_CARTO_API_KEY` | *(empty)* | Free CARTO basemap key ([carto.com/basemaps/apikey](https://carto.com/basemaps/apikey)). Without it, CARTO tiles show an "API key required" watermark |
| `VITE_DEFAULT_LAT`, `VITE_DEFAULT_LNG`, `VITE_DEFAULT_ZOOM` | `9.0192`, `38.7525`, `13` | Default map view (Addis Ababa) |

## Place Module & Map at a Glance

- **Venue page API:** `GET /api/v1/places/{slug}` returns hours, menu sections and items, photos, categories and a live `is_open` status. Add `?lat=&lng=` to get `distance_km`.
- **Owner tools (Sanctum token):** create and edit venues, a 7-day schedule, menu sections and items, and Cloudinary photos. Editing someone else's venue returns **HTTP 403**. Every edit clears cached searches.
- **Open Now:** always evaluated in **Africa/Addis_Ababa (UTC+3)**. Overnight shifts such as `18:00–02:00` work, and a venue with no hours shows **"Hours not listed"** instead of a guess.
- **`day_of_week` convention:** `0 = Sunday … 6 = Saturday`.
- **Map:** Leaflet with Mapbox tiles, falling back to CARTO automatically, with the OpenStreetMap ODbL 1.0 credit always visible.

Full details: [`backend/app/Modules/Place/MODULE.md`](backend/app/Modules/Place/MODULE.md) and [`docs/API_CONTRACT.md`](docs/API_CONTRACT.md).

## Milestones

- **Week 2:** Group Registration
- **Week 4:** Problem Analysis Document (PAD) Submission
- **Week 8:** Mid-Project Review (working prototype + initial benchmarks)
- **Week 14:** Final Code, Public Repository & 10–15 min Demo Video

## Attribution & Licensing

- **Venue data:** © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), available under the **Open Database License (ODbL 1.0)**. The credit `© OpenStreetMap contributors (ODbL 1.0)` stays visible on every map and on OSM-sourced venue pages.
- **Map tiles:** © [Mapbox](https://www.mapbox.com/about/maps/) (primary) and © [CARTO](https://carto.com/attributions) (fallback), both drawing OpenStreetMap data.
- **Open-source stack:** Laravel (MIT), Laravel Sanctum (MIT), PostgreSQL (PostgreSQL License), PostGIS (GPL-2.0), Redis (BSD-3-Clause up to 7.2; RSALv2/SSPLv1 from 7.4), React (MIT), React Router (MIT), Vite (MIT), Tailwind CSS (MIT), Axios (MIT), Lucide icons (ISC), Leaflet (BSD-2-Clause), React Leaflet (Hippocratic License 2.1).
- **Media:** venue photos are hosted on Cloudinary and remain the property of the venue owners who upload them.
