# ATeamNest (`ateamnest.com`)

Static community website for **ATeamNest**, built with **React**, **Vite**, **TypeScript**, and **Tailwind CSS v4**, configured to deploy cleanly to **GitHub Pages** with a custom domain (`ateamnest.com`).

> **Tagline:** *"Any team (A Team) can be A Team (number one team, as per defense terminology) to achieve anything (building a nest)."*

## Tech Stack

- **React 19** + **TypeScript**
- **Vite 8** (static production output to `dist/`)
- **Tailwind CSS v4** (`@tailwindcss/vite`)
- **Lucide React** icons
- **Native CSS Scroll-Driven Animations** (`animation-timeline: scroll()` & `view()`) for smooth compositor-only parallax, progress bar, and scroll reveals, with progressive-enhancement JavaScript fallbacks and full `prefers-reduced-motion` support
- **Light & Dark Theme** via `<meta name="color-scheme">`, CSS `light-dark()`, FOUC-free inline init, system preference tracking, and a two-state manual override toggle synced across tabs

## Local Development

```bash
npm install
npm run dev
```

Build the production static site:

```bash
npm run build
npm run preview
```

## Deploying to GitHub Pages (`ateamnest.com`)

This repository includes:
- [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) — builds and deploys `dist/` on every push to `main`.
- [`public/CNAME`](public/CNAME) — sets the custom domain to `ateamnest.com` (copied automatically into `dist/`).

### One-time GitHub Setup

1. Push this branch to `github.com/krishnaNanduri/atn-static`.
2. Open **Settings → Pages** in the repository.
3. Under **Build and deployment → Source**, choose **GitHub Actions**.
4. Under **Custom domain**, confirm `ateamnest.com` is entered and enable **Enforce HTTPS** once DNS verifies.

### DNS Records for `ateamnest.com`

Point your apex domain (`@`) to GitHub Pages with these four `A` records:

- `185.199.108.153`
- `185.199.109.153`
- `185.199.110.153`
- `185.199.111.153`

And add a `CNAME` record for `www` pointing to `krishnananduri.github.io`.
