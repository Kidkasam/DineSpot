# Place Module

- **Owner:** Woldemedihn Mezene (`feature/place`) — with **Frezer Getachew** owning claim submission/approval endpoints (`FR-09`)
- **Requirements:** FR-05, FR-07 – FR-09
- **Responsibilities:**
  - Venue detail page API by unique URL slug
  - Verified owner management (venue details, 7-day operating hours, menu sections/items, Cloudinary photos)
  - Real-time UTC+3 (`Africa/Addis_Ababa`) *Open Now* check (including overnight shifts)
  - Ownership claims & transactional admin review (Frezer)
- **Subfolders:** `Actions/`, `Controllers/`, `DTOs/`, `Models/`, `Policies/`, `Requests/`, `Resources/`, `Routes/`, `Services/`, `Database/Migrations/`
- **Shared Contract:** See `docs/API_CONTRACT.md` and `docs/DB_SCHEMA.md`.
