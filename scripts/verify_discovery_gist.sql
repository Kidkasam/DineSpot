-- Verify that DineSpot Discovery spatial queries hit the GiST index on places.location
-- Run against local Docker PostGIS once data is loaded:
--   docker exec -i dinespot-postgres psql -U dinespot -d dinespot < scripts/verify_discovery_gist.sql
--
-- Note: PostgreSQL may choose a Seq Scan on tiny tables (< ~200 rows) because scanning a
-- few pages is cheaper than walking an index. Load >= 1,000 venues (osm:ingest or benchmark
-- seed) before checking for "Index Scan using places_location_spatialindex".

\timing on

-- 1. Confirm PostGIS extension and GiST spatial index exist
SELECT extname, extversion FROM pg_extension WHERE extname = 'postgis';

SELECT indexname, indexdef
FROM   pg_indexes
WHERE  tablename = 'places' AND indexdef ILIKE '%gist%';

-- 2. Confirm row count and populated geography points
SELECT COUNT(*) AS total_places,
       COUNT(location) AS indexed_points
FROM   places
WHERE  is_active = TRUE;

-- 3. EXPLAIN ANALYZE: 2 km radius + k-NN nearest 20 around central Addis Ababa (9.0192, 38.7525)
EXPLAIN (ANALYZE, BUFFERS)
SELECT id, name, slug,
       ST_Distance(location, ST_SetSRID(ST_MakePoint(38.7525, 9.0192), 4326)::geography) / 1000.0 AS distance_km
FROM   places
WHERE  is_active = TRUE
  AND  location IS NOT NULL
  AND  ST_DWithin(location, ST_SetSRID(ST_MakePoint(38.7525, 9.0192), 4326)::geography, 2000)
ORDER BY location <-> ST_SetSRID(ST_MakePoint(38.7525, 9.0192), 4326)::geography
LIMIT  20;

-- 4. EXPLAIN ANALYZE: Non-indexed Haversine baseline (expected Seq Scan)
EXPLAIN (ANALYZE, BUFFERS)
SELECT id, name, slug,
       (6371.0 * acos(
           LEAST(1.0, GREATEST(-1.0,
               cos(radians(9.0192)) * cos(radians(latitude::double precision))
               * cos(radians(longitude::double precision) - radians(38.7525))
               + sin(radians(9.0192)) * sin(radians(latitude::double precision))
           ))
       )) AS distance_km
FROM   places
WHERE  is_active = TRUE
ORDER BY distance_km ASC
LIMIT  20;
