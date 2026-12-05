---
project: [Project Name]
updated_at: YYYY-MM-DD
status: active
---

<!-- Keep this file strictly < 80 lines (bullets only). Do NOT include API docs or Code Map (those belong in .opow/specs/<domain>/spec.md). -->

# Project Context: [Project Name]

## 1. Vision & Target Users
- **Problem**: [Core problem this project solves]
- **Target Users**: [Primary users / personas]
- **Core Value**: [Key differentiator or outcome]

## 2. Tech Stack & Architecture Boundaries
- **Language / Runtime**: [e.g., TypeScript / Node.js 20]
- **Framework / Libraries**: [e.g., Next.js, Express, Tailwind]
- **Data / Infra**: [e.g., PostgreSQL, Redis, Docker]
- **Architecture Boundaries**:
  - [e.g., Keep business logic in `src/core/`, decoupled from transport/UI]
  - [e.g., No direct DB calls from route handlers]

## 3. Engineering Constitution
- **Coding Conventions**:
  - [e.g., Strict TypeScript, small single-purpose functions]
- **Testing Rules**:
  - [e.g., Unit tests required for all core logic; mock external I/O]
- **Commands**:
  - **Build**: `[build command]`
  - **Test**: `[test command]`
  - **Affected Test** *(monorepo, optional)*: `[e.g., pnpm --filter ... test / turbo test --filter=...]`
  - **Lint**: `[lint command]`

## 4. Domain Glossary (Optional — Lazy)
- **[Term]**: [Canonical meaning; add only when domain terms crystallize or conflict]

## 5. Workspaces / Packages (Optional — Monorepo Only)
- `<pkg>`: `<path>` — Test: `<scoped test cmd>`
