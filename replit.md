# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.

## Artifacts

### Invoice Generator (`artifacts/invoice-generator`)
- **Type**: React + Vite (frontend-only, no backend)
- **Preview path**: `/`
- **Description**: A professional invoice generator for Emerson Global Enterprises. Two-panel layout — form on the left, live invoice preview on the right. Supports multiple line items from a fixed product catalog, discount, deposit, and PDF download via browser print.
- **Key files**: `src/pages/InvoicePage.tsx`, `src/App.tsx`, `src/index.css`
- **Products**: 19 beverages/drinks with per-carton pricing in ₦ (Nigerian Naira)
- **Payment**: OPay — Emmanuel Daniel — 9060584228
- **Business**: Emerson Global Enterprises, RC No. 9486752, Maiduguri, Borno, Nigeria
