# Saksham Arya: Portfolio

My personal portfolio site.

**Live:** https://portfoliotest-two-chi.vercel.app

## Highlights

- **Five-word entrance animation** ("Hi · I build · Chatbots · Web apps · Payments") driven by a small custom engine (`entrance-engine.ts`)
- **Halftone background**: project screens drawn in dots that scroll behind the content
- Scroll **reveal** animations
- All content (projects, experience, skills, education) lives in one file: `src/data/profile.ts`
- Resume available at `/resume.pdf`

## Tech stack

Next.js 16 (App Router) · React 19 · TypeScript. No animation or UI libraries.

## Run locally

```bash
npm install
npm run dev
```

To update the content, edit `src/data/profile.ts`. To show a real screenshot in the background, put it in `public/shots/` and set `src` on the matching entry in `backgroundShots`.
