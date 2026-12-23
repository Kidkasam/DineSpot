# OpenStreetMap Data Pipeline (`osm:ingest`)

Owner: **Bilal Usman** (`feature/osm-etl`)

## Pipeline Stages

1. **Extract** — Fetch `restaurant`, `cafe`, `bakery`, and `fast_food` records for Addis Ababa from OpenStreetMap (Overpass API / extract).
2. **Validate** — Check required fields and keep only WGS-84 coordinates inside the configured Addis Ababa bounding box (`OSM_BBOX_*`).
3. **Deduplicate** — Match by `source_external_id`, slug, and 50 m spatial proximity so re-runs produce **0 duplicates**.
4. **Batch Upsert** — Insert/update venues, categories, and parsed opening hours in chunks (e.g. 250 rows) inside DB transactions.
5. **Geo-Index** — Bulk populate `places.location` via `ST_SetSRID(ST_MakePoint(lng, lat), 4326)::geography` and run `ANALYZE places`.
6. **Invalidate Cache** — Bump search cache version / flush stale entries.

## Run Results Log *(fill in once implemented)*

| Run Date | Source | Raw Records | Kept | Duplicates Skipped | Duration (s) | Notes |
|---|---|---|---|---|---|---|
| TBD | OSM Overpass / extract | — | — | — | — | Target: ≥ 1,000 venues in ≤ 30 s |

## Attribution

All imported venue listings come from **© OpenStreetMap contributors (ODbL 1.0)** — https://www.openstreetmap.org/copyright.
