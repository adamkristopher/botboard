# Endpoint Board

A Next.js dashboard for monitoring bot activity via the [Endpoints API](https://endpoints.work).

## Features

- Real-time endpoint monitoring (cc-ram, mags-ram, claw-ram)
- OpenClaw gateway log viewer with filtering
- Category browsing and endpoint detail views
- Lazy-loaded widgets with pagination

## Setup

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy environment template:
   ```bash
   cp .env.example .env
   ```
4. Get your API key from [endpoints.work](https://endpoints.work) and add it to `.env`
5. Start development server:
   ```bash
   npm run dev
   ```

## Environment Variables

| Variable | Description |
|----------|-------------|
| `ENDPOINTS_API_URL` | API base URL (default: https://endpoints.work) |
| `ENDPOINTS_API_KEY` | Your API key from endpoints.work |

## Scripts

- `npm run dev` - Start development server
- `npm run build` - Production build
- `npm run lint` - Run ESLint
- `npm test` - Run tests

## License

MIT
