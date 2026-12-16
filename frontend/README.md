# Art Gallery Management - React frontend

React JS frontend for the Art Gallery Management backend (Spring Boot, PostgreSQL).
It shows the exact messages and status codes returned by the API (201, 400, 404, 409)
and includes a login page with role-based access.

## Run

1. Start PostgreSQL and the Spring Boot backend (it listens on **port 8000**).
2. In this folder:

```bash
npm install
npm run dev
```

3. Open http://localhost:5173 and sign in.

In development every request to `/api` is forwarded to `http://localhost:8000` by the Vite
proxy (`vite.config.js`), so the backend needs no CORS setting. For a production build copy
`.env.example` to `.env`, set `VITE_API_URL`, run `npm run build`, and add CORS to the backend.

## Styling

Styled with Tailwind CSS v4 (`@tailwindcss/vite` plugin). Colours and fonts are defined in the `@theme`
block of `src/styles.css`; repeated class sets and the `Button`, `Input` and `Select` primitives are in
`src/components/ui.jsx`.

## Authentication and authorization

Roles (from the SRS):

| Role | Can do |
|---|---|
| ADMIN | Everything: all pages, create / edit / delete, assign hall and art styles |
| CURATOR | View everything; accept / decline / mark exhibited; report absence; catalogue and delete artworks; propose and edit bookings |
| ARTIST | Propose and edit own bookings; see only own bookings and own artworks |

The permission matrix is `src/auth/permissions.js`. Pages, menu items, buttons and forms
are hidden or blocked according to the role, and a page the role may not open shows "Access denied".

Two modes, chosen with `VITE_AUTH_MODE` in `.env`:

* **`local` (default, demo mode).** Accounts are in `src/auth/users.js`
  (`admin/admin123`, `curator/curator123`, `artist/artist123`). The artist account must use the
  `artistCode` of a real artist. **Important:** this runs in the browser, so it only controls what the
  interface shows. Anyone can still call the API directly (Postman, curl). It is not real security.
* **`api`.** The frontend calls `POST /api/auth/login` with `{ "username", "password" }` and expects
  `200 { "token", "username", "role", "artistCode" }` (role is `ADMIN`, `CURATOR` or `ARTIST`), or `401`
  with a message. The token is then sent as `Authorization: Bearer <token>` on every request, and a `401`
  signs the user out. Your current backend has no `/api/auth/login`, so this mode needs a backend that
  issues tokens and enforces the roles on each endpoint.

## Screens and endpoints

| Screen | Endpoints used |
|---|---|
| Dashboard | `GET /api/dashboard/summary`, `GET /api/exhibition-bookings/stats/by-status` |
| Exhibition bookings | CRUD, `by-status`, `between`, `page`, `PATCH {id}/status`, `PATCH cancel-day`, `stats/by-status` |
| Displayed artworks | `POST /api/displayed-artworks/save`, `GET .../artist/{artistCode}`, `DELETE .../delete/{id}` |
| Artists | CRUD, `by-last-name`, artworks of an artist |
| Curators | CRUD, `by-art-style`, `PUT {id}/art-styles/{styleId}`, `PATCH {id}/exhibition-hall`, `of-curator/{id}` |
| Exhibition halls | CRUD, `free` |
| Art styles | CRUD, `unused` |

All endpoint paths are in `src/api.js`.
