# Consistency.AI — Landing Page (Assignment A5)

Repository: https://github.com/MohammadAbraransar/a5-landing-page  
GitHub Pages Live URL (once enabled in repo Settings → Pages): `https://mohammadabraransar.github.io/a5-landing-page/`

Responsive landing page for **Consistency.AI**, built with clean, dependency-free semantic HTML, CSS, and vanilla JavaScript.

## Brand Palette

| Token | Hex | Usage |
| --- | --- | --- |
| Deep Blue | `#2563EB` | Primary buttons, active phase tabs, Python block accents |
| Sky | `#4FB3F0` | Focus outlines, accent highlights, Sunday aptitude block |
| Ink | `#0B1220` | Primary body text, DSA track card, Saturday interview block |
| Page Background | `#F2F5FD` | Page canvas and soft tinted surfaces |

## What's Included

1. **Hero section** — `Plus Jakarta Sans` + `Inter` display pairing, layered radial glow, `"Join the course"` CTA (smooth-scrolls & focuses form), plus an **interactive 12×7 `D001`–`D084` Consistency Heatmap** with Wk 2 / Wk 6 / Wk 9 / Wk 12 milestone presets and hover/click day inspector.
2. **Curriculum** — Interactive 4-phase tabs covering the **12-week Python block (Days 1–84)**, connected via a milestone bridge into the dark-themed **DSA track starting Week 13**.
3. **Weekly rhythm** — Breakdown of **Monday–Friday** (learning and daily practice), **Saturday** (interview day), and **Sunday** (aptitude) with custom SVG icons, an **interactive 7-day preview strip**, and a daily consistency vs cramming comparison card.
4. **FAQ accordion** — 6 expandable/collapsible questions built with accessible `<button aria-expanded aria-controls>` controls.
5. **Sign-up form** — Name, email, and phone validation (supports 10-digit numbers with optional `+91`), inline green valid checkmarks, accessible error alerts, focus management, and a confirmation summary card. No backend required.
6. **Responsive layouts & polish** — Top scroll-progress bar, active section indicator, scroll-reveal animations (disabled under `prefers-reduced-motion`), and responsive layouts for mobile (`360px`), tablet (`768px`), and desktop (`1440px`).

## Accessibility Basics

- Skip-to-content link and semantic landmarks (`<header>`, `<nav>`, `<main>`, `<section>`, `<footer>`)
- High-contrast text pairings on `#F2F5FD`, `#FFFFFF`, `#2563EB`, and `#0B1220`
- Keyboard navigation for mobile menu (`Escape`), curriculum tabs (`ArrowLeft`/`ArrowRight`/`Home`/`End`), and FAQ buttons
- Explicit `<label>` associations, `aria-invalid`, `aria-describedby`, and `role="alert"` / `role="status"` announcements for form errors and success
- `prefers-reduced-motion` support

## Run Locally

Open `index.html` directly in your browser, or serve it locally with Python:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Deploy (Live Link)

No build step is required. Upload this folder or connect its GitHub repository to any of:

- **GitHub Pages:** Settings → Pages → Deploy from branch `main` / `/ (root)`
- **Netlify:** Drag-and-drop this folder or import the GitHub repo (Publish directory: `.`)
- **Vercel:** Import the GitHub repo with Framework Preset `Other`

## AI Disclosure

Built with assistance from Antigravity (AI coding assistant) for layout scaffolding, CSS responsiveness, and client-side validation; copy, brand palette alignment, and final review completed by Mohammad Abrar Ansar.
