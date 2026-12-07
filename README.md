<div align="center">

# Ahademy

**Learn STEM from first principles — real-world phenomena, backward reasoning trees, timed mock exams, and a private local/BYOK AI tutor.**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![Node](https://img.shields.io/badge/Node-%3E%3D26.12.1-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Vite+](https://img.shields.io/badge/Vite%2B-vp-646CFF?logo=vite&logoColor=white)](https://viteplus.dev/)
[![Built with Effect](https://img.shields.io/badge/Effect-4.1.2-000000)](https://effect.website/)
[![React 19](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)](https://react.dev/)

</div>

Ahademy is a bilingual (Vietnamese & English) STEM learning platform built for K–12 and university entrance students. Every concept opens with an everyday phenomenon and plain-language analogy before walking backward from the target quantity to the given facts, backed by interactive practice studios, timed national mock exams, a custom pure-SVG scientific renderer (`math-geometry`, `tikz-3dplot`, `chemfig`, `circuitikz`), and a cross-platform Electron desktop app.

<p align="center">
  <img src="./docs/assets/screenshots/home.png" alt="Ahademy Home workspace with exam countdowns and personalized STEM study feed" width="100%" />
</p>

---

## Features Showcase

### 1. Concept Reader & Backward Reasoning Trees

Lessons follow a structured 4-step pedagogy: **Simple Intuition (ELI5)**, **Everyday Analogy**, **Real-World Phenomenon**, and **Multi-Method Backward Reasoning**. Students see *why* each formula appears by tracing backward from what is asked to what is given, then verify understanding through 3-tier practice drills and interactive labs.

<p align="center">
  <img src="./docs/assets/screenshots/concept-reader.png" alt="Ahademy Concept Reader showing ELI5 intuition, everyday analogy, real-world hook, and problem archetypes" width="100%" />
</p>

### 2. Timed Mock Exam Simulator

Supports official 3-part Vietnamese National High School Graduation (**THPT**) exam structure — multiple-choice, 4-statement true/false clusters scored on the non-linear `0.1 / 0.25 / 0.5 / 1.0` scale, and numerical short-response grids — with filterable subject catalogs, countdown timers, scratchpad drawer, and step-by-step post-exam diagnosis. Students can also author and contribute practice papers via `/exam/contribute`.

<p align="center">
  <img src="./docs/assets/screenshots/exam-simulator.png" alt="Mock Exam Library with filters across Mathematics, Physics, and Chemistry THPT practice papers" width="100%" />
</p>

### 3. Study Studio (Flashcards, Quiz, Mind Map & Whiteboard)

Every concept connects directly into a multi-tool **Study Studio** featuring spaced-repetition Flashcards, Rapid Quizzes, an interactive **Mind Map** with a synced Markdown/LaTeX notes inspector, and an infinite rough-drawn **Whiteboard** with math label overlays, grid snapping, and JSON/SVG import & export.

<table>
  <tr>
    <td width="50%">
      <img src="./docs/assets/screenshots/study-studio-mindmap.png" alt="Study Studio Mind Map with branching concept nodes, synced STEM notes panel, and Ask AI branch action" width="100%" />
      <p align="center"><sub>Interactive Mind Map & Notes Inspector</sub></p>
    </td>
    <td width="50%">
      <img src="./docs/assets/screenshots/study-studio.png" alt="Study Studio Whiteboard with vector drawing tools, color swatches, stroke controls, and concept tool switcher" width="100%" />
      <p align="center"><sub>Vector Whiteboard & Concept Tool Switcher</sub></p>
    </td>
  </tr>
</table>

### 4. Private BYOK & Desktop AI Tutor Studio

A Socratic AI Tutor powered by TanStack AI + Effect v4 that supports both **Bring-Your-Own-Key** browser providers (Gemini, OpenAI, Anthropic, OpenRouter, Ollama, LM Studio) and local CLI/OAuth runtimes (`codex`, `claude`) inside the Electron desktop app. Its integrated **LaTeX / STEM composer** supports multiline geometry blocks (`Enter` adds lines inside fenced blocks, `Ctrl/⌘+Enter` sends), live formula completion, and `@skill` quick commands.

<p align="center">
  <img src="./docs/assets/screenshots/ai-tutor-composer.png" alt="AI Tutor Studio with embedded LaTeX composer editing a multiline math-geometry block" width="100%" />
</p>

### 5. STEM Markdown Editor, 2D/3D Geometry Builder & Native TeX Renderer

Powered by CodeMirror 6 and [`@ahademy/comark-tikz`](./packages/comark-tikz), Ahademy renders rich technical diagrams client-side into crisp SVG without requiring a LaTeX server binary:

- **`math-geometry`** — Euclidean 2D constructions, altitudes, circles, angles, and automatic polygons
- **`tikz-3dplot`** — Axonometric 3D pyramids, prisms, cones, spheres, arcs, and hidden dashed edges
- **`chemfig` & `\schemestart ... \schemestop`** — Aromatic rings, wedges/dashes, functional groups, and chemical reaction schemes
- **`circuitikz`** — European/ANSI resistors, capacitors, inductors, voltage sources, grounds, and switches
- Additional domain fences: `math-2d` function plots, `variation-table`, `physics-diagram`, `biology-pedigree`, `logic-tree`, and `data-chart`

<table>
  <tr>
    <td width="50%">
      <img src="./docs/assets/screenshots/geometry-builder.png" alt="Interactive 2D and 3D Geometry Builder dialog" width="100%" />
      <p align="center"><sub>Interactive 2D & 3D Visual Geometry Builder</sub></p>
    </td>
    <td width="50%">
      <img src="./docs/assets/screenshots/stem-diagrams.png" alt="Live preview rendering 2D geometry, chemfig molecule, circuitikz RLC circuit, and 3D TikZ pyramid" width="100%" />
      <p align="center"><sub>Pure-SVG rendering: Geometry, Chemfig, CircuiTikZ & TikZ-3D</sub></p>
    </td>
  </tr>
</table>

### 6. Study Schedule, Community & Admin CMS

- **Study Schedule (`/schedule`)**: Weekly and monthly calendar grid with drag-to-create study blocks, categories, exam deadlines, and Vietnamese holidays.
- **Community & Applications (`/community`, `/applications`)**: Concept discussions, student/teacher analogies, and real-world STEM articles.
- **Admin CMS (`/admin/*`)**: Role-gated workspace with structured lesson & exam builders, `.docx`/`.pdf` exam import, community moderation, and S3/R2 concept-pack publishing.
- **Cross-Platform Desktop App (`apps/desktop`)**: Electron shell paired with a lightweight headless Node daemon (`apps/local-daemon`) exposing local AI runtimes over WebSockets.

<p align="center">
  <img src="./docs/assets/screenshots/schedule.png" alt="Weekly study schedule grid showing morning school classes, afternoon extra classes, STEM club, evening self-study blocks, and a Saturday mock exam" width="100%" />
</p>

---

## Monorepo Architecture

```text
ahademy/
├── apps/
│   ├── web/              # React 19 + TanStack Router + Effect Atom/Machine web client
│   ├── server/           # Effect HTTP/RPC API server, Better Auth, PostgreSQL & R2/S3 stores
│   ├── desktop/          # Electron main/preload shell with IPC & native updater
│   └── local-daemon/     # Local WebSocket runtime daemon (CLI/OAuth model bridges & workspaces)
├── packages/
│   ├── domain/           # Shared Effect schemas, state machines, scoring, exam parsers & RPC contracts
│   ├── ui/               # Base UI + ui-sdk primitives, CodeMirror 6 STEM editor, Geometry Builder & Whiteboard
│   ├── comark-tikz/      # Pure-TypeScript parser & SVG renderer for TikZ, tikz-3dplot, CircuiTikZ & Chemfig
│   ├── content-cli/      # Seed K–12 curriculum packs, mock exams, and pack validation CLI
│   ├── database/         # Drizzle ORM PostgreSQL schema, client & admin promotion CLI
│   ├── auth/             # Better Auth server/client config with email normalization & role guards
│   ├── local-runtime/    # Effect services powering the desktop local daemon
│   ├── env/              # Varlock schema helpers
│   ├── tailwind/         # Shared design tokens and Tailwind CSS v4 theme preset
│   └── config/           # Shared TypeScript, Oxlint rules plugin & @tanstack/redact Vite preset
├── messages/             # Paraglide i18n dictionaries (vi.json & en.json)
└── infra/                # Cloudflare / Alchemy deployment configuration
```

---

## Prerequisites

- **Node.js**: `>= 26.12.1`
- **[Vite+ (`vp`)](https://viteplus.dev/guide/)**: Unified CLI managing workspace dependencies, scripts, formatting, linting, testing, and builds
- **Docker & Docker Compose** *(optional — required only for running the backend with PostgreSQL 17 and local S3/R2 via RustFS)*

---

## Getting Started

### 1. Clone and install dependencies

```bash
git clone https://github.com/nos-nart/ahademy.git
cd ahademy
vp install
```

> **Note:** Installing dependencies also compiles Paraglide i18n messages. If you edit `messages/vi.json` or `messages/en.json` later, recompile with:
> ```bash
> vp run --filter @ahademy/web i18n:compile && vp run --filter @ahademy/server i18n:compile
> ```

### 2. Quick Start — Frontend Only (Seed Lessons, Simulator, Studio & BYOK Tutor)

You can run the web app standalone in seconds without starting Docker or Postgres. Seed curriculum packs, mock exams, Studio whiteboard/flashcards, schedule persistence, and BYOK AI chat all work locally in the browser:

```bash
vp run dev:web
```

Open [http://localhost:3001](http://localhost:3001) (use `/vi` or `/en` prefixes to switch locales).

### 3. Full-Stack Setup (Web + Effect Server + Postgres 17 + RustFS)

Start the local PostgreSQL and RustFS containers defined in [`docker-compose.yml`](./docker-compose.yml):

```bash
vp run docker:up
vp run db:push
vp run dev
```

Default environment schemas live in [`apps/server/.env.schema`](./apps/server/.env.schema) and [`apps/web/.env.schema`](./apps/web/.env.schema) (loaded by Varlock with local development defaults pre-filled):

| App | Default URL | Notes |
| --- | --- | --- |
| `@ahademy/web` | `http://localhost:3001` | Proxies `/api/auth`, `/rpc`, `/health` to `:3000` |
| `@ahademy/server` | `http://localhost:3000` | PostgreSQL `postgresql://postgres:postgres@localhost:5432/ahademy` |
| RustFS (local S3/R2) | `http://127.0.0.1:9000` / `:9001` | Console UI at `:9001` (`rustfsadmin` / `rustfsadmin`) |

To grant an account admin access to `/admin`:

```bash
vp run db:promote-admin you@example.com
```

### 4. Electron Desktop App

```bash
# Run desktop app in development (starts local daemon + Electron shell)
vp run dev:desktop

# Build web, daemon, and Electron bundles
vp run build:desktop

# Package installers
vp run package:desktop:mac
vp run package:desktop:win
```

---

## Available Scripts

| Command | Description |
| --- | --- |
| `vp run dev` | Run `@ahademy/server` (`:3000`) and `@ahademy/web` (`:3001`) in parallel |
| `vp run dev:web` | Run the web app standalone on port `3001` |
| `vp run dev:server` | Run the Effect backend API server on port `3000` |
| `vp run dev:desktop` | Launch the Electron desktop app in dev mode |
| `vp run test` | Run test suites across all workspace packages |
| `vp lint --deny-warnings` | Run Oxlint + custom workspace/anti-slop rules with zero warnings allowed |
| `vp run knip` | Verify zero unused files, exports, or dependencies |
| `vp run typecheck` | Run `tsc --noEmit` across all workspace packages |
| `vp run build` | Build all packages and apps |
| `vp fmt` / `vp check` | Format code or run format, lint, and type checks via Vite+ |
| `vp run docker:up` / `vp run docker:down` | Start or stop PostgreSQL 17 and RustFS containers |
| `vp run db:push` / `vp run db:studio` | Push Drizzle schema or open Drizzle Studio |

---

## Contributing

Contributions are welcome — bug fixes, curriculum packs, diagram renderer improvements, accessibility polish, and translations all help!

1. **Fork** the repository and create a topic branch:
   ```bash
   git checkout -b feat/your-feature-name
   ```
2. **Follow repository conventions** (see [`AGENTS.md`](./AGENTS.md) for architecture details):
   - Keep copy bilingual in [`messages/vi.json`](./messages/vi.json) and [`messages/en.json`](./messages/en.json) and recompile Paraglide (`i18n:compile`) before pushing.
   - Omit `.js` extensions on relative TypeScript imports and import Vite/Vitest via `vite-plus`.
   - Use `@ahademy/ui` primitives and Effect v4 patterns (`Effect.fn`, `Schema.TaggedError`).
3. **Verify locally before opening a Pull Request**:
   ```bash
   vp lint --deny-warnings
   vp run knip
   vp run typecheck
   vp run test
   ```
4. Open a clear **Pull Request** describing what changed, why, and any UI screenshots if visual behavior changed.

---

## License

This project is **free and open source**, distributed under the [MIT License](./LICENSE).
