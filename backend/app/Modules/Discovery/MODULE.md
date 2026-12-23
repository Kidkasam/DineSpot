# Discovery Module

- **Owner:** Kidus Yonas (`feature/discovery`)
- **Requirements:** FR-01 – FR-06, FR-11
- **Responsibilities:**
  - PostGIS radius search (`ST_DWithin`) and nearest-neighbor (`<->` k-NN) queries
  - Multi-filter discovery (keyword, category, amenity, menu/price, photo filter, `open_now`, sort)
  - Search suggestions, category listing, and user bookmarks
  - Area-rounded search caching & invalidation (`Services/SearchCacheService.php` — owned by Bilal)
- **Structure:** `DiscoveryServiceProvider.php`, `Actions/`, `Contracts/`, `Controllers/`, `Database/Migrations/`, `DTOs/`, `Models/`, `Policies/`, `Requests/`, `Resources/`, `Routes/`, `Services/`
- **Shared Contract:** See `docs/API_CONTRACT.md` and `docs/DB_SCHEMA.md`.
