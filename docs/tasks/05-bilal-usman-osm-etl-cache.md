# Task Guide — Bilal Usman

- **Name & Student ID:** Bilal Usman (`ugr/30308/15`)
- **Formal Role:** Backend & Geospatial Data Engineer
- **Workstream:** Automated OpenStreetMap (OSM) ETL Pipeline (`osm:ingest`) + Search Caching & Invalidation
- **Git Branch:** `feature/osm-etl` *(branch from `develop`, PR back into `develop`)*
- **Repo:** https://github.com/Kidkasam/DineSpot
- **Requirements Owned:** **FR-10, FR-11, NFR-05**, Objective **O3** (≥ 1,000 real venues in ≤ 30 s, 0 duplicates, ≥ 60% cache hits), **Risk R1, R7**

---

## 1. Core Responsibilities

1. **Automated 6-Stage OpenStreetMap ETL Pipeline (`osm:ingest`):**
   - **Stage 1 — Extract:** Fetch `restaurant`, `cafe`, `bakery`, and `fast_food` nodes/ways inside the Addis Ababa bounding box (`OSM_BBOX_*` in `.env`) from the **Overpass API** (with retry/backoff and optional local cached JSON extract fallback).
   - **Stage 2 — Validate:** Drop records with missing names or coordinates outside Addis Ababa bounds; clean phone numbers, addresses, websites, and category mappings.
   - **Stage 3 — Deduplicate (Idempotent!):** Match existing rows by `source_external_id`, normalized slug, and **50 m spatial proximity** so re-running `osm:ingest` produces **0 duplicates**.
   - **Stage 4 — Batch Upsert:** Chunk writes (e.g., **250 rows per chunk**) inside DB transactions for `places`, `categories`, and parsed `operating_hours` (rolls back safely on error).
   - **Stage 5 — Geo-Index:** Bulk populate `places.location` via parameterized `ST_SetSRID(ST_MakePoint(lng, lat), 4326)::geography` and run **`ANALYZE places`** so PostgreSQL updates GiST index statistics.
   - **Stage 6 — Invalidate Cache:** Bump cache version / flush stale search results via `SearchCacheService`.
2. **Opening Hours Parser:**
   - Parse common OSM `opening_hours` strings (e.g., `Mo-Fr 08:00-22:00`, `18:00-02:00`, `24/7`, `Mo-Su 07:30-21:00`) cleanly into Woldemedihn's `operating_hours` rows (**match his exact `day_of_week` convention!**).
   - Leave unparseable or missing hours empty (never invent fake hours!).
3. **Area-Rounded Search Caching (`SearchCacheService`):**
   - Build cache keys rounded to a small spatial grid (≈ 111 m / 3 decimal places) + normalized query filters — boosts cache hits **without storing exact user GPS locations**.
   - TTL **300 s (5 minutes)**; use a version-key bump so invalidation works on **both Redis and DB cache stores** (since DB cache doesn't support Redis tags!).
   - Expose `getOrRemember(...)` and `bumpVersion()` so `Kidus` (`SearchPlacesAction`), `Woldemedihn` (`UpdatePlaceAction`), and your `osm:ingest` command share it seamlessly.
4. **Pipeline Documentation:**
   - Record real run stats, source URL, duplicate counts, duration, neighborhood coverage notes (central vs. outer districts like Asko/Winget/Saris — ethics check!), and **ODbL 1.0 attribution** in `docs/data-pipeline.md`.

---

## 2. Exact Backend Folders & Files

### CLI Command (`backend/app/Console/Commands/`)
- `IngestOsmPlacesCommand.php` *(signature: `osm:ingest {--file= : Optional local OSM JSON extract} {--dry-run : Validate without writing}`)*

### ETL Services (`backend/app/Modules/Place/Services/` — separate files from Woldemedihn)
- `OsmFetcherService.php` *(Overpass query + retry/backoff + `--file=` fallback)*
- `OsmValidator.php` *(bounding-box check, field cleanup, category mapping)*
- `OsmDeduplicator.php` *(`source_external_id`, normalized slug, 50 m proximity check)*
- `OpeningHoursParser.php` *(handles daytime, overnight, `24/7`, closed days; returns empty on unknown formats)*
- `OsmBatchUpserter.php` *(chunked 250-row DB transactions, bulk `ST_MakePoint`, `ANALYZE places`)*

### Cache Service (`backend/app/Modules/Discovery/Services/` — separate file from Kidus)
- `SearchCacheService.php` *(grid-rounded cache key builder, TTL 300 s, version-key invalidation working on both Redis & DB cache)*

### Docs (`docs/`)
- `data-pipeline.md` *(update the run results table with real output, bounding box, neighborhood coverage breakdown, and ODbL 1.0 credit)*

---

## 3. Data & Privacy Rules

- Always keep OSM source attribution (`© OpenStreetMap contributors, ODbL 1.0`).
- **Never** invent opening hours or photos for OSM venues that lack them.
- Track counts across districts (e.g., Bole/Piassa vs. Asko/Winget/Saris) so we document mapping bias honestly in the final report.
- Never interpolate OSM venue names, phones, or coordinates directly into raw SQL — bind all parameters (`?`).
- Make sure `--dry-run` works cleanly without modifying the database.
- Round cache coordinates to 3 decimals (≈ 111 m) so exact user GPS coordinates are never stored in cache keys.

---

## 4. Integration Points (Coordinate Briefly)

- **With Woldemedihn:** Confirm exact `day_of_week` numbering (`0=Sun..6=Sat` or `1=Mon..7=Sun`) and `places` / `operating_hours` column names before writing `OpeningHoursParser` and `OsmBatchUpserter`.
- **With Kidus:** Share `SearchCacheService`'s method signatures so `SearchPlacesAction` calls it directly.
- **With Mitiku:** Let him know when `OsmDeduplicator`, `OsmValidator`, and `OpeningHoursParser` are ready so he can unit-test them!

---

## 5. Boundaries (Do NOT Edit)

- Woldemedihn's venue/menu/image controllers & `LeafletMap.jsx`
- Kidus's `SearchPlacesAction` (agree on the interface, Kidus calls `SearchCacheService`)
- `Identity/`, `Review/`, claims files, `backend/tests/`

---

## 6. Git Commands

```bash
git clone https://github.com/Kidkasam/DineSpot.git
cd DineSpot
git checkout develop
git pull origin develop
git checkout -b feature/osm-etl
# ...work in small commits...
git add <your-files>
git commit -m "Add idempotent osm:ingest pipeline and grid-rounded search cache"
git push -u origin feature/osm-etl
```
Then open a Pull Request: **`feature/osm-etl` → `develop`**.

---

## 7. Done When Checklist

- [ ] `php artisan osm:ingest` imports **≥ 1,000 real Addis Ababa venues** in **≤ 30 s** (record actual timing in `docs/data-pipeline.md`).
- [ ] Re-running `php artisan osm:ingest` produces **0 duplicate slugs/places**.
- [ ] Invalid out-of-bounds coordinates are dropped cleanly and logged.
- [ ] `--dry-run` and `--file=<cached.json>` fallback both work without crashing.
- [ ] `places.location` is populated in bulk and `ANALYZE places` runs cleanly.
- [ ] `SearchCacheService` works on both **Redis** and **database** cache stores and invalidates stale results after import/edit.
- [ ] `docs/data-pipeline.md` contains real run numbers & ODbL 1.0 credit.

## 8. Demo Video Talking Points (Week 8 & Week 14)

1. The **6-stage ETL pipeline** (Extract → Validate → Deduplicate → Batch Upsert → Geo-Index → Cache Flush) and why `O(⌈B / 250⌉)` batching beats per-row inserts.
2. Live run showing `osm:ingest` re-run producing **0 duplicates**, plus sample Addis Ababa coverage & ODbL 1.0 attribution.
3. How grid-rounded cache keys improve latency **while preserving user location privacy**.
