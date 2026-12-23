# DineSpot API Contract (`/api/v1`)

Shared endpoint list matching **FR-01 – FR-14** in the DineSpot PAD so backend and frontend modules stay in sync.

> **Conventions:** All responses are JSON. Protected routes require `Authorization: Bearer <token>` (Laravel Sanctum). List endpoints cap `per_page <= 50`. Default timezone for `"Open Now"` calculations is **`Africa/Addis_Ababa` (UTC+3)**.

## Health

| Method | Path | Auth | Purpose |
|---|---|---|---|
| `GET` | `/up` | Public | Health check (`HTTP 200`) |

## Discovery Module (`Kidus Yonas`)

| Method | Path | Auth | Purpose | Req |
|---|---|---|---|---|
| `GET` | `/api/v1/discovery/search` | Public | Radius (`ST_DWithin`), k-NN (`<->`), keyword, category, amenity, menu/price, photo filter, `open_now`, sort | FR-01–FR-05, FR-11 |
| `GET` | `/api/v1/discovery/suggestions` | Public | Autocomplete suggestions (place name & menu terms) | FR-04 |
| `GET` | `/api/v1/categories` | Public | List active venue categories | FR-03 |
| `GET` | `/api/v1/bookmarks` | Diner | List authenticated user's saved venues | FR-06 |
| `POST` | `/api/v1/places/{slug}/bookmark` | Diner | Toggle bookmark on a venue | FR-06 |

### Example `GET /api/v1/discovery/search` Query Params

- `lat`, `lng` *(float, WGS-84 SRID 4326)*
- `radius_km` *(float, e.g. `0.5` – `25`)*
- `q` *(string, keyword or menu item)*
- `category` *(string, category slug)*
- `open_now` *(boolean: `true` / `false`)*
- `min_price`, `max_price` *(numeric)*
- `has_photo` *(boolean)*
- `sort` *(`distance` \| `rating` \| `newest`)*
- `per_page` *(int, default `20`, max `50`)*, `page` *(int)*

## Place Module (`Woldemedihn Mezene` + `Frezer Getachew` for Claims)

| Method | Path | Auth | Purpose | Req |
|---|---|---|---|---|
| `GET` | `/api/v1/places/{slug}` | Public | Full venue detail (hours, menu sections/items, photos, distance, `is_open`) | FR-07 |
| `POST` | `/api/v1/places` | Owner / Admin | Create a venue listing | FR-08 |
| `PUT` | `/api/v1/places/{slug}` | Owner (own) / Admin | Update venue info | FR-08 |
| `PUT` | `/api/v1/places/{slug}/hours` | Owner (own) / Admin | Update 7-day schedule | FR-08 |
| `POST` | `/api/v1/places/{slug}/menu-sections` | Owner (own) / Admin | Create menu section | FR-08 |
| `POST` | `/api/v1/places/{slug}/menu-items` | Owner (own) / Admin | Add menu item | FR-08 |
| `POST` | `/api/v1/places/{slug}/images` | Owner (own) / Admin | Upload venue photo (Cloudinary) | FR-08 |
| `POST` | `/api/v1/places/{slug}/claims` | Diner / Owner | Submit ownership claim with verification details | FR-09 |
| `GET` | `/api/v1/admin/claims` | Admin (`403` otherwise) | List pending ownership claims | FR-09 |
| `POST` | `/api/v1/admin/claims/{id}/review` | Admin (`403` otherwise) | Approve or reject a claim inside a DB transaction | FR-09 |

## Identity Module (`Abigia Alemayehu`)

| Method | Path | Auth | Purpose | Req |
|---|---|---|---|---|
| `POST` | `/api/v1/auth/register` | Public (throttled) | Create diner account (bcrypt cost 12) | FR-12 |
| `POST` | `/api/v1/auth/login` | Public (`10/min`) | Issue Sanctum token; locks after 5 failures (`HTTP 423`) | FR-12, FR-13 |
| `POST` | `/api/v1/auth/logout` | Authenticated | Revoke current token | FR-12 |
| `GET` | `/api/v1/auth/google/redirect` | Public | Start Google OAuth 2.0 flow | FR-12 |
| `GET` | `/api/v1/auth/google/callback` | Public | Finish Google OAuth 2.0 flow | FR-12 |
| `POST` | `/api/v1/auth/forgot-password` | Public (`5/min`) | Always returns generic success message (prevents email guessing) | FR-13 |
| `POST` | `/api/v1/auth/reset-password` | Public (`5/min`) | Validate token, update password, revoke old tokens | FR-13 |
| `GET` | `/api/v1/auth/me` | Authenticated | Return current user profile & role | FR-12 |

## Review Module (`Frezer Getachew`)

| Method | Path | Auth | Purpose | Req |
|---|---|---|---|---|
| `GET` | `/api/v1/places/{slug}/reviews` | Public | List published reviews & rating summary | FR-14 |
| `POST` | `/api/v1/places/{slug}/reviews` | Diner | Submit 1–5 star rating and review | FR-14 |
| `PUT` | `/api/v1/reviews/{id}` | Author | Update own review | FR-14 |
| `DELETE` | `/api/v1/reviews/{id}` | Author / Admin | Delete review | FR-14 |
| `POST` | `/api/v1/places/{slug}/rating` | Diner | Submit/update quick 1–5 star rating | FR-14 |

## Standard Error Codes

- `401` Unauthenticated
- `403` Forbidden (wrong role or not venue owner)
- `404` Not found
- `422` Validation error (invalid coordinates, fields, rating outside 1–5)
- `423` Locked (account locked after 5 failed login attempts)
- `429` Too many requests (rate limiter hit)
