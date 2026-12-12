# Contributing to NITWAAH

Thank you for contributing to the NIT Warangal Alumni Association · Hyderabad Chapter platform.

## Development Workflow

1. Create a feature branch from `main`:
   ```bash
   git checkout -b feat/your-change
   ```
2. Install dependencies and copy `.env.example` to `.env.local` if testing membership mail delivery:
   ```bash
   npm ci
   cp .env.example .env.local
   ```
3. Run the full local verification suite before opening a Pull Request:
   ```bash
   npm run verify
   ```

## Coding Conventions

- Keep domain constants in `src/lib/constants/`, pure business logic in `src/lib/`, data records in `src/data/`, and UI components grouped by feature under `src/components/`.
- Prefer Server Components in `src/app/**/page.tsx` with route-level `metadata`, isolating interactive browser state into focused `"use client"` components.
- Respect `prefers-reduced-motion` across all GSAP, Lenis, CSS, and WebGL motion.
- Never commit secrets, `.env*` credentials (other than `.env.example`), or build artifacts.
