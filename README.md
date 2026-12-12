# NITWAAH — NIT Warangal Alumni Association · Hyderabad Chapter

Official web platform for the **National Institute of Technology Warangal (RECW / NITW) Alumni Association · Hyderabad Chapter** (`www.nitwaah.in`).

## Stack

- **Framework:** Next.js 16.5 (App Router, Turbopack, Cache Components, Partial Prefetching)
- **Language:** TypeScript (`strict: true`) & React 19
- **Styling:** Tailwind CSS v4 with custom daylight sky tokens and liquid-glass elevation
- **3D & Motion:** Three.js, React Three Fiber, GSAP + ScrollTrigger, Lenis
- **Mail Delivery:** Nodemailer (SMTP) with Resend HTTP API fallback and `mailto:` graceful fallback

---

## Architecture & Directory Structure

```text
nitwaah/
├── .github/                  # GitHub Actions CI, Dependabot, PR & Issue templates
├── docs/                     # Deployment runbook & architecture references
├── public/images/            # Static campus & editorial plates
├── src/
│   ├── app/                  # App Router pages, layouts, metadata, robots/sitemap, API routes
│   │   ├── api/
│   │   │   ├── health/       # Production health check endpoint (GET /api/health)
│   │   │   └── membership/   # Registration submission endpoint (POST /api/membership)
│   │   ├── about/
│   │   ├── directory/
│   │   ├── events/
│   │   ├── gallery/
│   │   ├── initiatives/
│   │   ├── membership/
│   │   ├── error.tsx         # Route-segment error boundary
│   │   ├── global-error.tsx  # Root fallback error boundary
│   │   ├── layout.tsx        # Root layout, Google fonts, canonical SEO metadata
│   │   ├── manifest.ts       # Web app manifest
│   │   ├── not-found.tsx     # Branded 404 page
│   │   ├── robots.ts         # Robots directives
│   │   └── sitemap.ts        # Cached XML sitemap
│   ├── components/
│   │   ├── book/             # Interactive 3D A–Z hardcover alumni directory modal
│   │   ├── brand/            # NITWAAH architectural crest SVG
│   │   ├── directory/        # Searchable directory grid/table & profile drawer
│   │   ├── events/           # Chapter calendar & RSVP dialog
│   │   ├── gallery/          # Photo grid & keyboard-navigable lightbox
│   │   ├── home/             # Landing page sections (Hero, Services, Sphere, Gallery, Council, Connect)
│   │   ├── initiatives/      # Chapter programs & coordinator inquiry modal
│   │   ├── layout/           # Fixed Navbar, Footer, shared PageHero
│   │   ├── membership/       # Membership registration form & URL prefill
│   │   ├── motion/           # Lenis + GSAP MotionProvider & SplitRevealText
│   │   └── webgl/            # Three.js sky clouds, 3D diary volume, and 3D NITW Main Building
│   ├── data/                 # Typed domain content (alumni, committee, events, gallery, initiatives, siteConfig)
│   ├── hooks/                # Shared React hooks (crystal flashlight effect, Escape listener)
│   ├── lib/
│   │   ├── constants/        # Single source of truth for branches, zones, eras, degrees
│   │   ├── directory/        # Pure A–Z sorting, filtering, search indexing, and book pagination
│   │   ├── mailer/           # SMTP & Resend email formatting and transport
│   │   ├── validation/       # Strict payload validation & header-injection sanitization
│   │   ├── env.ts            # Canonical URL and server mail env configuration
│   │   └── utils.ts          # Tailwind `cn()` utility
│   └── types/                # Domain TypeScript interfaces
├── tests/                    # Native Node TypeScript unit test suite
├── .env.example              # Environment variable template
├── DATA_INSERTION_GUIDE.md   # Guide for updating chapter rosters, events, and photos
└── vercel.json               # Vercel framework & API header configuration
```

---

## Getting Started

### Prerequisites

- Node.js `>= 20.9.0` (LTS 24 recommended; see `.nvmrc`)
- npm `>= 10`

### Local Development

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

> Note: Membership submissions work locally without mail credentials by returning an `unconfigured` response with a prefilled `mailto:` fallback. Configure either `SMTP_*` or `RESEND_API_KEY` in `.env.local` to enable live automated inbox delivery.

---

## Quality Gates

```bash
npm run typecheck   # TypeScript strict check (tsc --noEmit)
npm run lint        # ESLint (Core Web Vitals + TypeScript rules)
npm test            # Unit tests for directory search, pagination, validation, and env
npm run build       # Next.js production build
npm run verify      # Runs typecheck, lint, test, and build sequentially
```

---

## Deployment (GitHub + Vercel)

See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for the complete checklist covering Git branch conventions, GitHub Actions CI, Vercel project import, environment variables, and DNS setup for `www.nitwaah.in`.

To update chapter content, alumni records, or photographs, follow [DATA_INSERTION_GUIDE.md](DATA_INSERTION_GUIDE.md).
