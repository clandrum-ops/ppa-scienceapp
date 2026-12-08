# Mr. Landrum's Science Class Portal

Single-file web portal (`index.html`) with a Cloudflare Pages + D1 + R2 backend API (`functions/api/*`).

## Repository Structure

- `index.html` — Complete Student, Parent, and Teacher portal interface.
- `wrangler.toml` — Cloudflare Pages, D1 database, and R2 bucket bindings.
- `schema.sql` — Cloudflare D1 table definitions.
- `functions/api/state.js` — `GET` / `POST` endpoint for Common Board and weekly plan state.
- `functions/api/games.js` — `GET` / `POST` / `DELETE` endpoint for Science Games code.
- `functions/api/datawall.js` — `GET` / `POST` endpoint for Data Wall CSV/student records.
- `functions/api/uploads.js` — `POST` endpoint for storing Planbook PDFs and CSV files in R2.

## Quick Setup

1. Push this repository to GitHub.
2. Create the D1 database and R2 bucket in Cloudflare:
   ```bash
   npx wrangler d1 create landrum_portal_db
   npx wrangler r2 bucket create landrum-portal-uploads
   ```
3. Update `database_id` in `wrangler.toml`, then initialize D1:
   ```bash
   npx wrangler d1 execute landrum_portal_db --file=./schema.sql
   ```
4. Connect the GitHub repository to **Cloudflare Pages** (build output directory: `.`).
