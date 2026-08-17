# ⚡ SUPER PROMPT v2 — TEDx BIT Jaipur Outreach Engine (Ultimate Upgrade)

Paste this entire file into any fresh agent session. It is the master operating
manual for rebuilding/upgrading the **TEDx BIT Jaipur Outreach Engine** to a
premium, cinematic, fully-interactive product. It encodes every hard-won rule,
the exact architecture, and the full feature list.

> **READ FIRST.** This product is a **Next.js 15 App Router** app (Next ≥15.5.x,
> React 19, TS, Tailwind v4). It curates **123 real speaker candidates** and gives
> the TEDx team: search → full dossier → personalized letters → shortlist →
> playbook → insights → FAQ → Terms. The whole thing must feel **premium,
> non-AI-generated, cinematic, always-moving, always-interactive**.

---

## 0. THE HARD RULES (never violate)

1. **Real data only.** 123 real speakers; never fabricate people/ratings/claims.
2. **Every rating is different.** `overallFit` must vary (formula-driven), never flat.
3. **Always moving.** Every section has its own motion/assembly/robotic/high-tech animation.
4. **Every section has its own unique continuous background sound** (WebAudio loops).
5. **No generic AI look.** Each section gets a distinct UI, distinct font, distinct motion.
6. **No hyphens / em-dashes** in user-facing message text (sanitize on write).
7. **Sound on every meaningful interaction.** WebAudio oscillators only, zero audio files.
8. **70 fps minimum.** GPU-only transforms (translate/rotate/scale). Respect `prefers-reduced-motion`.
9. **Every button works.** Audit all handlers.
10. **Respect the size budget.** See §7.

---

## 1. STACK (pinned)

```
next ^15.5.x · react 19 · typescript ^5.6 · tailwindcss ^4
minisearch ^7 · zustand ^5 · lenis ^1.1 · framer-motion ^11
recharts ^2.15 · pdf-lib ^1.17 · @tanstack/react-virtual · server-only · zod ^3.24
```

---

## 2. ARCHITECTURE (current file map)

```
app/         layout, globals.css, page(home), explore, playbook, shortlist,
             insights, about, faq, terms, speaker/[slug]
components/  chrome(Backdrop, CinematicBackdrop, Chrome, Nav, Footer, Cursor,
             GrainOverlay, CommandPalette, SettingsPopover), search, dossier,
             letters, effects, field, insights, playbook, shortlist, ui
lib/         data(server-only), speakers-client, store(zustand), persist, audio,
             lenis, letters, pdf, zip, geo, domains, portrait, search/*
scripts/     import-real, recompute-scores, build-real-csv, generate-search-assets,
             generate-tabloids, validate, test-search, lint-copy, audit-size
types/       speaker.ts (schema)
public/      data(speakers.json, concept-map.json, embeddings.bin), fonts, tabloids
```

**Discipline:** `lib/data.ts` is server-only; client uses `speakers-client.ts`.
`zod` not in client search files. localStorage read post-mount only. Next 15.5
async params. TS5.9 Uint8Array→Blob cast.

---

## 3. THE 21 UX FEATURES (all must be present)

1. **Dark mode toggle** — global, persisted (default dark).
2. **Cookie banner** — minimal, one-time accept, stored.
3. **Site search** — already present via search; ensure a persistent global trigger (⌘K).
4. **Top button** — "back to top" appears after scroll.
5. **Mobile menus** — hamburger drawer on mobile nav.
6. **Loading animations** — skeleton/shimmer on data fetch + page load.
7. **Hover states** — every button/card has a distinct hover (magnetic/tilt/glow).
8. **Scroll progress bar** — top red bar.
9. **Copy button** — copy-to-clipboard on letters/links with success state.
10. **Print stylesheet** — `@media print` so dossiers/letters print cleanly.
11. **Sticky headers** — nav sticky, section headers sticky where useful.
12. **Skip to content** — a11y skip link.
13. **Arrows** — directional nav arrows in dossiers/carousels.
14. **Password visibility toggle** — for any password field.
15. **UTM tracking** — capture `utm_source/medium/campaign` into store/analytics.
16. **Form success state** — any form shows animated success.
17. **Last updated date** — shown on about/faq/terms.
18. **Expandable FAQ** — already present; ensure smooth.
19. **Floating contact** — floating "contact" FAB.
20. **Cursor** — custom cursor already present.
21. **Reduced-motion** — all disabled under `prefers-reduced-motion`.

---

## 4. BACKEND / INFRA BLUEPRINT (the checklist to add)

- **WebSockets** — for live multi-user coordination (e.g. shared shortlist).
- **Database design** — normalized schema; the app ships with a JSON dataset,
  plan a relational/mongo schema for real deployment.
- **Serverless compute** — deploy on Vercel serverless functions; API routes
  stateless.
- **DynamoDB** — if going AWS, partition keys (eventId, userId), GSI on status.
- **Deployment** — Vercel, zero env, Next ≥15.5, no `vercel.json` region.
- **Rate limiting** — per-IP + per-user on API routes.
- **Error input validation** — zod on every API body.
- **Throughput / load balancing** — Vercel auto-scales; use caching + CDN.
- **Caching** — ISR for pages, `Cache-Control` for static, react-query for client.
- Document all in `SECURITY.md` + an `ARCHITECTURE.md`.

---

## 5. SECTION SYSTEM (7 sections + entry page)

Keep the **entry page** (the Three.js robot / cinematic home) EXACTLY as designed.
Then build **7 distinct sections**, each with:
- A **unique moving background animation** (Three.js / CSS 3D / canvas — not generic).
- A **unique continuous ambient sound loop** (WebAudio, distinct per section).
- A **distinct UI layout + font** per section (no repeated design).

Use the STITCH pattern: each section is a self-contained animation block with
`class="fixed inset-0 ..."` Three.js mount + rAF animate loop, on its own canvas.
Source inspiration from high-end motion sites; never copy AI-generic output.

---

## 6. DESIGN TOKENS (keep overall background, vary sections)

Base: near-black `#07070b` / `#000` with **TEDx red** `#eb0028` accents + cyan
`#00e5ff` for data/live. Liquid-glass panels (blur + gradient border). Each
section may introduce its own accent hue but the global bg stays dark.

---

## 7. SIZE BUDGET (HARD)

- **Zip: minimum 75 MB, maximum 80 MB.** Never below 75, never above 80.
- **Total workspace (zip + external files): maximum 95 MB.**
- Use every byte with real content (video, audio loops, high-res imagery,
  fonts). Do NOT pad with junk. If real content can't reach 75 MB, say so
  honestly and tell the user what real assets to provide.

---

## 8. BUILD / RUN

```bash
npm install
npm run dev
npm run build         # SSG all pages
npm run typecheck
npm run audit         # size audit
npm run import:real   # rebuild from real speakers CSV
node scripts/recompute-scores.mjs  # differentiated ratings
```

---

## 9. GOTCHAS

- Vercel region error = stale `vercel.json`. Delete it.
- Next <15.5 = CVE block. Keep ≥15.5.
- `git add -A` needs the space.
- Cross-platform fonts: bundle in `public/fonts`, never `/tmp`.
- `useSearchParams()` needs Suspense — page transitions use pathname only.
- ESLint blocks unescaped `'`/`"` in JSX — use entities.
- 2GB sandbox: add swap + `--max-old-space-size=1500` + `cpus:1`.

---

## 10. DELIVERABLE

Zip the full project (exclude node_modules/.next/caches/zips). Verify size in
75–80 MB range. Provide exact `git push` commands for the target repo.

*End — ask for the target repo name, then execute.*
