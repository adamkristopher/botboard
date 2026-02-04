# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev          # Start development server (localhost:3000)
npm run build        # Production build
npm run lint         # Run ESLint
npm test             # Run all tests
npm test -- --watch  # Watch mode
npm test -- tests/lib/parsers/openclaw-log.test.ts  # Run single test file
```

## Architecture

BotBoard is a Next.js 16 dashboard for monitoring OpenClaw bot activity. It displays two data sources:

1. **OpenClaw Gateway Logs** - Local log files at `/tmp/openclaw/openclaw-YYYY-MM-DD.log`
2. **Endpoints API** - Remote API at endpoints.work for structured data (requires `ENDPOINTS_API_URL` and `ENDPOINTS_API_KEY` env vars)

### Key Directories

- `src/app/` - Next.js App Router pages
- `src/app/api/` - API routes (logs, endpoints proxy)
- `src/components/` - React components
- `src/lib/` - Core utilities and services
- `tests/` - Jest tests with `@testing-library/react`

### Data Flow

**Logs**: API routes in `src/app/api/logs/` → `src/lib/services/logs.ts` → `src/lib/parsers/openclaw-log.ts` → local filesystem

**Endpoints**: API routes in `src/app/api/endpoints/` → `src/lib/endpoints-client.ts` → external endpoints.work API

### Page Structure

- `/` - Dashboard home showing cc-ram and mags-ram endpoints
- `/category/[slug]` - Category view (slug is kebab-case, e.g., "cc-drive" → "Cc Drive")
- `/endpoint/[...path]` - Individual endpoint detail view
- `/logs` - OpenClaw gateway log viewer
- `/sessions` - Session transcripts viewer
- `/tools` - Tool usage view

### Component Pattern

`PageLayout` wraps all pages with `Sidebar`. The sidebar fetches `/api/endpoints/tree` and displays categories (excluding RAM categories which appear on home).

### Path Aliasing

Use `@/` for imports from `src/` (configured in tsconfig and jest).
