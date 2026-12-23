# Task Guide — Frezer Getachew

- **Name & Student ID:** Frezer Getachew (`UGR/34472/16`)
- **Formal Role:** Project Coordinator (Representative — confirmed on Coordio)
- **Workstream:** `Review` Module (Ratings & Reviews) + Place Claims & Admin Review + Formal Coordinator Duties
- **Git Branch:** `feature/review-claims` *(branch from `develop`, PR back into `develop`)*
- **Repo:** https://github.com/Kidkasam/DineSpot
- **Requirements Owned:** **FR-09, FR-14**, PAD submission, advisor communication, **Week 8** & **Week 14** coordination

---

## 1. Core Responsibilities

1. **`Review` Module (1–5 Ratings & Reviews — Backend + Frontend):**
   - Let authenticated diners post, edit (own only), and delete (own or admin) short venue reviews with 1–5 star ratings.
   - Maintain quick 1–5 star rating upsert (`place_ratings`, unique per `user_id` + `place_id`) and compute average rating / review count summary.
2. **Venue Ownership Claims & Admin Review (`FR-09`):**
   - Separate claim files inside `backend/app/Modules/Place/` (so you do **not** collide with Woldemedihn's files).
   - Let diners/owners submit a claim on an unclaimed venue with verification reference (`verification_doc_ref`).
   - Build Admin endpoints (`GET /api/v1/admin/claims`, `POST /api/v1/admin/claims/{id}/review`) guarded by **Abigia's `EnsureRole:admin` middleware** (`HTTP 403` otherwise).
   - Perform claim approval inside **one atomic DB transaction** (mark `is_verified=true`, set `claimed_by_id`, set `user_id`, upgrade role to `owner` if diner, save review note & timestamp).
   - **Privacy rule:** NEVER expose `verification_doc_ref` on any public API endpoint!
3. **Frontend Reviews & Admin Claims UI:**
   - Star rating component, rating summary, review list, review form, Claim Place modal, and Admin Claims Review page.
4. **Formal Project Coordinator Duties:**
   - Confirm team names/IDs/roles and submit the finalized **DineSpot PAD PDF** *(once cleaned of any leftover references & Advisor updated)*.
   - Lead all formal emails/meetings with the **Faculty Advisor** and book the **Week 8 Mid-Project Review**.
   - Keep `docs/meeting-notes.md` and `CHANGELOG.md` updated, and draft the **Week 14 demo video script & narration outline** (all 6 members speaking, 10–15 min MP4 on YouTube).

---

## 2. Exact Backend Folders & Files

### `backend/app/Modules/Review/` *(all 11 subfolders + ServiceProvider)*
- `ReviewServiceProvider.php` *(binds `ReviewQueryInterface` → `ReviewQueryService`, loads routes & migrations)*
- `MODULE.md` *(already created)*
- `Database/Migrations/`:
  - `*_create_reviews_table.php` *(`id`, `place_id` FK, `user_id` FK, `rating` `1..5`, `comment`, `is_published` default `true`, timestamps, INDEX `place_id`+`is_published`)*
  - `*_create_place_ratings_table.php` *(`id`, `user_id` FK, `place_id` FK, `rating` `1..5`, UNIQUE `user_id`+`place_id`)*
- `Models/`:
  - `Review.php`
  - `PlaceRating.php`
- `Contracts/`:
  - `ReviewQueryInterface.php`
- `DTOs/`:
  - `CreateReviewDTO.php`
- `Actions/`:
  - `ListPlaceReviewsAction.php`
  - `CreateReviewAction.php`
  - `UpdateReviewAction.php`
  - `DeleteReviewAction.php`
  - `SubmitPlaceRatingAction.php` *(upsert unique per user/place)*
  - `GetPlaceRatingSummaryAction.php` *(avg rating + count)*
- `Services/`:
  - `ReviewQueryService.php`
- `Policies/`:
  - `ReviewPolicy.php` *(author only for update; author or admin for delete)*
  - `PlaceRatingPolicy.php`
- `Requests/`:
  - `StoreReviewRequest.php` *(`rating` integer `min:1|max:5`, sanitized comment length)*
  - `UpdateReviewRequest.php`
  - `SubmitPlaceRatingRequest.php`
- `Resources/`:
  - `ReviewResource.php`
  - `PlaceRatingResource.php`
- `Controllers/`:
  - `ReviewController.php`
  - `PlaceRatingController.php`
- `Routes/`:
  - `api.php`

### Claim Slice Inside `backend/app/Modules/Place/` *(separate files — zero overlap with Woldemedihn)*
- `Database/Migrations/`:
  - `*_add_claim_fields_to_places_table.php` *(`claimed_by_id` FK nullable, `verification_status` default `'unclaimed'`, `verification_doc_ref` nullable, `verification_note` nullable, `verified_at` nullable)*
- `Actions/`:
  - `SubmitClaimAction.php`
  - `ApproveOrRejectClaimAction.php` *(wrapped in `DB::transaction()`)*
- `Policies/`:
  - `ClaimPolicy.php` *(admin only for review; reject claiming an already-verified place)*
- `Requests/`:
  - `SubmitClaimRequest.php`
  - `ReviewClaimRequest.php` *(`decision`: `approve` | `reject`, optional `note`)*
- `Resources/`:
  - `ClaimResource.php` *(admin endpoint only — never returns private doc fields on public routes)*
- `Controllers/`:
  - `ClaimController.php`
  - `AdminClaimController.php`
- `Routes/`:
  - `claims.php` *(required from `Place/Routes/api.php` with one clean line coordinated with Woldemedihn)*

---

## 3. Exact Frontend Folders & Files (`frontend/src/`)

- `modules/reviews/`:
  - `api/reviewApi.js`
  - `components/StarRating.jsx`
  - `components/ReviewSummary.jsx`
  - `components/ReviewList.jsx`
  - `components/ReviewForm.jsx`
- `modules/admin/`:
  - `api/claimsApi.js`
  - `components/ClaimPlaceModal.jsx` *(triggered from unclaimed venue page)*
  - `pages/AdminClaimsPage.jsx` *(approve / reject queue guarded by `AdminRoute`)*

### Coordinator Docs
- `docs/meeting-notes.md` *(advisor check-ins, decisions, Week 8 review agenda)*
- `CHANGELOG.md` *(Week 4 / Week 8 / Week 11 / Week 14 milestones)*
- `docs/demo-script.md` *(10–15 min Week 14 video plan showing every member's speaking slot)*

---

## 4. API Endpoints Owned

| Method | Path | Auth | Notes |
|---|---|---|---|
| `GET` | `/api/v1/places/{slug}/reviews` | Public | Published reviews + rating summary |
| `POST` | `/api/v1/places/{slug}/reviews` | Diner | `rating` 1–5 |
| `PUT` | `/api/v1/reviews/{id}` | Author | `HTTP 403` for non-author |
| `DELETE` | `/api/v1/reviews/{id}` | Author / Admin | `HTTP 403` otherwise |
| `POST` | `/api/v1/places/{slug}/rating` | Diner | Upsert quick 1–5 rating |
| `POST` | `/api/v1/places/{slug}/claims` | Diner / Owner | Submit claim on unclaimed place |
| `GET` | `/api/v1/admin/claims` | Admin (`403` otherwise) | Pending claims list |
| `POST` | `/api/v1/admin/claims/{id}/review` | Admin (`403` otherwise) | Atomic approve/reject transaction |

---

## 5. Boundaries (Do NOT Edit)

- Woldemedihn's venue/menu/hours/image files in `Place/` & `LeafletMap.jsx`
- `Discovery/`, `Identity/` (only use `EnsureRole:admin` middleware), `osm:ingest`, `backend/tests/`

---

## 6. Git Commands

```bash
git clone https://github.com/Kidkasam/DineSpot.git
cd DineSpot
git checkout develop
git pull origin develop
git checkout -b feature/review-claims
# ...work in small commits...
git add <your-files>
git commit -m "Implement Review module and transactional business claims"
git push -u origin feature/review-claims
```
Then open a Pull Request: **`feature/review-claims` → `develop`**.

---

## 7. Done When Checklist

- [ ] Ratings reject values outside `1–5` (`HTTP 422`); duplicate quick ratings update instead of duplicating rows.
- [ ] Users can edit/delete only their own reviews (`HTTP 403` otherwise; admin can delete).
- [ ] Claim approval updates `places` + owner role inside **one DB transaction** (rolls back cleanly on error).
- [ ] Non-admins hitting `/api/v1/admin/claims*` receive `HTTP 403`.
- [ ] `verification_doc_ref` never appears in public API JSON.
- [ ] Reviews UI, Claim modal, and Admin Claims page work cleanly end-to-end.
- [ ] PAD submitted, advisor meetings logged, and Week 8/14 agendas drafted.

## 8. Demo Video Talking Points (Week 8 & Week 14)

1. Problem statement, approved abstract scope, and why we deferred social feeds & vouchers.
2. Live demo of submitting a 1–5 review, claiming an unclaimed venue, and approving it as admin.
3. Ethics/privacy note on hiding private verification documents + team reflection & future work.
