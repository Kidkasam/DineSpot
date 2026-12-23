# Team Workflow & Git Rules

All 6 members contribute real, reviewed work on their own branches so our Git history stays clean and every member can explain their own module during the **Week 8 Mid-Review** and **Week 14 Demo Video**.

## Workstream Assignments

| Member | Branch | Scope |
|---|---|---|
| **Kidus Yonas** *(Lead Architect)* | `feature/discovery` | Core setup, migrations, `backend/app/Modules/Discovery/`, `frontend/src/modules/discovery/`, `frontend/src/modules/bookmarks/` |
| **Woldemedihn Mezene** *(Docs & FE)* | `feature/place` | `backend/app/Modules/Place/` (venues, menus, hours, photos), `frontend/src/modules/places/`, `frontend/src/shared/map/`, `README.md` |
| **Abigia Alemayehu** *(PM / Scrum)* | `feature/identity` | `backend/app/Modules/Identity/`, `frontend/src/modules/identity/`, GitHub Issues / Project board |
| **Frezer Getachew** *(Coordinator)* | `feature/review-claims` | `backend/app/Modules/Review/`, claim endpoints, `frontend/src/modules/reviews/`, `frontend/src/modules/admin/`, advisor comms |
| **Bilal Usman** *(Data Engineer)* | `feature/osm-etl` | `osm:ingest` command, validation/deduplication, opening-hours parser, cache invalidation, `docs/data-pipeline.md` |
| **Mitiku Tadesse** *(QA Lead)* | `feature/qa-benchmarks` | `backend/tests/`, `phpunit.xml`, search benchmark command, `docs/benchmarks/` |

## Git Branching Rules

1. **Never push directly to `main`.**
2. **Always branch from an up-to-date `develop`:**
   ```bash
   git checkout develop
   git pull origin develop
   git checkout -b feature/<your-module>
   ```
3. **Commit small, clear changes often:**
   ```bash
   git add <your-files>
   git commit -m "Add PostGIS radius filter to SearchPlacesAction"
   git push -u origin feature/<your-module>
   ```
4. **Open a Pull Request into `develop`** using the PR template checklist.
5. **Wait for review** before merging. Keep changes inside your assigned module whenever possible to avoid merge conflicts.
6. **At milestones (Week 8, Week 14):** Lead Architect merges `develop` → `main` via PR.

## Initializing Frameworks (Sprint 1 Step 1)

- **Backend (Laravel 12):** run inside a temporary folder and move framework files into `backend/` (preserving `backend/app/Modules/` and `backend/.env.example`), or run `composer create-project laravel/laravel:^12.0` cleanly before building modules.
- **Frontend (React 18 + Vite + Tailwind):** run `npm create vite@latest` into `frontend/` (preserving `frontend/src/modules/`, `frontend/src/shared/`, and `frontend/.env.example`).

## Milestones

- **Week 4:** PAD submitted + `develop` skeleton ready
- **Week 8:** Mid-Project Review (working search, map, *Open Now*, OSM import, initial benchmarks)
- **Week 11:** Feature freeze (bug fixes, test coverage, deploy polish only)
- **Week 14:** Public GitHub repo + 10–15 min YouTube Demo Video (all 6 members speaking)
