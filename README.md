# Inventory & Order Management System

Inventory & Order Management System is a simple, self-hosted web application for managing products, suppliers, customers, orders, and basic sales reporting. It combines a React + Vite frontend with an Express + PostgreSQL backend so you can run it locally or deploy to your own infrastructure.

## Features

- Product management (create, update, delete, stock tracking)
- Supplier and customer management
- Order creation with stock validation and automatic stock decrement
- Order details and order item view
- Basic dashboard with revenue, top products, and stock alerts
- Authentication (JWT) with seeded admin user

## Tech stack

- Frontend: React (TSX), Vite, Tailwind CSS
- Backend: Node.js, Express
- Database: PostgreSQL (via `pg`)
- Auth: JSON Web Tokens (`jsonwebtoken`) and `bcryptjs` for password hashing
- Dev tools: npm, Vite dev server

## Project layout (important files)

- `src/` — Frontend source code
  - `src/components/` — React components (Products, Orders, Customers, Suppliers, Dashboard, etc.)
  - `src/utils/api.ts` — API client used by the frontend
  - `src/main.tsx`, `src/App.tsx` — App entry and routing
- `server/` — Backend code
  - `server/index.js` — Express app with API routes and seed endpoint
  - `server/db.js` — PostgreSQL pool helper and `initTables()` function
- `.env` — Environment variables (not checked into source)
- `package.json` — scripts and dependencies

## Environment variables

Create a `.env` file in the project root (see `.env.example`) with at least:

```
DATABASE_URL=postgres://postgres:password@localhost:5432/inventory_db
JWT_SECRET=your_jwt_secret_here
PORT=4000
```

Notes:

- `DATABASE_URL` should point to a running Postgres instance.
- `JWT_SECRET` is used to sign auth tokens; set a secure value for production.

## Setup (local development)

1. Install dependencies:

```powershell
npm install
```

2. Create and configure your `.env` as shown above. If you need a local Postgres instance, install Postgres and create a database (e.g., `inventory_db`).

3. Start the backend server (in one terminal):

```powershell
npm run start:server
```

4. Start the frontend dev server (in another terminal):

```powershell
npm run dev
```

5. Seed sample data (optional): send a POST request to `/api/seed` or use the provided frontend action if available. Example using `curl`:

```powershell
curl -X POST http://localhost:4000/api/seed -H "Content-Type: application/json"
```

The seed endpoint creates a default admin user with credentials:

- Email: `admin@inventory.com`
- Password: `admin123`

## API overview

All API routes are prefixed with `/api` and protected routes require a `Bearer` token in the `Authorization` header.

Authentication:

- `POST /api/auth/register` — register a new user (returns user)
- `POST /api/auth/login` — login and receive `{ token, user }`

Products:

- `GET /api/products` — list products
- `POST /api/products` — create product
- `PUT /api/products/:id` — update product
- `DELETE /api/products/:id` — delete product

Customers, Suppliers: similar CRUD endpoints under `/api/customers` and `/api/suppliers`.

Orders:

- `GET /api/orders` — list orders (includes items and product info)
- `GET /api/orders/:id` — get a single order with items
- `POST /api/orders` — create a new order (validates stock and updates product stock)

Dashboard:

- `GET /api/dashboard` — returns totals, monthly revenue, top products and stock alerts

Seed:

- `POST /api/seed` — create demo data (admin user, suppliers, products, customers, one sample order)

## Important implementation notes

- The backend stores prices and totals using numeric types. The frontend `src/utils/api.ts` normalizes numeric string values returned by Postgres to JavaScript numbers to avoid runtime issues (e.g., `.toFixed()` on strings).
- Passwords are hashed using `bcryptjs` (safe for development). For production, consider stronger operational controls and secrets management.
- The dev server uses a proxy (`vite.config.ts`) to forward `/api` requests to the backend running on `http://localhost:4000`.

## Troubleshooting

- If `npm run dev` fails with path errors on Windows, ensure your project path has no problematic characters and run from PowerShell. The `package.json` scripts use node paths to reduce shell parsing issues.
- If installing native modules fails (e.g., `bcrypt`), the project uses `bcryptjs` to avoid native builds on Windows.
- If numeric formatting errors occur (e.g., `toFixed` errors), ensure the backend is running and the frontend has the latest `src/utils/api.ts` which coerces numeric fields.

## Next steps and suggestions

- Add database migrations (e.g., using `node-pg-migrate` or `knex`) to make schema changes repeatable and production-safe.
- Replace the simple seed endpoint with a proper seeding/migration script.
- Add tests for API endpoints and UI flows.
- Add role-based access control and secure storage for JWT secret in production.

## Contributing

Open an issue or submit a PR. Keep changes focused and run the dev server locally to test UI flows.

---

If you want, I can also:

- Run a local smoke test (start backend + frontend + seed) and report logs, or
- Add a `docs/` folder with API examples and Postman collection.
