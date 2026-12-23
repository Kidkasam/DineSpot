# Backend Test Suite

Owner: **Mitiku Tadesse** (`feature/qa-benchmarks`)

Run PHPUnit tests against the dedicated **PostgreSQL + PostGIS** test container (`dinespot_test` on port `5433` in `docker-compose.yml`), **not SQLite**, so `ST_DWithin`, `ST_Distance`, and `<->` k-NN behave identically to production.

## Planned Coverage Areas

- **Unit (`tests/Unit/`):**
  - `OpenNow` schedule checks (≥ 12 edge cases in `Africa/Addis_Ababa` UTC+3: daytime, closing minute, overnight `18:00–02:00`, closed day, missing hours)
  - OSM deduplication & coordinate bounding-box validation
- **Feature (`tests/Feature/`):**
  - Geospatial radius search, k-NN ordering, multi-filter discovery, `per_page <= 50` cap, caching
  - Login rate limiting (`10/min`), 5-try lockout (`HTTP 423`), password reset non-enumeration, RBAC (`HTTP 403`)
  - Reviews (`1–5` validation) and transactional business claim approval

Target: **≥ 80% code coverage** on core module Actions.
