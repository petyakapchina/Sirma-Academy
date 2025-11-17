# SmartBudget BMAD PM Plan

## Technology Alignment
- Backend: Java 21 + Spring Boot monolith with layered architecture (API, service, domain, persistence).
- Frontend: React + TypeScript + Vite (fast dev experience, rich chart ecosystem, pairs well with REST APIs and optional PWA features).
- Local Database: PostgreSQL for dev/prod parity, with Docker Compose for local setup and embedded H2 for automated tests.
- Observability & Quality: Spring Actuator, OpenAPI/Swagger, Jest + React Testing Library, Testcontainers for integration tests, GitHub Actions CI.

## Roadmap
- **Phase 0 – Foundations (Week 1-2):** Validate requirements, produce UX wireframes, confirm data model, set up repos, CI/CD, environment configs, and Dockerized Postgres.
- **Phase 1 – Core Ledger MVP (Week 3-6):** Deliver user auth, transaction CRUD with categories, basic summaries API, responsive web UI for entry and list views.
- **Phase 2 – Insights & Visuals (Week 7-9):** Implement aggregated endpoints, chart visualizations (category distribution, trends), downloadable CSV export, performance tuning.
- **Phase 3 – Optional AI Suggestions (Week 10-11):** Add on-device (server-side only) suggestion engine leveraging local data, configurable in UI, provide explainability.
- **Phase 4 – Hardening & Launch Prep (Week 12):** Usability testing, accessibility audit, load testing, security review, documentation, finalize launch criteria.

## Epics & User Stories

### Epic A – Platform Foundations
- As an engineer, I need infrastructure-as-code (Docker Compose for Spring + Postgres + React) so developers can spin up the stack locally in minutes.
- As a developer, I need automated pipelines (lint, test, build) so regressions are caught before merge.
- As an operator, I need baseline observability (structured logging, health checks) so I can monitor the monolith in staging/production.

### Epic B – Account & Security
- As a user, I want to register and authenticate securely so my financial data stays private.
- As a returning user, I want session persistence with secure tokens so I stay signed in without re-entering credentials frequently.
- As an admin, I need role-based access to manage future shared budgets without exposing sensitive endpoints to unauthenticated clients.

### Epic C – Transaction Capture
- As a user, I want to add income and expense entries with amount, category, date, and notes so I can track my cash flow.
- As a user, I want category shortcuts and reusable templates so frequent transactions take under 30 seconds to log.
- As a user, I want to edit or delete entries so I can correct mistakes.

### Epic D – Categorization & Management
- As a user, I want predefined categories (Rent, Salary, Transport, etc.) so I can start quickly.
- As a user, I want to create, rename, or archive categories so the system reflects my budgeting style.
- As a user, I want category usage indicators so I understand where most of my spending occurs.

### Epic E – Summaries & Visualizations
- As a user, I want dashboards showing net balance and totals per category so I can see spending at a glance.
- As a user, I want charts (pie for category distribution, line for timeline) so I can identify trends easily.
- As a user, I want downloadable/exportable summaries so I can back up data or share with a partner/advisor.

### Epic F – Quality & Launch Readiness
- As QA, I need automated API and UI test suites so we prevent regressions across the monolith and frontend.
- As a PM, I want usability test findings tracked to closure so the MVP meets user expectations.
- As support, I need setup and troubleshooting guides so onboarding new users or developers is smooth.
