# Search Performance Benchmarks

Owner: **Mitiku Tadesse** (`feature/qa-benchmarks`)

## Planned Methodology (Objective O1)

Compare three strategies across **5 Addis Ababa hub coordinates** (200 timed queries after 30 warm-ups) at **1,000**, **10,000**, and **50,000** rows:

1. **(A) Baseline:** Plain Haversine SQL scan on unindexed `latitude`/`longitude` columns.
2. **(B) DineSpot PostGIS:** GiST-indexed `ST_DWithin` + `<->` k-NN query.
3. **(C) DineSpot + Cache:** Repeated nearby search hitting area-rounded cache.

Metrics to record:
- Median / **p95** / p99 latency (ms)
- `EXPLAIN ANALYZE` plan (`Seq Scan` vs. `Index Scan`)
- Top-20 result distance error vs. baseline (`< 0.01 km`)
- Throughput at 50 concurrent users

## Results *(fill in with real measurements — do not estimate)*

| Dataset Size | Method | Plan | Median (ms) | p95 (ms) | p99 (ms) | Speedup vs. Baseline |
|---|---|---|---|---|---|---|
| 1,000 | Baseline / PostGIS / Cache | TBD | — | — | — | — |
| 10,000 | Baseline / PostGIS / Cache | TBD | — | — | — | — |
| 50,000 | Baseline / PostGIS / Cache | TBD | — | — | — | — |
