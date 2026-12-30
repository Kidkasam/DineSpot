# Task Guide — Mitiku Tadesse

- **Name & Student ID:** Mitiku Tadesse (`UGR/25289/14`)
- **Formal Role:** Quality Assurance (QA) Lead
- **Workstream:** Automated Testing (Real PostGIS) & Reproducible Performance Benchmarking
- **Git Branch:** `feature/qa-benchmarks` *(branch from `develop`, PR back into `develop`)*
- **Repo:** https://github.com/Kidkasam/DineSpot
- **Requirements Owned:** **NFR-01, NFR-02, NFR-04, NFR-05, NFR-06**, Objectives **O1, O2, O6**, **Risk R5** (overnight timezone bugs)

---

## 1. Core Responsibilities

1. **Real PostGIS Test Setup:**
   - Configure `backend/phpunit.xml` to run against the isolated **`dinespot_test`** PostgreSQL + PostGIS container on port **`5433`** (from `docker-compose.yml`) — **NOT SQLite**, because SQLite cannot test `ST_DWithin`, `ST_Distance`, or `<->` k-NN honestly.
   - Measure code coverage targeting **≥ 80% on core module Actions**.
2. **Unit Tests (Edge Cases & TDD):**
   - **UTC+3 Overnight *"Open Now"* (`≥ 12` edge cases):** before open, exact open minute, mid-day, exact closing minute, closed day, missing hours, overnight shift starting today (`18:00–02:00` at `23:30`), overnight shift carried from yesterday (`01:15`), overnight closed at `02:00`, overnight closed at `12:00`, UTC vs. `Africa/Addis_Ababa` rollover, and `24/7`.
   - `OpeningHoursParser`, `OsmValidator` (Addis Ababa bounds), and `OsmDeduplicator` (slug + 50 m proximity).
3. **Feature / Integration Tests (All 4 Modules):**
   - Spatial search (`ST_DWithin` radius, `<->` k-NN distance order, multi-filters, `per_page <= 50`, invalid coordinates `HTTP 422`).
   - Cache hit/miss behavior + invalidation on venue edit or import.
   - Place detail by slug, owner-only editing (`HTTP 403` otherwise), menu & hours updates.
   - Auth security: register (cannot self-assign `admin`), login throttle (`10/min`), **5-attempt lockout (`HTTP 423`)**, generic non-enumerating `forgot-password` (`5/min`), token revocation on reset, RBAC (`HTTP 403` on `/admin/*`).
   - Reviews (`1–5` validation, author-only edit/delete) and Claims (transactional approval, `verification_doc_ref` hidden publicly).
4. **Reproducible Performance Benchmark (Objective O1):**
   - Build `php artisan dinespot:benchmark` (plus optional helper script in `scripts/`) comparing:
     - **(A) Baseline:** plain Haversine SQL scan on unindexed `latitude`/`longitude`
     - **(B) DineSpot PostGIS:** GiST-indexed `ST_DWithin` + `<->` k-NN
     - **(C) DineSpot + Cache:** warm repeated nearby search
   - Run **200 timed queries** (after **30 warm-ups**) across **5 Addis Ababa hub coordinates** at **1,000** (real OSM), **10,000**, and **50,000** rows (synthetic dataset seeded only in benchmark/test DB).
   - Record **real** median, **p95**, **p99** (ms), `EXPLAIN ANALYZE` plan (`Seq Scan` vs. `Index Scan`), top-20 distance error (`< 0.01 km`), and concurrency check (50 users) — **never invent numbers!**

---

## 2. Exact Folders & Files

### Config & Test Base (`backend/`)
- `phpunit.xml` *(points at `dinespot_test`, port `5433`, `CACHE_STORE=array` or test Redis)*
- `tests/TestCase.php` *(shared test helpers, PostGIS DB check)*
- `tests/README.md` *(update with exact commands & final coverage % once measured)*

### Unit Tests (`backend/tests/Unit/`)
- `CheckIsOpenNowTest.php` *(≥ 12 UTC+3 / overnight cases)*
- `OpeningHoursParserTest.php`
- `OsmValidatorTest.php`
- `OsmDeduplicatorTest.php`

### Feature Tests (`backend/tests/Feature/`)
- `SearchPlacesTest.php` *(`ST_DWithin`, k-NN ordering, combined filters, `per_page <= 50`, `422` bad coords)*
- `SearchCacheTest.php` *(cache hit skips DB, edit/import invalidates cache)*
- `PlaceAndMenuTest.php` *(detail by slug, owner-only edits, `403` for non-owners, hours & menus)*
- `AuthSecurityTest.php` *(register role guard, `10/min` limit, 5-try `HTTP 423` lockout, generic forgot-password, reset revokes tokens)*
- `RoleAccessTest.php` *(`HTTP 403` on `/api/v1/admin/*` for diners/owners)*
- `ReviewAndRatingTest.php` *(1–5 bounds, quick rating upsert, author-only edit/delete)*
- `BusinessClaimTest.php` *(submit, transactional approve/reject rollback, `verification_doc_ref` hidden publicly)*

### Benchmarking (`backend/app/Console/Commands/`, `scripts/`, `docs/benchmarks/`)
- `backend/app/Console/Commands/BenchmarkSearchCommand.php` *(signature: `dinespot:benchmark {--sizes=1000,10000,50000} {--queries=200} {--warmup=30}`)*
- `scripts/seed_synthetic_places.sql` or `scripts/run_benchmarks.sh` *(optional runner for 10k/50k synthetic rows + CSV export)*
- `docs/benchmarks/README.md` *(fill in **real** measured results table + `EXPLAIN ANALYZE` excerpts)*
- `docs/benchmarks/results.csv` *(generated output from real benchmark run)*

---

## 3. Quality & Honesty Rules

- **Never fabricate benchmark or coverage numbers.** Record only real output measured on your machine (and note CPU/RAM/PostgreSQL version in `docs/benchmarks/README.md`).
- Never silently skip failing tests or use SQLite to bypass PostGIS queries.
- Never seed synthetic 50k benchmark rows into the main dev/live database — run benchmarks strictly against the isolated test DB or flag/clean up synthetic rows!
- Coordinate with each module owner immediately when a test catches a real bug (file a GitHub Issue with reproduction steps — let the module owner fix it on their branch, or send a clean bugfix PR after agreeing).

---

## 4. Boundaries (Do NOT Edit)

- Do not rewrite teammates' module implementations without coordinating — file a GitHub Issue or keep PRs scoped to `backend/tests/`, `backend/phpunit.xml`, `BenchmarkSearchCommand.php`, `scripts/`, and `docs/benchmarks/`.

---

## 5. Git Commands

```bash
git clone https://github.com/Kidkasam/DineSpot.git
cd DineSpot
git checkout develop
git pull origin develop
git checkout -b feature/qa-benchmarks
# ...work in small commits...
git add <your-files>
git commit -m "Add PostGIS unit/feature tests and search benchmark command"
git push -u origin feature/qa-benchmarks
```
Then open a Pull Request: **`feature/qa-benchmarks` → `develop`**.

---

## 6. Done When Checklist

- [ ] `php artisan test` passes 100% against `dinespot_test` (PostgreSQL + PostGIS on port `5433`).
- [ ] `CheckIsOpenNowTest` covers ≥ 12 UTC+3 / overnight boundary cases.
- [ ] Security tests verify `HTTP 423` lockout, `HTTP 429` throttling, `HTTP 403` RBAC, and non-enumerating password reset.
- [ ] Coverage report runs cleanly and core action coverage is measured (target **≥ 80%**).
- [ ] Benchmark runs across `1k / 10k / 50k` rows and saves **real** CSV + `EXPLAIN ANALYZE` (`Seq Scan` vs. `Index Scan`) into `docs/benchmarks/`.
- [ ] Note machine specs + PostgreSQL/PostGIS versions alongside results.

## 7. Demo Video Talking Points (Week 8 & Week 14)

1. Why we tested against **real PostGIS** (not SQLite) and our **≥ 12 UTC+3 overnight** test cases.
2. Live or recorded **benchmark comparison** (`Haversine` vs. `PostGIS GiST` vs. `Cache`) with exact **p95 speedup** & `EXPLAIN ANALYZE` plan change (`Seq Scan` → `Index Scan`).
3. Key bugs caught by automated tests and final code coverage percentage.
