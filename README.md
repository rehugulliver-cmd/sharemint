# ShareMint

ShareMint is a premium digital guide marketplace built with Next.js. Creators can upload and sell guides, affiliates can promote products, and buyers can discover expert knowledge.

## Getting Started

First, run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Tech Stack

- [Next.js 15](https://nextjs.org) (App Router)
- React 19
- TypeScript
- Tailwind CSS v4

## Project Structure

```
src/
├── app/           # Routes and pages
├── components/    # UI components
├── data/          # Static seed data
├── lib/           # Utilities and branding
└── types/         # Shared TypeScript types
```

## Branding

Site name, metadata, and SEO constants live in `src/lib/branding.ts`. Logo components are in `src/components/ui/Logo.tsx`.

### Color system

ShareMint brand colors are defined as CSS variables in `src/app/globals.css` and exposed to Tailwind as utilities. TypeScript constants live in `src/lib/design-tokens.ts`.

| Token | CSS variable | Hex | Tailwind |
|-------|--------------|-----|----------|
| Primary | `--primary` | `#16A34A` | `brand-600` / `primary` |
| Primary hover | `--primary-hover` | `#15803D` | `brand-700` |
| Primary dark | `--primary-dark` | `#14532D` | `brand-900` |
| Primary light | `--primary-light` | `#DCFCE7` | `brand-100` |
| Accent | `--accent` | `#4ADE80` | `brand-400` |
| Background | `--background` | `#FFFFFF` | `background` |
| Secondary bg | `--background-secondary` | `#F8FAFC` | `background-secondary` |
| Text | `--foreground` | `#111827` | `foreground` |
| Border | `--border` | `#E5E7EB` | `border` |

### Component library

Shared UI primitives in `src/components/ui/`:

- `Button` — primary, secondary (green border), outline, ghost, danger
- `Badge` — draft, pending, published, rejected, sales, earnings, etc.
- `Card` — consistent card shell used by dashboard and marketplace
- `Logo`, `SectionHeading`, `GuideCard`

### Typography & spacing

Typography utilities (`.sm-heading-display`, `.sm-heading-section`, `.sm-text-body`, `.sm-text-eyebrow`) and input styles (`.sm-input`, `.sm-label`) are defined in `globals.css`. Spacing scale: 4, 8, 12, 16, 24, 32, 48, 64px.

## Deploy on Vercel

The easiest way to deploy ShareMint is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme).

Check out the [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
