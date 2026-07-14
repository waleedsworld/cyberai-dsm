# Saudi Cyber AI

> AI-powered website compliance checks and cyber-risk insights for Saudi &amp; GCC enterprises — a fast, dark, editorial landing site with a live `/compliance-check` flow. Built by **techrealm**.

Security shouldn't feel like reading a legal PDF at 2 a.m. Saudi Cyber AI turns "is my site actually compliant?" into a URL you paste and a report you read — with a landing page that looks the part while it's at it.

![Hero](docs/media/hero.png)

---

## What's inside

- **Editorial hero** — serif headline, animated beams, and a live UnicornStudio background over a pure-black canvas.
- **Ticker + feature grid** — AI threat detection, predictive analytics, ethical compliance, process automation, data governance.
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

- **Vite** + **React 18** + **TypeScript**
- **Tailwind CSS** + **shadcn/ui** (Radix primitives)
- **React Router** for the landing / compliance / API-test routes
- **TanStack Query** for data fetching
- **lucide-react** icons, **recharts** for charts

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

---

## Project layout

```
src/
  components/      # Header, Hero, FeaturesGrid, Pricing, Footer, …
  components/ui/   # shadcn/ui primitives
  pages/           # Index, ComplianceCheck, ApiTest, NotFound
  hooks/           # use-mobile, use-toast, use-scroll-animation, …
  lib/             # api-base, utils
public/            # favicons, og image, robots.txt
```

---

## Live demo

Live demo — deploying soon.

---

## License

Copyright &copy; techrealm. All rights reserved.
