# SmartBudget

Local-first personal finance application with a Java Spring Boot backend and a React + TypeScript frontend. The project structure is ready for development and aligned with the BMAD analysis and planning documents.

## Repository Layout
- `backend/` – Spring Boot monolith exposing `/api/v1` REST endpoints, configured for PostgreSQL and Actuator health checks.
- `frontend/` – React + Vite single-page application prepared to consume the backend API.
- `docs/` – Requirements, planning, and architectural documentation.
- `docker-compose.yml` – Development Docker stack bringing up PostgreSQL, backend, and frontend containers.

## Prerequisites
- Docker & Docker Compose **or**
- Java 21 SDK, Gradle 8.10+, Node.js 20+, npm 10+

## Running with Docker Compose
```bash
# from repo root
docker-compose up --build
```
- Backend API: http://localhost:8080/api/v1/health
- Frontend app (served via nginx): http://localhost:5173/
- PostgreSQL: localhost:5432 (user/password: `smartbudget`)

> Note: The backend Docker image relies on the Gradle container to resolve dependencies from Maven Central.

The compose stack provisions PostgreSQL (with health checks), builds the Spring Boot service (running Flyway migrations automatically), and serves the React build via nginx. A slimmer stack for backend-only development is available at `docker-compose.backend.yml`.

At startup the backend seeds a default user and a fixed catalogue of categories (`FOOD`, `RENT`, `CLOTHING`, `TRANSPORT`, `HEALTH`, `UTILITIES`, `ENTERTAINMENT`, `OTHER`). Transactions reference these categories by enum code; the frontend exposes them as dropdown options.

## Running Locally (Without Docker)
### Backend
```bash
cd backend
# optional: generate Gradle wrapper if desired
# gradle wrapper
# run the application
gradle bootRun
```

### Frontend
```bash
cd frontend
npm install
npm run dev -- --host 0.0.0.0 --port 5173
```
Vite is configured to proxy `/api` requests to `http://localhost:8080`. The SPA defaults to `/api/v1` when running locally and to the hosting origin in production, but you can override this by setting `VITE_API_BASE_URL` in a `.env` file or via Docker build args.

### API Authentication
The backend protects `/api/v1/**` with HTTP Basic authentication. Default credentials (used across Docker and local dev) are:

- Username: `smartbudget`
- Password: `smartbudget`

Override them by setting environment variables before starting the backend:

```bash
export SMARTBUDGET_AUTH_USERNAME=myuser
export SMARTBUDGET_AUTH_PASSWORD=mypassword
export SMARTBUDGET_CORS_ALLOWED_ORIGINS=http://localhost:5173
```

and configure the frontend via Vite environment variables (e.g., `.env` file):

```
VITE_API_BASE_URL=http://localhost:8080/api/v1
VITE_API_USERNAME=myuser
VITE_API_PASSWORD=mypassword
```

## Next Steps
- Implement domain entities, repositories, and controllers as per `docs/smartbudget-architecture.md`.
- Add Gradle wrapper files and frontend lockfile once dependencies are resolved locally.
- Configure CI workflows (GitHub Actions) to build backend and frontend.
