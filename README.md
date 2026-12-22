# Avanthika K S — Portfolio

A personal portfolio for Avanthika K S, a final-year Electronics and Communication Engineering student at Government Engineering College, Palakkad, working across product design and frontend development. The portfolio brings together digital product work, software projects, and embedded prototypes.

The home page is an interactive desktop-inspired environment: a forest-green workspace with a compact system panel, application launcher, dock, and one active cream-colored window at a time. Visitors can explore Welcome, Work, About, How I Work, Sketchbook, Resume, Education, Contact, and a safe portfolio Terminal. The layout adapts to mobile, where navigation remains available and app windows use the full screen.

Project details use the existing case-study content, with direct `/work/[slug]` pages still available. The `/about`, `/experiments`, and `/resume` routes remain directly addressable, and `/projects/[slug]` continues to redirect to the matching work case study.

## Tech Stack
- **Framework:** Next.js 14 (App Router) + React 18 + TypeScript
- **Styling & tokens:** Tailwind CSS + CSS Custom Properties (`app/tokens.css`, `app/globals.css`)
- **Icons and motion:** Lucide React, Framer Motion, GSAP + ScrollTrigger, and `@figma/expressive-components`
- **Images:** `next/image` configured for AVIF & WebP (`next.config.mjs`)

