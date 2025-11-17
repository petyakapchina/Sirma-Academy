# SmartBudget Architecture (Local Environment)

## Solution Overview
SmartBudget is a local-first personal finance web application composed of a React + TypeScript SPA served by a Java 21 Spring Boot monolith. The backend exposes RESTful APIs, manages domain logic, and persists data in a local PostgreSQL instance. All functionality remains on the user’s machine; no third-party integrations or AI services are in scope.

### Logical Diagram
```
+----------------------------+        HTTPS (localhost)        +-----------------------------+
|        React SPA          | <------------------------------> |      Spring Boot API        |
| - Vite dev server / build |                                   | - REST controllers          |
| - Redux/Context state     |                                   | - Service layer             |
| - Charting (Recharts)     |                                   | - Domain models             |
| - Auth/session handling   |                                   | - Background jobs           |
+----------------------------+                                   +---------------+-------------+
                                                                    |
                                                                    | JDBC (Spring Data)
                                                                    v
                                                              +--------------------+
                                                              |   PostgreSQL DB    |
                                                              | - Users            |
                                                              | - Categories       |
                                                              | - Transactions     |
                                                              | - BudgetRules      |
                                                              | - ExportJobs       |
                                                              +--------------------+
                                                                    |
                                                                    | File I/O (for exports)
                                                                    v
                                                              +------------------------+
                                                              |   Local File Storage   |
                                                              | - Exports/Backups      |
                                                              | - Configuration        |
                                                              +------------------------+
```

### Deployment & Runtime
- Local Docker Compose orchestrates the React dev server/build artifacts, Spring Boot service, PostgreSQL, and pgAdmin (optional).
- Spring Boot packaged as a fat JAR; profiles: `local`, `test`.
- React app served by Vite dev server during development; for production build, static files served by Spring Boot or a lightweight Node/NGINX container if required.
- Security handled via Spring Security with JWT-based sessions stored in HTTP-only cookies.
- Observability: Spring Actuator endpoints, structured JSON logging, and log viewers via Docker.

## Data Model
| Entity        | Description                                | Key Fields |
|--------------|--------------------------------------------|------------|
| `User`        | Application account owner (auto-provisioned default user in local setup) | `id (BIGSERIAL)` · `email` · `passwordHash` (nullable) · `displayName` · `createdAt`
| `Category`    | Enumerated spending category provisioned for the local user | `id (BIGSERIAL)` · `userId` · `code (enum)` · `name` · `type (INCOME/EXPENSE)` · `color` · `isArchived` · `createdAt`
| `Transaction` | Income or expense record (amount stored in EUR) | `id (BIGSERIAL)` · `userId` · `categoryCode` · `type (INCOME/EXPENSE)` · `amount` · `transactionDate` · `notes` · `createdAt` · `updatedAt`
| `BudgetRule`  | Optional limits or templates per category   | `id (BIGSERIAL)` · `userId` · `categoryId` · `period (MONTHLY/WEEKLY/YEARLY)` · `amount` · `active`
| `ExportJob`   | Snapshot of export requests                 | `id (BIGSERIAL)` · `userId` · `status` · `format (CSV/JSON)` · `generatedAt` · `filePath`

### Relationships
- `User` 1—* `Category`
- `User` 1—* `Transaction`
- `Category` 1—* `Transaction`
- `User` 1—* `BudgetRule`

### Persistence Considerations
- PostgreSQL with Flyway migrations for schema evolution; V2 migration switches to BIGSERIAL primary keys and drops currency column.
- Soft deletes avoided; rely on status flags (e.g., `isArchived`).
- H2 in-memory database for automated tests via profiles.
- JSONB columns optional for storing extensible metadata (e.g., custom tags).

## API Specification (v1)
All endpoints are prefixed with `/api/v1` and require authentication unless stated otherwise. Responses use JSON; errors follow RFC 7807 Problem Details format.

### Authentication & User
| Method | Endpoint             | Description                             |
|--------|----------------------|-----------------------------------------|
| POST   | `/auth/register`     | Create account; returns JWT cookie.     |
| POST   | `/auth/login`        | Authenticate and return session token.  |
| POST   | `/auth/logout`       | Invalidate active session.              |
| GET    | `/users/me`          | Fetch current user profile.             |
| PATCH  | `/users/me`          | Update display name or preferences.     |

### Categories
| Method | Endpoint                  | Description                                  |
|--------|---------------------------|----------------------------------------------|
| GET    | `/categories`             | List available (non-archived) categories for the default user. |
| POST   | `/categories`             | Create new category.                          |
| PATCH  | `/categories/{id}`        | Update name, type, color, archive status.     |
| DELETE | `/categories/{id}`        | Archive/delete category (if no transactions). |

### Transactions
| Method | Endpoint                       | Description                                               |
|--------|--------------------------------|-----------------------------------------------------------|
| GET    | `/transactions`                | List transactions with filters (category, date range).    |
| GET    | `/transactions/{id}`           | Fetch single transaction.                                |
| POST   | `/transactions`                | Create income or expense transaction.                     |
| PUT    | `/transactions/{id}`           | Replace transaction details.                              |
| PATCH  | `/transactions/{id}`           | Partial update for notes, category, etc.                   |
| DELETE | `/transactions/{id}`           | Remove transaction.                                       |

### Summaries & Charts
| Method | Endpoint                  | Description                                                              |
|--------|---------------------------|--------------------------------------------------------------------------|
| GET    | `/summaries/monthly`      | Returns totals, net balance, and category aggregations by month.         |
| GET    | `/summaries/overview`     | High-level snapshot (current period totals, recent transactions).        |
| GET    | `/charts/category-share`  | Data series for pie/donut charts by category.                            |
| GET    | `/charts/time-series`     | Time series (daily/weekly/monthly) for income vs expenses.               |

### Budget Rules (Optional)
| Method | Endpoint                  | Description                                   |
|--------|---------------------------|-----------------------------------------------|
| GET    | `/budget-rules`           | List configured budget limits/templates.      |
| POST   | `/budget-rules`           | Create new budget rule.                        |
| PATCH  | `/budget-rules/{id}`      | Adjust limit amount or period.                 |
| DELETE | `/budget-rules/{id}`      | Remove budget rule.                            |


### Exports
| Method | Endpoint                   | Description                                                  |
|--------|----------------------------|--------------------------------------------------------------|
| POST   | `/exports`                 | Initiate CSV/JSON export.                                    |
| GET    | `/exports/{id}`            | Poll export job status and download when ready.              |

## Additional Technical Notes
- Validation handled via Spring Boot validation annotations; global exception handler ensures consistent error responses.
- DTO layer mediates between API and domain objects; MapStruct or manual mappers enforce separation.
- HTTP Basic authentication protects `/api/v1/**`; credentials are supplied via configuration (`smartbudget.auth.*`) and consumed by the frontend at build/runtime.
- Category provisioning seeds a fixed enum-driven catalogue (Food, Rent, Clothing, Transport, Health, Utilities, Entertainment, Other) for the local user; transactions reference categories by enum code rather than numeric IDs.
- React frontend consumes OpenAPI-generated client or Axios wrappers; uses Redux Toolkit Query for caching.
- Unit, integration, and end-to-end tests automated via JUnit 5, Testcontainers, Cypress.
- Future cross-platform clients consume the same REST APIs without additional coupling.
