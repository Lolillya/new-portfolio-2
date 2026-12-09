# Testing

Owned by qa-tester. Automated checks run from `app/`; the second half is the manual checklist for what only real devices, the deployed site and a human can verify.

## Automated

| What | Command (in `app/`) | Notes |
| --- | --- | --- |
| Unit and component | `npm test` | Vitest + React Testing Library. Run it from a shell whose cwd is spelled with the real drive-letter case (`C:`), see learnings (`#vitest #windows`). |
| Types | `npx tsc -b` | Part of `npm run build`. |
| Lint | `npx eslint .` | Covers `e2e/` too. |
| Build + budget | `npm run build` | Fails when initial JS passes 140 KB gzipped. |
| End to end | `npx playwright test` | Builds, then serves `vite preview` on port 4173 (`reuseExistingServer` is on locally, so a running preview is reused). Stop the preview when you finish. |

### The e2e matrix (`app/playwright.config.ts`)

| Project | Viewports | Specs |
| --- | --- | --- |
| `default-390/768/1024/1440` | 390x844, 768x1024, 1024x768, 1440x900 | `page`, `hero`, `rail` (1024 and up), `menu` (below 1024), `a11y` (390 and 1440) |
| `reduced-390/1440` | 390x844, 1440x900, `reducedMotion: "reduce"` | `reduced` |
| `no-js-390/1440` | 390x844, 1440x900, `javaScriptEnabled: false` | `no-js` |

Specs skip themselves where a feature does not exist (the rail below 1024, the menu from 1024), so a skipped test is normal.

- **No browser download.** The config uses the Chromium already in the Playwright cache (`%USERPROFILE%\AppData\Local\ms-playwright\chromium-1248`) and falls back to Edge (`channel: "msedge"`). Set `PW_CHROMIUM` to point at any other Chromium-based binary.
- **Overlay scrollbars at 390 and 768.** `--enable-features=OverlayScrollbar` is passed for those two sizes. With `scrollbar-gutter: stable`, a desktop Chrome scrollbar costs 15px of a 390 viewport even when hidden, which a phone would not.
- **Smooth scrolling is on globally.** Specs jump with `scrollTo({ behavior: "instant" })` and settle with `helpers.settle` (three equal `scrollY` reads a frame apart). With JavaScript off `requestAnimationFrame` never fires, so `no-js.spec.ts` polls instead.
- **Hero screenshots** are written to `app/test-results/hero/{width}-p{000,035,050,070,100}.png` (git-ignored). They are compared by eye with `docs/designs/light/hero-*.png`; there is no pixel diff, because pen.dev exports will not match a browser render.
- **Contrast checks** (hero text, no-JS nav) screenshot the page with the text made transparent and measure the text colour against the pixels behind each line box (2nd percentile, so a single star pixel does not decide it; the true minimum is logged).
- Lighthouse: `CHROME_PATH=<chromium> npx lighthouse http://localhost:4173/ --chrome-flags="--headless=new --no-sandbox"` (add `--preset=desktop` for desktop).

## Manual checklist

Tick each on the date you run it. "Run once" results from 2026-12-10 are in the next section.

### iOS Safari (a real iPhone, current iOS)

- [ ] The page loads with no horizontal scroll at the device width, portrait and landscape.
- [ ] The hero scrubs smoothly with the thumb. No jank, no flicker of the fixed nav, and the address bar collapsing does not make the hero jump or leave a gap at the bottom (`svh` units).
- [ ] The scene's blur and grain layers paint (Safari is the most likely to drop `mask-image` or `filter`).
- [ ] The Menu button opens the sheet; the page behind does not scroll; Close and a section link both work; focus lands sensibly after a link.
- [ ] Tap targets feel right (Menu button, hero buttons, menu links, contact rows).
- [ ] Safe areas: nothing sits under the notch or home bar.
- [ ] Reduced motion on (Settings, Accessibility, Motion): the hero is one calm screen and nothing is hidden.
- [ ] Add to Home Screen is not needed; check the theme colour of the browser bar only if one is set.

### Android Chrome (a real mid-range phone)

- [ ] The same list as iOS.
- [ ] Scroll performance on a mid-range device: no visible dropped frames while scrubbing the hero (DevTools remote debugging, Performance, no long tasks over 50 ms).
- [ ] First load on mobile data feels fast; the headline appears before the forest paints.
- [ ] Font scaling (Settings, Display, Font size, largest): no overlap or clipped text.
- [ ] Dark mode on the phone: the site stays in its light theme (no dark theme in the MVP) and is readable.

### The deployed Vercel preview (task 13 and Phase 5)

- [ ] `curl -I` shows the CSP, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy` and `X-Frame-Options`, and `/assets/*` is `immutable`.
- [ ] No CSP violation in the console at 390 and 1440 (open the preview with the console showing).
- [ ] An unknown path returns 404.
- [ ] A hard refresh on `/#projects` lands on Projects.
- [ ] Lighthouse mobile and desktop on the preview URL meet the budgets in `docs/architecture.md` section 7.
- [ ] The build log shows the `build-tokens.mjs --check` step passing.
- [ ] No third-party requests in the Network tab (fonts and every asset come from the same origin).

### Social link previews

Only once the production URL is set (`VERCEL_PROJECT_PRODUCTION_URL`); the tags are omitted without it.

- [ ] Paste the URL into LinkedIn's Post Inspector, Facebook's Sharing Debugger and a WhatsApp or Messenger chat: title, description and the 1200x630 image show.
- [ ] The `og:image` still shows the "[CV link to confirm]" placeholder until the CV link is real: re-shoot `app/public/og.png` before launch.
- [ ] `view-source:` shows the canonical, `og:url` and the JSON-LD `Person` (no `sameAs` while the profile links are placeholders).

### Before launch (content)

- [ ] No `[...]` placeholder is left on the page (`LAUNCH=1 npm test` in `app/` is the gate): CV link, experience dates, profile URLs, the contact note.
- [ ] The CV PDF metadata (author, address) is stripped.

## Run once, 2026-12-10 (preview build, this PC)

Environment: Windows 11, Chromium 1248, Lighthouse 13.7.0 with its default simulated throttling (mobile: slow 4G, 4x CPU). Lighthouse numbers on this machine vary a lot between runs.

### Lighthouse against the section 7 budgets

| | LCP | TBT | CLS | Perf | A11y | Best practices | SEO | Transferred |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Budget | mobile 2.5 s, desktop 1.5 s | mobile 150 ms | 0.05 | n/a | n/a | n/a | n/a | 300 KB at 390 |
| Mobile run 1 | 2.9 s | 3,220 ms | 0 | 61 | 96 | 100 | 100 | 257 KiB |
| Mobile run 2 | 2.8 s | 380 ms | 0 | 87 | 96 | 100 | 100 | 257 KiB |
| Mobile run 3 | 2.7 s | 640 ms | 0 | 80 | 96 | 100 | 100 | 257 KiB |
| Desktop | 0.7 s | 10 ms | 0 | 99 | 95 | 100 | 100 | 277 KiB |

- **Desktop meets every budget. Mobile misses LCP (2.7 to 2.9 s against 2.5 s) and TBT (380 to 3,220 ms against 150 ms).** CLS is 0 everywhere. LCP is the `h1`; its "element render delay" is 1.2 to 2.0 s, so the main thread is busy when it should paint. The long tasks are mostly "unattributable" (style, layout, raster of the hero scene) plus about 0.3 s of the app bundle.
- Lighthouse accessibility is 96 and 95: its one failing audit is colour contrast on the Experience entries. They are the below-the-fold reveals, which sit at the designed opacity 0.3 until they scroll in, so it is a measurement of an unrevealed state. axe (e2e, after the reveals have played) reports no serious or critical violation.
- Initial JS is 135.74 KB gzipped (budget 140), CSS 10.4 KB, fonts 71 KB.

### Hero text contrast at the keyframes (p 0, 0.35, 0.7, 1)

Measured by `hero.spec.ts`, 2nd-percentile pixel, ratio to 1.

| Viewport | Headline (min 3:1) | Lede (4.5:1) | See projects | Get in touch |
| --- | --- | --- | --- | --- |
| 1440x900 | 14.8, 12.1, 7.7, 10.9 | 9.0, 7.1, 4.9, 6.0 | 9.5 at all four | 10.9, 8.7, 10.0, 10.8 |
| 390x844 | 15.8, 15.1, 14.2, 14.2 | 9.3, 7.9, 7.4, 7.4 | 9.5 at all four | 13.5, 10.1, 14.2, 14.2 |
| 768x1024 | 15.8, 15.8, 14.2, 14.2 | 9.7, 8.9, 7.4, 7.4 | 9.5 at all four | 14.1, 11.4, 14.2, 14.2 |
| 1024x768 | 13.8, 11.1, 7.7, 10.9 | 7.8, 6.1, 4.9, 5.6 | 9.5 at all four | 10.5, 9.0, **2.6**, 6.4 |

- **Fails: "Get in touch" at 1024x768, p 0.7, is 2.6:1** (minimum pixel 2.3). It sits on the mid-grey pine tops. The lede there is 4.9:1 at the 2nd percentile (minimum 2.9).
- The approved dip at p 0.48 to 0.52 is not one of the four keyframes; it is visible in `768-p050.png` and is as approved.

### Keyboard-only use

- 1440: Tab order is the skip link, the brand, the six rail links, the two hero buttons, the footer back-to-top link, then the browser. Every stop has a visible focus ring and scrolls into view. The CV link is a placeholder and takes no focus.
- 390: skip link, brand, Menu, the two hero buttons, the footer link. Menu: Enter opens it with focus on the first link; Tab and Shift+Tab stay in the sheet; Esc and Close return focus to the Menu button; Enter on a link closes it and the next Tab lands after the section's start, not in the hero (`menu.spec.ts`).
- The skip link moves focus to `#main` (`<main tabindex="-1">`, fixed after this run), and the next Tab lands inside `main`.

### 1440 x 760

- Moon top at 84 px (spec: 84), headline top at 173 (spec: 174), the nav bar clear of the moon, the rail clear of the branch. Screenshot: `lap-1440x760` in the task scratch folder. Met.
