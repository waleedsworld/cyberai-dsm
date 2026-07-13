# Saudi Cyber AI

> **Paste a URL. Get a compliance verdict.** AI-powered website compliance checks and cyber-risk insights for Saudi &amp; GCC enterprises — wrapped in a fast, dark, editorial landing experience with a live `/compliance-check` flow.

<p align="center">
  <img src="https://img.shields.io/badge/Vite-5.4-646CFF?logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/React-18.3-61DAFB?logo=react&logoColor=black" alt="React 18" />
  <img src="https://img.shields.io/badge/TypeScript-5.8-3178C6?logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/shadcn/ui-Radix-000000" alt="shadcn/ui" />
  <img src="https://img.shields.io/badge/Cloudflare_Workers-Static_Assets-F38020?logo=cloudflare&logoColor=white" alt="Cloudflare Workers" />
  <img src="https://img.shields.io/badge/license-Proprietary-lightgrey" alt="License" />
</p>

Security shouldn't feel like reading a legal PDF at 2 a.m. Saudi Cyber AI turns *"is my site actually compliant?"* into a URL you paste and a report you read — with a landing page that looks the part while it's at it.

<p align="center">
  <img src="assets/compliance-check.png" alt="Saudi Cyber AI — compliance-check walkthrough" width="820" />
  <br />
  <em>The <code>/compliance-check</code> flow: region select → URL submit → scan → laws → report.</em>
</p>

![Hero](docs/media/hero.png)

---

## What's inside

- **Editorial hero** — serif headline, animated beams, and a live UnicornStudio background over a pure-black canvas.
- **Ticker + feature grid** — AI threat detection, predictive analytics, ethical compliance, process automation, and data governance.
- **Metrics, testimonials &amp; pricing** — social-proof and plan sections wired to real in-page anchors.
- **Compliance Check flow** (`/compliance-check`) — paste a website URL, pick a region, and kick off a scan → laws → report workflow against the backend API.
- **API playground** (`/api-test`) — a developer console for exercising every backend endpoint (regions, laws, site info, scans, reports).
- **Mobile-first navigation** — a proper hamburger menu with a scroll-locked slide-down panel, so the site is fully usable on a phone.
- **Fully responsive** — from a 390px handset up to a 1440px display.

| Features grid | Pricing | Compliance check |
| --- | --- | --- |
| ![Features](docs/media/features.png) | ![Pricing](docs/media/pricing.png) | ![Compliance](docs/media/compliance.png) |

<p align="center">
  <img src="docs/media/mobile-menu.png" alt="Mobile navigation menu" width="300" />
</p>

---

## Tech stack

| Layer | Choice |
| --- | --- |
| Build tool | **Vite 5** (SWC React plugin) |
| Framework | **React 18** + **TypeScript** |
| Styling | **Tailwind CSS** + **shadcn/ui** (Radix primitives) |
| Routing | **React Router** — landing / compliance / API-test |
| Data fetching | **TanStack Query** |
| Charts &amp; icons | **recharts**, **lucide-react** |
| Deploy target | **Cloudflare Workers** static assets (`wrangler.jsonc`) |

---

## Architecture

The frontend is a single-page app served as static assets from Cloudflare Workers. Every compliance action is a call to an external backend, selected at build time via `VITE_API_BASE_URL`.

```mermaid
flowchart LR
  U[Visitor] --> CF[Cloudflare Workers<br/>static assets]
  CF --> SPA[React SPA]

  subgraph SPA[React SPA]
    L[Landing / Index]
    C["/compliance-check"]
    A["/api-test"]
  end

  C -->|scan · laws · report| Q[TanStack Query]
  A -->|raw endpoints| Q
  Q -->|VITE_API_BASE_URL| API[Compliance backend API]
```

**Request lifecycle for a check:** pick a **region** → submit a **URL** → the app requests a **scan**, resolves the applicable **laws**, and renders a **report** — all through TanStack Query against `API_BASE_URL`.

---

## Getting started (from zero)

You'll need **Node.js 18+** and **npm**. Check what you've got:

```sh
node -v   # should print v18 or newer
npm -v
```

Don't have Node? Grab the LTS installer from [nodejs.org](https://nodejs.org/), then reopen your terminal.

Now clone and run:

```sh
# 1. Clone the repo
git clone https://github.com/waleedsworld/cyberai-dsm.git
cd cyberai-dsm

# 2. Install dependencies
npm install

# 3. Start the dev server
npm run dev
```

Vite will print a local URL (default `http://localhost:8080`). Open it and you're in.

### Build for production

```sh
npm run build     # outputs to ./dist
npm run preview   # serve the production build locally
```

### Deploy to Cloudflare Workers

```sh
npm run build     # produce ./dist
npm run deploy    # npx wrangler deploy --assets=./dist
```

---

## Usage

| Route | What it does |
| --- | --- |
| `/` | Marketing landing page — hero, features, metrics, pricing, testimonials. |
| `/compliance-check` | Interactive flow: choose a region, submit a URL, run a scan, read the report. |
| `/api-test` | Developer console to exercise every backend endpoint directly. |

---

## Configuration

The frontend talks to a compliance backend. It defaults to:

```
https://cyberaiapi.digitalsoftwaremarket.online
```

Override it at build time with an env var:

```sh
VITE_API_BASE_URL=https://your-api.example.com npm run build
```

The resolved value lives in `src/lib/api-base.ts` and is consumed everywhere through the exported `API_BASE_URL`.

---

## Project layout

```
src/
  components/      # Header, HeroSection, FeaturesGrid, PricingSection, Footer, …
  components/ui/   # shadcn/ui primitives
  pages/           # Index, ComplianceCheck, ApiTest, NotFound
  hooks/           # use-mobile, use-toast, use-scroll-animation, use-auth
  lib/             # api-base, utils
public/            # favicons, og image, robots.txt
docs/media/        # README screenshots
assets/            # demo.gif and other README assets
```

---

## Live demo

Live demo — deploying soon.

---

## License

Copyright &copy; techrealm. All rights reserved.
