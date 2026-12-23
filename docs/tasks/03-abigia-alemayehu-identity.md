# Task Guide — Abigia Alemayehu

- **Name & Student ID:** Abigia Alemayehu (`Ugr/33835/16`)
- **Formal Role:** Project Manager / Scrum Master
- **Workstream:** `Identity` Module (Auth, OAuth 2.0, Lockout, Password Reset, RBAC) + Sprint Management
- **Git Branch:** `feature/identity` *(branch from `develop`, PR back into `develop`)*
- **Repo:** https://github.com/Kidkasam/DineSpot
- **Requirements Owned:** **FR-12, FR-13, NFR-04**, Objective **O5**, plus **Risk R4** (scope creep) & **Risk R6** (Git contributions)

---

## 1. Core Responsibilities

1. **Authentication & Security (`Identity` module):**
   - Registration, login, and logout using **Laravel Sanctum** bearer tokens and **bcrypt cost 12** password hashing.
   - **Google OAuth 2.0** sign-in flow (`redirect` + `callback`, linked via `oauth_accounts`).
   - **Brute-force protection:** `10/min` login throttle + **5 failed attempts lock the account (`HTTP 423`)** and send a signed unlock/rescue email via Resend.
   - **Safe password reset:** `5/min` throttle, **always return the exact same message** whether the email exists or not (prevents email enumeration), invalidate old tokens on reset.
   - **Role-Based Access Control (RBAC):** `EnsureRole` middleware in `backend/app/Http/Middleware/` (`diner` / `owner` / `admin`) returning `HTTP 403` for unauthorized roles.
2. **Auth & Profile Frontend:**
   - Login, Register, OAuth Callback, Forgot Password, Reset Password, and Profile pages + global `AuthContext` and `useAuth` hook.
3. **Project Management / Scrum Master:**
   - Set up GitHub Issues + Project board (`Backlog` → `In Progress` → `In Review` → `Done`) mapped to all 6 members' tasks.
   - Review the **GitHub Contributors / Insights graph bi-weekly** so **≥ 80% of the team** (aim for all 6!) has steady merged PRs.
   - Enforce scope discipline against the approved abstract (keep social feeds & vouchers deferred — **feature freeze at Week 11**).

---

## 2. Exact Backend Folders & Files

### Shared Middleware (`backend/app/Http/Middleware/`)
- `EnsureRole.php` *(enforces `role:admin`, `role:owner`, etc. — returns `HTTP 403`)*
- `TrustProxies` config / security headers check (coordinate with Kidus in `bootstrap/app.php`)

### `backend/app/Modules/Identity/` *(all 11 subfolders + `Notifications/` + ServiceProvider)*
- `IdentityServiceProvider.php` *(binds `UserQueryInterface` → `UserQueryService`, loads routes & migrations)*
- `MODULE.md` *(already created)*
- `Database/Migrations/`:
  - `*_create_users_table.php` *(`id`, `name`, `email` UNIQUE, `password`, `role` default `'diner'`, `email_verified_at`, `locked_at`, `remember_token`, timestamps)*
  - `*_create_oauth_accounts_table.php` *(`id`, `user_id` FK, `provider`, `provider_id`, UNIQUE `provider`+`provider_id`)*
  - `*_create_password_reset_tokens_table.php`
- `Models/`:
  - `User.php` *(Sanctum `HasApiTokens`, hides `password` & `remember_token` from JSON, helper `isAdmin()` / `isOwner()` / `isLocked()`)*
  - `OAuthAccount.php`
- `Contracts/`:
  - `UserQueryInterface.php`
- `DTOs/`:
  - `RegisterUserDTO.php`
  - `LoginDTO.php`
  - `UpdateProfileDTO.php`
- `Notifications/`:
  - `AccountLockedRescueNotification.php` *(signed temporary unlock URL sent via Resend)*
  - `ResetPasswordNotification.php` *(links to frontend `/reset-password?token=...&email=...`)*
- `Actions/`:
  - `RegisterUserAction.php` *(always hashes with bcrypt-12; never lets client self-assign `admin`!)*
  - `LoginUserAction.php` *(checks lock state, increments failure counter, locks at 5 tries → `HTTP 423` + sends notification, issues Sanctum token)*
  - `LogoutUserAction.php` *(revokes active token)*
  - `GoogleOAuthCallbackAction.php` *(links or creates user safely)*
  - `SendPasswordResetLinkAction.php` *(constant/generic response regardless of email existence)*
  - `ResetPasswordAction.php` *(validates token, updates bcrypt-12 hash, revokes all old Sanctum tokens, clears lock if appropriate)*
  - `UpdateProfileAction.php`
- `Services/`:
  - `UserQueryService.php`
- `Policies/`:
  - `UserPolicy.php`
- `Requests/`:
  - `RegisterRequest.php` *(strong password rules, unique email)*
  - `LoginRequest.php`
  - `ForgotPasswordRequest.php`
  - `ResetPasswordRequest.php`
  - `UpdateProfileRequest.php` *(never allow changing `role` directly!)*
- `Resources/`:
  - `UserResource.php` *(never returns `password`)*
- `Controllers/`:
  - `AuthController.php` *(register, login, logout, me)*
  - `GoogleOAuthController.php` *(redirect, callback)*
  - `PasswordResetController.php` *(forgot, reset)*
  - `ProfileController.php` *(update profile, signed unlock endpoint)*
- `Routes/`:
  - `api.php` *(with `throttle:10,1` on login and `throttle:5,1` on forgot/reset)*

---

## 3. Exact Frontend Folders & Files (`frontend/src/modules/identity/`)

- `api/identityApi.js`
- `context/AuthContext.jsx` *(holds `user`, `token`, `login`, `logout`, `refreshMe`)*
- `hooks/useAuth.js`
- `components/`:
  - `GoogleLoginButton.jsx`
  - `PasswordStrengthHint.jsx` *(optional clean UX helper)*
- `pages/`:
  - `LoginPage.jsx` *(handles `422`, `423` locked banner, and `429` rate limit cleanly)*
  - `RegisterPage.jsx`
  - `OAuthCallbackPage.jsx`
  - `ForgotPasswordPage.jsx`
  - `ResetPasswordPage.jsx`
  - `ProfilePage.jsx`

### PM / Scrum Deliverables
- GitHub Issues created for all 6 members (linked to their `feature/*` branches)
- GitHub Project board updated weekly
- Bi-weekly Git contribution check note (post in group chat / share with Frezer)

---

## 4. API Endpoints Owned

| Method | Path | Auth | Notes |
|---|---|---|---|
| `POST` | `/api/v1/auth/register` | Public (throttled) | Always assigns `diner` role |
| `POST` | `/api/v1/auth/login` | Public (`10/min`) | `HTTP 423` on 5th failed try |
| `POST` | `/api/v1/auth/logout` | Authenticated | Revokes current token |
| `GET` | `/api/v1/auth/me` | Authenticated | Current user + role |
| `GET` | `/api/v1/auth/google/redirect` | Public | Starts OAuth 2.0 flow |
| `GET` | `/api/v1/auth/google/callback` | Public | Completes OAuth 2.0 flow |
| `POST` | `/api/v1/auth/forgot-password` | Public (`5/min`) | Same message whether email exists or not |
| `POST` | `/api/v1/auth/reset-password` | Public (`5/min`) | Resets password + revokes old tokens |
| `PUT` | `/api/v1/profile` | Authenticated | Update name/profile (cannot change `role`) |

---

## 5. Security Checklist (STRIDE / OWASP)

- Never trust `role` from request body on register/profile update.
- Return identical status + message on `forgot-password` for known and unknown emails.
- Revoke all Sanctum tokens on password reset.
- Verify no OAuth secret or Resend API key is ever committed (`backend/.env.example` holds empty placeholders only).
- Ensure `/admin/*` endpoints wired to `EnsureRole:admin` return `HTTP 403` for diners/owners.

---

## 6. Boundaries (Do NOT Edit)

- `Discovery/`, `Place/`, `Review/`, `osm:ingest`, `frontend/src/shared/map/`, `backend/tests/` (coordinate with Mitiku so he can write auth security tests against your endpoints!).

---

## 7. Git Commands

```bash
git clone https://github.com/Kidkasam/DineSpot.git
cd DineSpot
git checkout develop
git pull origin develop
git checkout -b feature/identity
# ...work in small commits...
git add <your-files>
git commit -m "Add Sanctum auth, bcrypt-12 hashing, lockout, and password reset"
git push -u origin feature/identity
```
Then open a Pull Request: **`feature/identity` → `develop`**.

---

## 8. Done When Checklist

- [ ] Register, login, logout, and `/auth/me` work with Sanctum + bcrypt-12.
- [ ] 5 wrong passwords return `HTTP 423` and trigger rescue notification (tested with mail log/Resend).
- [ ] Forgot-password returns the same generic message for existing & non-existing emails (`5/min`).
- [ ] Password reset updates password and invalidates old tokens.
- [ ] Google OAuth 2.0 redirect + callback flow implemented and documented in `.env.example`.
- [ ] `EnsureRole` returns `HTTP 403` for non-admin users on admin routes.
- [ ] All auth pages render cleanly and handle `422`/`423`/`429` states.
- [ ] GitHub Project board tracks Sprint 1–4 tasks across all 6 members.

## 9. Demo Video Talking Points (Week 8 & Week 14)

1. How **STRIDE** & **OWASP Top 10** shaped our login rate limits, `HTTP 423` lockout, non-enumerating password reset, and RBAC.
2. Live demo of signup/login, wrong-password lockout, and password reset.
3. Brief summary of our **Scrum sprint process**, GitHub board, and team commit balance.
