# Avanthika K S — Portfolio

A personal portfolio for Avanthika K S, a final-year Electronics and Communication Engineering student at Government Engineering College, Palakkad, working across product design and frontend development. The portfolio brings together digital product work, software projects, and embedded prototypes.

The home page is an interactive desktop-inspired environment: a forest-green workspace with a compact system panel, application launcher, dock, and one active cream-colored window at a time. Visitors can explore Welcome, Work, About, How I Work, Sketchbook, Resume, Education, Contact, and a safe portfolio Terminal. The layout adapts to mobile, where navigation remains available and app windows use the full screen.

Project details use the existing case-study content, with direct `/work/[slug]` pages still available. The `/about`, `/experiments`, and `/resume` routes remain directly addressable, and `/projects/[slug]` continues to redirect to the matching work case study.

## Tech Stack
- **Framework:** Next.js 14 (App Router) + React 18 + TypeScript
- **Styling & tokens:** Tailwind CSS + CSS Custom Properties (`app/tokens.css`, `app/globals.css`)
- **Icons and motion:** Lucide React, Framer Motion, GSAP + ScrollTrigger, and `@figma/expressive-components`
- **Images:** `next/image` configured for AVIF & WebP (`next.config.mjs`)

## Content Schema (`content/content.ts`)
`content/content.ts` is the canonical source for portfolio copy, project case studies, profile details, experience, education, skills, certifications, resume files, contact links, and SEO metadata. It also contains the data collections for experiments, photography, and design work; empty collections are shown honestly rather than filled with invented entries. The About app includes the existing GitHub contribution graph, with an offline fallback.

When adding or changing portfolio content, update the canonical content and its typed data in `app/types.ts`. Keep project status, outcomes, media, and external links grounded in the supplied records.

## Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Production Build & Lint

```bash
npm run build
npm run lint
npm run start
```

## Deploy to Vercel
1. Push the repository to GitHub.
2. Import the repository in [Vercel](https://vercel.com/new) (Next.js preset is auto-detected).
3. Deploy — `sitemap.xml`, `robots.txt`, and `opengraph-image` are generated automatically at build time.
