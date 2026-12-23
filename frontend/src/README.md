# Frontend Structure (`frontend/src/`)

| Folder | Owner | Branch | Scope |
|---|---|---|---|
| `api/` | Kidus Yonas | `feature/discovery` | Shared Axios API client & auth interceptor |
| `modules/discovery/{api,components,pages}/` | Kidus Yonas | `feature/discovery` | Home, Search/Nearby page, filter bar, venue cards, loading/empty states |
| `modules/bookmarks/{components,context,pages}/` | Kidus Yonas | `feature/discovery` | Bookmark button, context, Saved Places page |
| `modules/places/{api,components,pages}/` | Woldemedihn Mezene | `feature/place` | Venue detail page, menu list, weekly schedule, photos |
| `modules/identity/{api,components,context,hooks,pages}/` | Abigia Alemayehu | `feature/identity` | Login, register, OAuth callback, forgot/reset password, profile |
| `modules/reviews/{api,components}/` | Frezer Getachew | `feature/review-claims` | Rating summary, review list & form |
| `modules/admin/pages/` | Frezer Getachew | `feature/review-claims` | Admin claim review page |
| `shared/{map,utils}/` | Woldemedihn Mezene | `feature/place` | Leaflet map (Mapbox + CARTO fallback + visible ODbL 1.0 credit) & format helpers |
| `shared/{components,hooks,layouts,pages,ui}/` | Kidus Yonas | `feature/discovery` | Navbar, footer, route guards, layouts, error/not-found pages, UI primitives |
