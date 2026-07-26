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

ShareMint brand colors are defined as CSS variables in `src/app/globals.css` and exposed to Tailwind as `brand-*` utilities:

| Token | CSS variable | Hex | Usage |
|-------|--------------|-----|-------|
| Primary | `--brand-600` | `#059669` | Buttons, links, active states |
| Primary hover | `--brand-500` | `#10b981` | Hover states |
| Primary dark | `--brand-700` | `#047857` | Gradients, emphasis |
| Primary light | `--brand-100` | `#d1fae5` | Backgrounds, badges |
| Accent | `--brand-400` | `#34d399` | Icons, decorative elements |
| Success | `--brand-600` | `#059669` | Success messages, status |
| Focus ring | `--brand-500` | `#10b981` | Input and button focus |

## Deploy on Vercel

The easiest way to deploy ShareMint is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme).

Check out the [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
