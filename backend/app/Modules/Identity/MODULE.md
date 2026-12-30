# Identity Module

- **Owner:** Abigia Alemayehu (`feature/identity`)
- **Requirements:** FR-12, FR-13
- **Responsibilities:**
  - Registration & login (Laravel Sanctum tokens, bcrypt cost 12)
  - Google OAuth 2.0 sign-in flow
  - Login rate-limiting (`10/min`), 5-attempt account lockout (`HTTP 423`) + rescue email (`Notifications/`)
  - Password reset flow (always generic response to avoid email enumeration; `5/min` throttle)
  - Shared role middleware in `backend/app/Http/Middleware/` (`diner` / `owner` / `admin`)
- **Structure:** `IdentityServiceProvider.php`, `Actions/`, `Contracts/`, `Controllers/`, `Database/Migrations/`, `DTOs/`, `Models/`, `Notifications/`, `Policies/`, `Requests/`, `Resources/`, `Routes/`, `Services/`
- **Shared Contract:** See `docs/API_CONTRACT.md` and `docs/DB_SCHEMA.md`.
