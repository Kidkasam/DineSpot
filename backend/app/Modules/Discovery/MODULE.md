# Discovery Module

- **Owner:** Kidus Yonas (`feature/discovery`)
- **Requirements:** FR-01 – FR-06, FR-11
- **Responsibilities:**
  - PostGIS radius search (`ST_DWithin`) and nearest-neighbor (`<->` k-NN) queries
  - Multi-filter discovery (keyword, category, amenity, menu/price, photo filter, `open_now`, sort)
  - Search suggestions, category listing, and user bookmarks
  - Area-rounded search caching & invalidation (coordinating with Bilal's `osm:ingest`)
- **Subfolders:** `Actions/`, `Controllers/`, `DTOs/`, `Models/`, `Requests/`, `Resources/`, `Routes/`, `Services/`, `Database/Migrations/`
- **Shared Contract:** See `docs/API_CONTRACT.md` and `docs/DB_SCHEMA.md`.
