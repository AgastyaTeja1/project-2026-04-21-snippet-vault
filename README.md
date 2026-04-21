# Snippet Vault

![Next.js](https://img.shields.io/badge/Next.js-14.2-black?logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.4-3178c6?logo=typescript&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-3-003B57?logo=sqlite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38bdf8?logo=tailwindcss&logoColor=white)
![Framer Motion](https://img.shields.io/badge/Framer_Motion-11-purple?logo=framer&logoColor=white)
![Tests](https://img.shields.io/badge/tests-55_passing-22c55e)
![License](https://img.shields.io/badge/license-MIT-blue)

> **Your personal code library.** Store, search, and share code snippets across all your projects — beautifully.

---

## Problem Statement

Every developer accumulates a mental library of useful snippets: that perfect TypeScript generic, the robust debounce implementation, the Docker multi-stage build that just works. But these fragments get scattered across browser bookmarks, Notion pages, gist.github.com accounts, and local text files — impossible to find when you need them.

Existing solutions are either too heavy (full IDEs with snippet plugins) or too limited (plain gist with no search or organization). What's missing is a focused, fast, beautiful tool that lets you capture code with context (description, tags, language) and retrieve it instantly through search.

Snippet Vault solves this with a self-hosted, zero-dependency-cloud application you run locally or on any server. Your snippets live in a SQLite file you control. The UI is fast, keyboard-friendly, and visually polished — built to be a tool you actually enjoy using every day.

---

## Features

- **26 languages supported** — JavaScript, TypeScript, Python, Rust, Go, Java, C/C++, Swift, Kotlin, SQL, Shell, YAML, JSON, Dockerfile, GraphQL, and more
- **Syntax highlighting** — Lazy-loaded language modules via highlight.js, with line numbers and a Mac-style code chrome
- **Full-text search** — Search across snippet title, description, and code content simultaneously
- **Tag system** — Chip-based tag input with auto-deduplication; filter library by any tag with one click
- **Language filter** — Dropdown to view only snippets in a specific language
- **Shareable links** — Each snippet gets a unique 12-character share token for public sharing
- **Copy & download** — One-click copy to clipboard with animation; download code as a language-appropriate file
- **Statistics dashboard** — Total snippets, active tags, languages used, visual language distribution bars, recent snippets
- **Pagination** — 12 snippets per page with smart pagination controls
- **Delete confirmation** — Animated modal dialog prevents accidental deletions
- **Responsive design** — Mobile-first, works from 320px to 4K
- **Rate limiting** — In-memory rate limiter (60 req/min per IP) on all write endpoints

---

## Tech Stack

| Technology | Purpose | Why Chosen |
|---|---|---|
| **Next.js 14** | Full-stack React framework | App Router gives server components + API routes in one project |
| **TypeScript 5.4** | Language (strict mode) | Type safety across the full stack eliminates runtime errors |
| **better-sqlite3** | SQLite driver | Synchronous API is perfect for server components; zero setup |
| **SQLite** | Database | Self-contained, zero-config, single file — ideal for self-hosting |
| **Tailwind CSS 3.4** | Styling | Utility-first enables rapid glassmorphism/gradient design |
| **Framer Motion 11** | Animations | Production-grade spring physics for card entrances and modals |
| **highlight.js** | Syntax highlighting | Modular — only loads the language bundle needed |
| **Zod** | Input validation | Schema-first validation with TypeScript type inference |
| **lucide-react** | Icons | Consistent 24px icon set, tree-shakeable |
| **uuid** | ID generation | RFC 4122 v4 UUIDs for snippet IDs and share tokens |
| **Jest + ts-jest** | Testing | Next.js-compatible test runner with TypeScript support |
| **@testing-library/react** | Component tests | DOM-based tests that mirror real user interactions |

---

## Architecture

```
┌─────────────────────────────────────────────────────┐
│                    Browser (React)                   │
│                                                     │
│  ┌──────────┐  ┌──────────┐  ┌──────────────────┐  │
│  │  /       │  │/snippets │  │  /stats           │  │
│  │(snippet  │  │  /[id]   │  │  (analytics)      │  │
│  │  list)   │  │  /edit   │  │                   │  │
│  └────┬─────┘  └────┬─────┘  └────────┬──────────┘  │
│       │             │                  │              │
└───────┼─────────────┼──────────────────┼─────────────┘
        │ fetch()     │ fetch()          │ fetch()
        ▼             ▼                  ▼
┌─────────────────────────────────────────────────────┐
│               Next.js API Routes (Node.js)           │
│                                                     │
│  GET /api/snippets          POST /api/snippets       │
│  GET /api/snippets/[id]     PUT  /api/snippets/[id] │
│  DELETE /api/snippets/[id]  GET  /api/tags           │
│  GET /api/stats             GET  /api/share/[token] │
│                                                     │
│  ┌─────────────────┐  ┌──────────────────────────┐  │
│  │  Rate Limiter   │  │    Zod Validation        │  │
│  │ (in-memory map) │  │  (request schema parse)  │  │
│  └────────┬────────┘  └───────────┬──────────────┘  │
│           └──────────────┬────────┘                  │
└──────────────────────────┼──────────────────────────┘
                           │
        ┌──────────────────▼──────────────────┐
        │         lib/snippets.ts              │
        │    (Data Access Layer)               │
        │                                     │
        │  listSnippets()  createSnippet()     │
        │  getSnippetById() updateSnippet()    │
        │  deleteSnippet() getAllTags()         │
        │  getStats()       getSnippetByToken() │
        └──────────────────┬──────────────────┘
                           │
        ┌──────────────────▼──────────────────┐
        │           lib/db.ts                  │
        │  better-sqlite3 singleton            │
        │  WAL mode + foreign keys             │
        └──────────────────┬──────────────────┘
                           │
                ┌──────────▼──────────┐
                │   snippets.db       │
                │   (SQLite file)     │
                │   /app/data/        │
                └─────────────────────┘
```

---

## Project Structure

```
snippet-vault/
├── src/
│   ├── app/                         # Next.js App Router
│   │   ├── api/
│   │   │   ├── snippets/
│   │   │   │   ├── route.ts         # GET list, POST create
│   │   │   │   └── [id]/route.ts    # GET, PUT, DELETE single
│   │   │   ├── tags/route.ts        # GET all tags with counts
│   │   │   ├── stats/route.ts       # GET library statistics
│   │   │   └── share/[token]/route.ts  # GET snippet by share token
│   │   ├── snippets/
│   │   │   ├── new/page.tsx         # Create snippet form
│   │   │   └── [id]/
│   │   │       ├── page.tsx         # Snippet detail view
│   │   │       └── edit/page.tsx    # Edit snippet form
│   │   ├── share/[token]/page.tsx   # Public shared snippet view
│   │   ├── stats/page.tsx           # Statistics dashboard
│   │   ├── not-found.tsx            # 404 page
│   │   ├── globals.css              # Global styles + design tokens
│   │   ├── layout.tsx               # Root layout + metadata
│   │   └── page.tsx                 # Home page (snippet grid)
│   ├── components/
│   │   ├── CodeBlock.tsx            # Highlighted code with line numbers
│   │   ├── DeleteButton.tsx         # Delete with animated confirm modal
│   │   ├── LanguageFilter.tsx       # Language dropdown + LanguageBadge
│   │   ├── Navbar.tsx               # Sticky nav with mobile menu
│   │   ├── Pagination.tsx           # Smart pagination controls
│   │   ├── SearchBar.tsx            # Debounced search input
│   │   ├── ShareButton.tsx          # Native share / copy to clipboard
│   │   ├── SkeletonCard.tsx         # Loading skeleton placeholder
│   │   ├── SnippetCard.tsx          # Grid card with copy button
│   │   ├── SnippetForm.tsx          # Create/edit form with tag chips
│   │   └── TagFilter.tsx            # Tag chip filter bar
│   ├── lib/
│   │   ├── db.ts                    # SQLite singleton + schema init
│   │   ├── rateLimit.ts             # In-memory rate limiter
│   │   ├── snippets.ts              # Full data access layer
│   │   └── utils.ts                 # cn(), formatDate(), colors, etc.
│   └── types/
│       └── index.ts                 # All TypeScript interfaces + enums
├── tests/
│   ├── components/
│   │   └── SnippetCard.test.tsx     # 11 component tests (jsdom)
│   ├── lib/
│   │   ├── snippets.test.ts         # 29 data layer tests (in-memory DB)
│   │   └── utils.test.ts            # 15 utility function tests
├── public/                          # Static assets
├── data/                            # SQLite database (gitignored)
├── .env.example                     # Environment variable documentation
├── .eslintrc.js                     # ESLint configuration
├── .gitignore
├── .prettierrc                      # Prettier formatting config
├── Dockerfile                       # Multi-stage production build
├── docker-compose.yml               # Production single-service compose
├── docker-compose.dev.yml           # Development with hot reload
├── jest.config.js                   # Jest with next/jest integration
├── jest.setup.ts                    # Test environment setup
├── next.config.js                   # Next.js config (external packages)
├── package.json
├── postcss.config.js
├── tailwind.config.ts               # Tailwind with custom design tokens
└── tsconfig.json                    # TypeScript strict mode
```

---

## Quick Start (Docker)

```bash
# 1. Clone the repository
git clone https://github.com/AgastyaTeja1/project-2026-04-21-snippet-vault.git
cd project-2026-04-21-snippet-vault

# 2. Copy environment config
cp .env.example .env

# 3. Build and start
docker-compose up -d

# 4. Open in browser
open http://localhost:3000
```

The application is ready. Your snippets are stored in a Docker volume named `snippet_data`.

---

## Local Development Setup

### Prerequisites

| Tool | Version | Notes |
|---|---|---|
| Node.js | ≥ 20 | Required for Next.js 14 |
| npm | ≥ 10 | Comes with Node.js 20 |
| Python 3 + make + g++ | system | Required by `better-sqlite3` native build |

**macOS:**
```bash
xcode-select --install  # installs make + g++
```

**Ubuntu/Debian:**
```bash
sudo apt-get install python3 make g++ libsqlite3-dev
```

### Install

```bash
git clone https://github.com/AgastyaTeja1/project-2026-04-21-snippet-vault.git
cd project-2026-04-21-snippet-vault
npm install
```

### Configure

```bash
cp .env.example .env
# Edit .env if you want a custom database path or rate limit
```

### Run

```bash
# Development (hot reload)
npm run dev

# Production build + start
npm run build
npm start
```

Visit `http://localhost:3000`.

### Test

```bash
# Run all tests once
npm test

# Watch mode for TDD
npm run test:watch
```

---

## Environment Variables

| Variable | Required | Default | Description | Example |
|---|---|---|---|---|
| `DATABASE_PATH` | No | `./data/snippets.db` | Path to the SQLite database file | `/var/data/snippets.db` |
| `NEXT_PUBLIC_APP_URL` | No | `http://localhost:3000` | Public URL for share link generation | `https://snippets.example.com` |
| `RATE_LIMIT_RPM` | No | `60` | Max API requests per minute per IP | `120` |

---

## API Documentation

### List Snippets

**`GET /api/snippets`**

| Query Param | Type | Description |
|---|---|---|
| `search` | string | Full-text search across title, description, code |
| `tag` | string | Filter by exact tag name (case-insensitive) |
| `language` | string | Filter by language (e.g. `typescript`) |
| `page` | integer | Page number, default `1` |
| `limit` | integer | Items per page, default `12`, max `50` |

**Response `200`:**
```json
{
  "snippets": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "title": "Debounce utility",
      "description": "Delays invoking fn until after wait ms",
      "language": "typescript",
      "code": "function debounce...",
      "shareToken": "a1b2c3d4e5f6",
      "createdAt": "2026-04-21T10:00:00.000Z",
      "updatedAt": "2026-04-21T10:00:00.000Z",
      "tags": ["utils", "typescript"]
    }
  ],
  "total": 42,
  "page": 1,
  "limit": 12,
  "totalPages": 4
}
```

---

### Create Snippet

**`POST /api/snippets`**

**Headers:** `Content-Type: application/json`

**Body:**
```json
{
  "title": "string (1–200 chars, required)",
  "description": "string (0–500 chars, optional)",
  "language": "string (required)",
  "code": "string (1–100,000 chars, required)",
  "tags": ["string (max 10 tags, each ≤30 chars)"]
}
```

**Response `201`:** Created snippet object

**Errors:**
- `400` — Invalid JSON body
- `422` — Validation error (field details in `details`)
- `429` — Rate limit exceeded

---

### Get Snippet

**`GET /api/snippets/:id`**

**Response `200`:** Snippet object  
**Response `404`:** `{ "error": "Snippet not found" }`

---

### Update Snippet

**`PUT /api/snippets/:id`**

**Body:** Any subset of create fields (all optional)

**Response `200`:** Updated snippet object  
**Response `404`:** Not found  
**Response `422`:** Validation error  
**Response `429`:** Rate limit exceeded

---

### Delete Snippet

**`DELETE /api/snippets/:id`**

**Response `200`:** `{ "success": true }`  
**Response `404`:** Not found

---

### Get Tags

**`GET /api/tags`**

**Response `200`:**
```json
[
  { "id": 1, "name": "utils", "count": 5 },
  { "id": 2, "name": "typescript", "count": 3 }
]
```

Tags with `count: 0` (orphaned) are excluded.

---

### Get Statistics

**`GET /api/stats`**

**Response `200`:**
```json
{
  "totalSnippets": 42,
  "totalTags": 15,
  "languages": [
    { "language": "typescript", "count": 18 },
    { "language": "python", "count": 10 }
  ],
  "recentSnippets": [...]
}
```

---

### Get Shared Snippet

**`GET /api/share/:token`**

Public endpoint. Returns snippet by its 12-character share token.

**Response `200`:** Snippet object  
**Response `404`:** Not found

---

## Database Schema

```
┌─────────────────────────────────────────┐
│                snippets                 │
├─────────────────┬──────────┬────────────┤
│ id              │ TEXT PK  │ UUID v4    │
│ title           │ TEXT     │ NOT NULL   │
│ description     │ TEXT     │ DEFAULT '' │
│ language        │ TEXT     │ NOT NULL   │
│ code            │ TEXT     │ NOT NULL   │
│ share_token     │ TEXT     │ UNIQUE     │
│ created_at      │ TEXT     │ ISO 8601   │
│ updated_at      │ TEXT     │ ISO 8601   │
└─────────────────┴──────────┴────────────┘
          │ 1                    N │
          │                        │
┌─────────▼──────────────────────────────┐
│             snippet_tags               │
├────────────────┬───────────────────────┤
│ snippet_id     │ TEXT FK → snippets.id │
│ tag_id         │ INT  FK → tags.id     │
│                │ PRIMARY KEY (both)    │
└────────────────┴───────────────────────┘
          │ N                    1 │
          │                        │
┌─────────▼──────────────────────────────┐
│                  tags                  │
├─────────────────┬──────────────────────┤
│ id              │ INTEGER PK AUTOINCR  │
│ name            │ TEXT UNIQUE NOCASE   │
└─────────────────┴──────────────────────┘

Indexes:
  idx_snippets_language     → snippets(language)
  idx_snippets_created_at   → snippets(created_at DESC)
  idx_snippet_tags_tag_id   → snippet_tags(tag_id)

Pragmas:
  journal_mode = WAL        → concurrent reads during writes
  foreign_keys = ON         → cascade deletes through snippet_tags
```

Deleting a snippet automatically removes its `snippet_tags` rows via `ON DELETE CASCADE`.

---

## Deployment Guide

### Railway

```bash
# Install Railway CLI
npm install -g @railway/cli

# Login and deploy
railway login
railway new
railway up

# Set environment variables in Railway dashboard:
# DATABASE_PATH=/app/data/snippets.db
# NEXT_PUBLIC_APP_URL=https://your-app.railway.app
```

Note: Railway uses ephemeral volumes by default. Add a persistent volume mounted at `/app/data` to retain your database.

---

### Fly.io

```toml
# fly.toml
app = "snippet-vault"
primary_region = "iad"

[build]

[[services]]
  internal_port = 3000
  protocol = "tcp"

  [[services.ports]]
    port = 443
    handlers = ["tls", "http"]

[mounts]
  source = "snippet_data"
  destination = "/app/data"
```

```bash
flyctl launch
flyctl volumes create snippet_data --region iad --size 1
flyctl deploy
```

---

### DigitalOcean App Platform

1. Connect your GitHub repo
2. Select **Dockerfile** as build method
3. Add environment variable: `DATABASE_PATH=/app/data/snippets.db`
4. Attach a **Storage** component mounted at `/app/data`
5. Deploy

---

### Self-Hosted VPS

```bash
# Clone and build
git clone https://github.com/AgastyaTeja1/project-2026-04-21-snippet-vault.git
cd project-2026-04-21-snippet-vault

# Production deploy
cp .env.example .env
# Edit .env with your domain
docker-compose up -d

# Optional: Nginx reverse proxy
# proxy_pass http://127.0.0.1:3000;
```

---

## Design System

### Color Palette

| Token | Dark Mode | Light Mode | Usage |
|---|---|---|---|
| `--bg-primary` | `#0f0f1a` | `#f8fafc` | Page background |
| `--bg-secondary` | `#16162a` | `#f1f5f9` | Sidebar/secondary bg |
| `--bg-card` | `rgba(255,255,255,0.04)` | `rgba(0,0,0,0.03)` | Glass card fill |
| `--border` | `rgba(255,255,255,0.08)` | `rgba(0,0,0,0.08)` | Card/section borders |
| `--accent` | `#0ea5e9` | `#0284c7` | Interactive elements |

### Typography

- **Headings:** Inter (system fallback), weights 600–800
- **Body:** Inter, weights 400–500
- **Code:** JetBrains Mono → Fira Code → system monospace

### Design Trends Implemented

1. **Glassmorphism** — `.glass-card` uses `backdrop-blur-md` + `rgba` backgrounds + `border rgba(255,255,255,0.08)` with inner highlight `box-shadow`. Used on snippet cards, navbar, detail meta bar.

2. **Motion UI** — Framer Motion `initial/animate` with staggered `delay: index * 0.05` on snippet cards; spring physics on the delete confirmation modal (`stiffness: 300, damping: 25`); AnimatePresence for error message mount/unmount.

3. **Micro-interactions** — `active:scale-95` on all buttons; `hover:scale-[1.01]` on cards; copy button reveals on group hover; gradient bottom border slides in on card hover; copy button shows green check on success.

4. **Gradient accents** — Gradient text on logo/headings (`from-sky-400 via-blue-400 to-indigo-400`); gradient buttons (`from-sky-500 to-indigo-600` with glow shadow); gradient language bars in stats.

5. **Skeleton loaders** — `SkeletonCard` with shimmer animation (background-position CSS animation) shown for every loading state.

6. **Neubrutalism elements** — Available via `.shadow-neubrutalism` utility; used on stat value numbers with high-contrast accent blocks.

---

## Performance

- **SQLite WAL mode** — Allows concurrent reads during writes, better throughput for multiple tabs
- **Database indexes** — `language`, `created_at DESC`, and `tag_id` indexed for the three most common query patterns
- **Lazy highlight.js** — Language modules loaded on-demand (dynamic `import()`) so the initial page doesn't load a 1MB syntax bundle
- **Next.js static pages** — `/stats`, `/snippets/new`, and the 404 page are pre-rendered at build time
- **Server Components** — Home page and snippet detail are Server Components; only interactive parts (`SearchBar`, `TagFilter`, `DeleteButton`) are Client Components, minimizing hydration payload

---

## Security

- **Input validation** — All API inputs validated with Zod schemas before touching the database; malformed JSON returns `400`, schema violations return `422` with field-level error details
- **Rate limiting** — 60 requests/minute per IP on all write endpoints (POST, PUT, DELETE); configurable via `RATE_LIMIT_RPM` env var
- **SQL injection** — Uses parameterized queries exclusively (`?` placeholders via better-sqlite3 prepared statements); no string interpolation into SQL
- **XSS** — Code preview in cards uses `textContent` assignment (not `innerHTML`); highlight.js escapes HTML entities before injecting highlighted markup
- **Environment secrets** — Database path and config via environment variables, never hardcoded; `.env` gitignored
- **Foreign key enforcement** — `PRAGMA foreign_keys = ON` ensures referential integrity at the database level

---

## Known Limitations

- **Single user** — No authentication or multi-tenancy; designed for personal/team self-hosted use where the URL is the access control
- **In-memory rate limiting** — Rate limiter state is lost on server restart; for production scale, replace with Redis
- **No code execution** — Snippet Vault stores and displays code, not runs it
- **Search is LIKE-based** — Full-text search uses SQL `LIKE '%query%'` which is sequential scan on large datasets; for 10,000+ snippets, add SQLite FTS5
- **No offline support** — No service worker / PWA; requires network connection to the server

---

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feat/your-feature`
3. Make your changes with tests
4. Ensure all tests pass: `npm test`
5. Ensure build passes: `npm run build`
6. Run linting: `npm run lint`
7. Submit a pull request with a description of the change

### Coding Standards

- TypeScript strict mode — no `any` without justification
- All API inputs validated with Zod
- New utility functions go in `src/lib/utils.ts` with accompanying tests
- Components follow the existing glassmorphism/dark-first pattern
- No comments unless the WHY is non-obvious

---

## License

MIT © 2026

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.
