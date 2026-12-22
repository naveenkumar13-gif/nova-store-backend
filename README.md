# Nova Store Backend

Phase 1 backend foundation for Nova Store built with Node.js (ES Modules), Express.js, and MySQL (`mysql2`).

## Tech Stack

- **Runtime:** Node.js (ES Modules)
- **Framework:** Express.js
- **Database:** MySQL with `mysql2` connection pool
- **Security & Middleware:** `helmet`, `cors`, `dotenv`
- **Development:** `nodemon`

## Project Structure

```text
nova-store-backend/
├── src/
│   ├── config/
│   │   ├── env.js              # Loads and exports validated environment variables
│   │   └── database.js         # MySQL connection pool and connectivity check
│   ├── middleware/
│   │   └── errorHandler.js     # 404 not-found and centralized error middleware
│   ├── routes/
│   │   └── health.routes.js    # GET /api/health and GET /api/health/database
│   ├── app.js                  # Express app, security/parsing middleware, and routes
│   └── server.js               # HTTP server entry point and graceful shutdown
├── database/
│   ├── migrations/             # SQL migration files (upcoming phases)
│   └── seeds/                  # Seed data files (upcoming phases)
├── .env                        # Local environment variables (gitignored)
├── .env.example                # Example environment variable template
├── .gitignore
└── package.json
```

## Setup Instructions

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env` (if not already present) and update your local MySQL credentials:
   ```env
   NODE_ENV=development
   PORT=5000
   CORS_ORIGIN=http://localhost:3000

   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=your_mysql_password
   DB_NAME=nova_store
   DB_CONNECTION_LIMIT=10
   ```

3. **Create the MySQL database:**
   ```sql
   CREATE DATABASE IF NOT EXISTS nova_store;
   ```

4. **Run the server:**
   - **Development (with auto-reload):**
     ```bash
     npm run dev
     ```
   - **Production:**
     ```bash
     npm start
     ```

## Database Migrations (Phase 2)

SQL migrations are located in `database/migrations/` and use `InnoDB`, `utf8mb4`, and `CREATE TABLE IF NOT EXISTS` so they are safe to re-run. Run them in numerical order (`001` through `008`) because later tables depend on foreign keys from earlier tables.

### Option 1: Run all migrations in PowerShell (Windows)

```powershell
Get-ChildItem .\database\migrations\*.sql | Sort-Object Name | ForEach-Object {
  Write-Host "Running $($_.Name)..."
  Get-Content $_.FullName -Raw | mysql -u root -p nova_store
}
```

### Option 2: Run all migrations in Bash (macOS / Linux / Git Bash)

```bash
for file in database/migrations/*.sql; do
  echo "Running $file..."
  mysql -u root -p nova_store < "$file"
done
```

### Option 3: Run individually

```bash
mysql -u root -p nova_store < database/migrations/001_create_users.sql
mysql -u root -p nova_store < database/migrations/002_create_categories.sql
mysql -u root -p nova_store < database/migrations/003_create_products.sql
mysql -u root -p nova_store < database/migrations/004_create_reviews.sql
mysql -u root -p nova_store < database/migrations/005_create_coupons.sql
mysql -u root -p nova_store < database/migrations/006_create_orders.sql
mysql -u root -p nova_store < database/migrations/007_create_order_items.sql
mysql -u root -p nova_store < database/migrations/008_create_cart_items.sql
```

## Available Endpoints (Phase 1)

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Server liveness check (status, environment, uptime, timestamp) |
| `GET` | `/api/health/database` | Verifies MySQL connection pool connectivity (`200` if connected, `503` if unavailable) |
