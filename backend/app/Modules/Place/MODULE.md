# Place Module

- **Owner:** Woldemedihn Mezene (`feature/place`) — with **Frezer Getachew** owning claim files (`FR-09`) and **Bilal Usman** owning OSM import services
- **Requirements:** FR-05, FR-07 – FR-09
- **Responsibilities:**
  - Venue detail page API by unique URL slug
  - Verified owner management (venue details, 7-day operating hours, menu sections/items, Cloudinary photos via `app/Support/Storage/`)
  - Real-time UTC+3 (`Africa/Addis_Ababa`) *Open Now* check (including overnight shifts)
  - Ownership claims & transactional admin review (Frezer)
  - OSM fetcher, validator, deduplicator, parser & batch upserter in `Services/` (Bilal)
- **Structure:** `PlaceServiceProvider.php`, `Actions/`, `Contracts/`, `Controllers/`, `Database/Migrations/`, `DTOs/`, `Models/`, `Policies/`, `Requests/`, `Resources/`, `Routes/`, `Services/`
- **Shared Contract:** See `docs/API_CONTRACT.md` and `docs/DB_SCHEMA.md`.
