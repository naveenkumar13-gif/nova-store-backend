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

## Available Endpoints (Phase 1)

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Server liveness check (status, environment, uptime, timestamp) |
| `GET` | `/api/health/database` | Verifies MySQL connection pool connectivity (`200` if connected, `503` if unavailable) |
