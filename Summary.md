# Summary

## AI Usage
- Used Claude/Codex throughout for code scaffolding, backend domain changes (Flyway migrations, Spring services/controllers), and frontend React/Vite scaffold and styling.
- Accepted most generated outputs directly, modifying where needed (e.g., enum → string migrations, auth tweaks, layout adjustments).

## Accepted or Modified Output
- Backend: Applied generated Flyway migrations, refactored services/repositories, but later consolidated migrations manually and added fixes for race conditions and string casting.
- Frontend: Adopted generated React components/API client, then iterated on styling, layout, and numeric parsing to match requirements.

## Impact on Speed & Quality
- AI suggestions accelerated boilerplate creation (Gradle configs, DTOs, React components). Manual reviews/corrections were still required for database alignment and edge cases, but overall development was faster with AI assistance.

## Custom Settings
- Documented default auth credentials in `application.yml` / README; set green-themed UI palette and custom favicon for branding.
- Configured frontend environment variables (`VITE_API_*`) and backend CORS/auth properties (`SMARTBUDGET_*`).

## Problems Addressed
- Flyway checksum mismatches after migration edits; consolidated into single migration and advised DB reset.
- Postgres enum casting issues (category code/type) resolved by storing values as VARCHAR.
- Duplicate default-user creation handled via race-aware repository lookup.
- Frontend parsing errors (string amounts) fixed by coercion before render.
- CORS/Basic auth headers added so React can talk to Spring Boot.
- UI/UX improvements: category dropdown, green theme, side-by-side layout, new favicon.
