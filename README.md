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
- **Testing & Benchmarks (`backend/tests/`, `docs/benchmarks/`):** PHPUnit against real PostGIS + reproducible Haversine vs. GiST vs. cache benchmarks

See [docs/API_CONTRACT.md](docs/API_CONTRACT.md), [docs/DB_SCHEMA.md](docs/DB_SCHEMA.md), and [docs/TEAM_WORKFLOW.md](docs/TEAM_WORKFLOW.md) for the shared contracts.

## Repository Structure

```text
DineSpot/
├── .github/
│   └── PULL_REQUEST_TEMPLATE.md
├── backend/
│   ├── .env.example
│   ├── app/
│   │   ├── Console/Commands/        # osm:ingest & search benchmark CLI commands
│   │   └── Modules/
│   │       ├── Discovery/           # ST_DWithin, k-NN, filters, bookmarks
│   │       ├── Place/               # Venues, menus, hours, Open Now, claims
│   │       ├── Identity/            # Auth, OAuth 2.0, password reset, lockout, RBAC
│   │       └── Review/              # 1–5 star ratings, reviews
│   └── tests/
│       ├── Feature/
│       └── Unit/
├── frontend/
│   ├── .env.example
│   └── src/
│       ├── modules/
│       │   ├── discovery/
│       │   ├── places/
│       │   ├── identity/
│       │   ├── reviews/
│       │   ├── bookmarks/
│       │   └── admin/
│       └── shared/                  # Leaflet map, UI components, API client, utils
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

| Member | Student ID | Formal Role | Primary Ownership | Branch |
|---|---|---|---|---|
| **Frezer Getachew** | UGR/34472/16 | Project Coordinator (Rep.) | `Review` + Place Claims & Admin UI | `feature/review-claims` |
| **Abigia Alemayehu** | Ugr/33835/16 | Project Manager / Scrum Master | `Identity` (Auth, OAuth, Lockout, RBAC) | `feature/identity` |
| **Kidus Yonas** | UGR/36161/16 | Lead Architect / Senior Dev | Core Setup, PostGIS Schema, `Discovery` | `feature/discovery` |
| **Mitiku Tadesse** | UGR/25289/14 | Quality Assurance (QA) Lead | PHPUnit Tests (PostGIS) & Benchmarks | `feature/qa-benchmarks` |
| **Bilal Usman** | ugr/30308/15 | Backend & Data Engineer | OSM ETL Pipeline (`osm:ingest`) & Caching | `feature/osm-etl` |
| **Woldemedihn Mezene** | Ugr/35559/16 | Documentation & Frontend Dev | `Place` (Venues, Menus, Map) & Docs | `feature/place` |

## Branching Workflow

- **`main`** — Milestone/release-ready code only (protected; merge via PR from `develop`).
- **`develop`** — Integration branch for active sprint work.
- **`feature/<module>`** — Individual branches created from `develop` and merged back via Pull Request after review.

See [docs/TEAM_WORKFLOW.md](docs/TEAM_WORKFLOW.md) for exact Git commands and PR rules.

## Local Setup

### 1. Start PostGIS & Redis

```bash
docker compose up -d
```

This starts:
- **PostgreSQL 16 + PostGIS 3.4** on `localhost:5432` (`dinespot` / `dinespot_test`)
- **Redis 7** on `localhost:6379`

### 2. Initialize Backend (once Laravel 12 is installed in `backend/`)

```bash
cd backend
cp .env.example .env
composer install
php artisan key:generate
php artisan migrate
php artisan osm:ingest
php artisan serve
```

### 3. Initialize Frontend (once React + Vite is installed in `frontend/`)

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

*(Note: This initial skeleton contains folder structure, contracts, Docker services, and env templates. Framework dependencies will be added during Sprint 1.)*

## Milestones

- **Week 2:** Group Registration
- **Week 4:** Problem Analysis Document (PAD) Submission
- **Week 8:** Mid-Project Review (working prototype + initial benchmarks)
- **Week 14:** Final Code, Public Repository & 10–15 min Demo Video

## Attribution & Licensing

- **Venue Data:** © OpenStreetMap contributors — licensed under the **Open Database License (ODbL 1.0)** (https://www.openstreetmap.org/copyright).
- **Planned Stack:** Laravel (MIT), PostgreSQL/PostGIS (PostgreSQL License / GPL), React (MIT), Leaflet (BSD-2-Clause).
