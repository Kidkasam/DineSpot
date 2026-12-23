# DineSpot Database Schema (BCNF + PostGIS)

Core schema specification matching **Figure 3** of the DineSpot PAD. Generic social feed and voucher tables are excluded.

> **Spatial Requirement:** Enable `CREATE EXTENSION IF NOT EXISTS postgis;` before creating `places`. Store coordinates in `WGS-84 (SRID 4326)` and add a **GiST** index on `places.location`.

## Core Tables (13 Active Tables)

### 1. `users`
- `id` (BIGINT, PK)
- `name` (VARCHAR)
- `email` (VARCHAR, UNIQUE)
- `password` (VARCHAR, bcrypt cost 12)
- `role` (VARCHAR: `diner` | `owner` | `admin`, default `diner`)
- `email_verified_at` (TIMESTAMP, nullable)
- `locked_at` (TIMESTAMP, nullable)
- `timestamps`

### 2. `oauth_accounts`
- `id` (BIGINT, PK)
- `user_id` (BIGINT, FK → `users.id`)
- `provider` (VARCHAR, e.g. `google`)
- `provider_id` (VARCHAR)
- UNIQUE (`provider`, `provider_id`)

### 3. `places` *(Core Aggregate Root)*
- `id` (BIGINT, PK)
- `user_id` (BIGINT, FK → `users.id`, nullable for imported venues)
- `claimed_by_id` (BIGINT, FK → `users.id`, nullable)
- `name` (VARCHAR)
- `slug` (VARCHAR, UNIQUE)
- `address` (TEXT, nullable)
- `latitude` (DECIMAL(10, 8))
- `longitude` (DECIMAL(11, 8))
- `location` (`GEOGRAPHY(POINT, 4326)`, **GiST INDEX**)
- `phone` (VARCHAR, nullable)
- `website` (VARCHAR, nullable)
- `is_active` (BOOLEAN, default `true`)
- `is_verified` (BOOLEAN, default `false`)
- `verification_status` (VARCHAR: `unclaimed` | `pending` | `verified` | `rejected`, default `unclaimed`)
- `verification_doc_ref` (VARCHAR, nullable — **never exposed on public APIs**)
- `source_external_id` (VARCHAR, nullable — OSM node/way ID for idempotent imports)
- `timestamps`

### 4. `operating_hours`
- `id` (BIGINT, PK)
- `place_id` (BIGINT, FK → `places.id`)
- `day_of_week` (SMALLINT, `0`–`6`, Sunday=0 or ISO — keep consistent across parser/tests)
- `opens_at` (TIME, nullable)
- `closes_at` (TIME, nullable)
- `is_closed` (BOOLEAN, default `false`)
- UNIQUE (`place_id`, `day_of_week`)

### 5. `place_images`
- `id` (BIGINT, PK)
- `place_id` (BIGINT, FK → `places.id`)
- `image_url` (TEXT)
- `is_cover` (BOOLEAN, default `false`)
- `display_order` (INT, default `0`)

### 6. `menu_sections`
- `id` (BIGINT, PK)
- `place_id` (BIGINT, FK → `places.id`)
- `name` (VARCHAR)
- `display_order` (INT, default `0`)

### 7. `menu_items` *(BCNF: references `menu_sections` only, not `place_id`)*
- `id` (BIGINT, PK)
- `menu_section_id` (BIGINT, FK → `menu_sections.id`)
- `name` (VARCHAR)
- `price` (DECIMAL(8, 2))
- `description` (TEXT, nullable)
- `image_url` (TEXT, nullable)
- `is_available` (BOOLEAN, default `true`)

### 8. `categories`
- `id` (BIGINT, PK)
- `parent_id` (BIGINT, FK → `categories.id`, nullable)
- `name` (VARCHAR)
- `slug` (VARCHAR, UNIQUE)
- `icon` (VARCHAR, nullable)
- `is_active` (BOOLEAN, default `true`)

### 9. `category_place` *(M:N)*
- `category_id` (BIGINT, FK → `categories.id`)
- `place_id` (BIGINT, FK → `places.id`)
- PK (`category_id`, `place_id`)

### 10. `amenities`
- `id` (BIGINT, PK)
- `name` (VARCHAR)
- `slug` (VARCHAR, UNIQUE)
- `icon` (VARCHAR, nullable)

### 11. `amenity_place` *(M:N)*
- `amenity_id` (BIGINT, FK → `amenities.id`)
- `place_id` (BIGINT, FK → `places.id`)
- PK (`amenity_id`, `place_id`)

### 12. `place_bookmarks`
- `id` (BIGINT, PK)
- `user_id` (BIGINT, FK → `users.id`)
- `place_id` (BIGINT, FK → `places.id`)
- UNIQUE (`user_id`, `place_id`)

### 13. `reviews` & `place_ratings`
- **`reviews`:** `id` (PK), `place_id` (FK), `user_id` (FK), `rating` (SMALLINT `1`–`5`), `comment` (TEXT), `is_published` (BOOLEAN), `timestamps`, INDEX (`place_id`, `is_published`)
- **`place_ratings`:** `id` (PK), `user_id` (FK), `place_id` (FK), `rating` (SMALLINT `1`–`5`), UNIQUE (`user_id`, `place_id`)

## Core Spatial Query Pattern

```sql
SELECT id, name, slug,
       ST_Distance(location, ST_SetSRID(ST_MakePoint(:lng, :lat), 4326)::geography) / 1000.0 AS distance_km
FROM   places
WHERE  is_active = TRUE
  AND  location IS NOT NULL
  AND  ST_DWithin(location, ST_SetSRID(ST_MakePoint(:lng, :lat), 4326)::geography, :radius_m)
ORDER BY location <-> ST_SetSRID(ST_MakePoint(:lng, :lat), 4326)::geography
LIMIT  :k;
```

Always bind parameters (`:lng`, `:lat`, `:radius_m`, `:k`) — never interpolate user input into raw SQL.
