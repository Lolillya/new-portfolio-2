# Phase 4: Build

> Owned by **architect**. Written 2026-12-09, and updated the same day once P2 to P4 were done. Updated 2026-12-10 for the committed scrub, reveals and nav (tasks 5, 8 and 9a). How the site is built is in `docs/architecture.md` (section numbers below, as "§"). What it looks like and how it moves is in `design-system/claude.md` and `docs/designs/`.

## Rules for every task

- **The frontend lives in `app/`** (user decision, 2026-12-09; architecture §2 and §2.1). **In the task "Files" lists, paths are relative to `app/`.** The exceptions are paths that start with `design-system/` or `docs/`, and files marked "(root)". Run every npm command from `app/` (`cd app`), or from the root with `npm --prefix app …`. Never create a root `package.json`.
- **One task is one reviewable change.** Each task ends with code-reviewer's "OK to commit", and the lead commits it, split by concern. Agents don't commit.
- **"Done when" means shown, not claimed.** Paste the command output or the screenshot path in the hand-off (`verification-before-completion`).
- **Unit tests ship with the code they test** (Vitest + RTL). qa-tester owns the end-to-end suite and the manual checklist.
- **No new dependency beyond the list in task 1** without asking architect. No paid service, no third-party script, no account signup.
- **No invented content.** Copy comes from `docs/designs/COPY.md`; unknowns stay as the design's placeholders.
- **Before investigating any tool problem,** grep `.claude/learnings.md` (#vitest #windows #pendev).

## Prerequisites from ui-designer: all done (2026-12-09)

| # | Task | Output | Status |
| --- | --- | --- | --- |
| P1 | Token build script | `design-system/scripts/build-tokens.mjs` → `app/src/styles/tokens.css`, `app/src/styles/motion.ts` | **Done**; contract in `design-system/claude.md` |
| P2 | Verbatim copy dump | `docs/designs/COPY.md` | **Done**; the source for `constants.json`, the accessible labels and the list of mismatches |
| P3 | Hero layout export | `design-system/assets/hero-layout.json` | **Done**: 32 layers per breakpoint, with names matching the Motion table and the near group marked `"group": "near"` |
| P4 | Design calls | "Build calls (P4, 2026-12-09)" in `design-system/claude.md` | **Done**: (a) the rail folds to its pills past the hero, and it is a clickable scroll-progress bar (user decision, 2026-12-09; "The rail fills" in the Motion section); (b) the desktop nav takes the 72px paper bar; (c) Contact joins the rail, six items; (d) the logo pairings, `infectino` → Multimodal; (e) masks recorded in the spec |

## Build tasks

| # | Owner | Depends on |
| --- | --- | --- |
| 1 | frontend-dev | none |
| 2 | frontend-dev | 1 |
| 3 | frontend-dev | 1, P1 |
| 4 | frontend-dev | 1, P2 |
| 5 | frontend-dev | 2, 3, 4, P4 |
| 6a, 6b, 6c | frontend-dev | 5 |
| 7 | frontend-dev | 5, P3 |
| 8 | frontend-dev | 7 |
| 9a, 9b, 9c | frontend-dev | 6a to 6c, 8 |
| 9d | frontend-dev | 5, 6a to 6c, 8 |
| 10 | frontend-dev | 5 |
| 11 | frontend-dev | 2, 10 |
| 12 | qa-tester | 1 to 11, including 9d |
| 13 | lead with the user, then qa-tester | 12 |
| 14 | docs-writer | 13 |

### 1. Scaffold

- **Owner:** frontend-dev
- **Files:**
  - `package.json`, `package-lock.json`
  - `vite.config.ts`, `tsconfig.json` (plus `tsconfig.app.json` and `tsconfig.node.json` if Vite's template splits them)
  - `eslint.config.js`
  - `index.html`, `src/main.tsx`, `src/App.tsx`
  - `scripts/test.mjs`, `src/test/setup.ts`
  - `playwright.config.ts`
  - `.gitignore` (root)
- **Dependencies (current stable, all free and open source):**
  - runtime: `react`, `react-dom`, `motion`, `@fontsource-variable/besley`, `@fontsource-variable/hanken-grotesk`;
  - dev: `typescript`, `vite`, `@vitejs/plugin-react`, `tailwindcss`, `@tailwindcss/vite`, `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/jest-dom`, `@playwright/test`, `@axe-core/playwright`, `eslint`, `typescript-eslint`, `eslint-plugin-react-hooks`, `eslint-plugin-jsx-a11y`, and optionally `@capsizecss/metrics` for the font fallback numbers.
- **Done when:**
  - everything is inside `app/`, and the repo root has no `package.json`, lockfile or `node_modules/`;
  - `tsconfig` has `strict`, `noUncheckedIndexedAccess` and `resolveJsonModule`, the `@design/*` path, and `include: ["src", "../design-system/assets/*.json"]` (§2.1);
  - `vite.config.ts` has the `@design` alias and `server.fs.allow` set to the workspace root plus `design-system/assets` only (§2.1);
  - in `app/`, `npm run dev` serves the page, and `npm run build` and `npm run lint` succeed;
  - `npm test` runs one passing smoke test through `scripts/test.mjs`, the drive-letter fix from learnings #vitest #windows;
  - the root `.gitignore` gains exactly `dist-ssr/` and `app/src/assets/hero/` (the other patterns are already there and match at any depth; §10);
  - the `.gitattributes` LF pins (already at `app/src/styles/…`) are unchanged.

### 2. Prerender and the `.js` flag

- **Owner:** frontend-dev
- **Files:** `src/entry-server.tsx`, `src/main.tsx`, `scripts/prerender.mjs`, `index.html`, `package.json` (scripts), `src/csp.test.ts`, `vercel.json` (the CSP line only, with the hash)
- **Done when:**
  - `npm run build` leaves `dist/index.html` with the rendered app inside `#root`, and `prerender.mjs` exits 1 if `<!--app-html-->` is still there;
  - `vite preview` with JS disabled shows the App's text;
  - with JS on, the console has no hydration warning;
  - `index.html` has the one inline `js` flag script, and `csp.test.ts` passes: it fails if the script changes without its SHA-256 in `vercel.json` (§10).

### 3. Tokens and fonts wiring

- **Owner:** frontend-dev
- **Files:** `src/styles/main.css`, `src/styles/fonts.css`, `src/styles/tokens.test.ts`, `package.json` (`prebuild`: `node ../design-system/scripts/build-tokens.mjs --check`)
- **Done when:**
  - a `@design/…` import (for example `hero-layout.json`) works in `npm run dev` with no 403, and also in `npm run build`;
  - `tokens.test.ts` reads its files with `new URL(…, import.meta.url)`;
  - `tokens.css` is imported unlayered; the defaults are cleared; every token is mapped in `@theme inline`, and the fonts carry their fallback stack in the mapping (§4.1);
  - `tokens.test.ts` passes, and fails when a mapping line is removed;
  - a build in which `bg-red-500` is used emits no rule for it;
  - the built CSS contains `font-family: var(--font-display), "Besley Fallback", Georgia, serif` (or the equivalent);
  - two latin `woff2` files are in `dist/assets`, both preloaded by `prerender.mjs`;
  - `prebuild` fails on a hand-edited `tokens.css`.

### 4. Content

- **Owner:** frontend-dev
- **Files:**
  - `src/content/constants.json`, `src/content/types.ts`, `src/content/index.ts`
  - `src/content/skill-icons.ts`, `src/content/project-logos.ts`, `src/content/content.test.ts`
  - `src/assets/projects/*`: raster only, PNG or WebP, about 400px wide, at most 400 x 256 and 30 KB each; `chedx` and `popstop` are converted from their SVG-wrapped PNGs. Crop `infectino.png` to (368, 231)–(916, 977) of its 1280² canvas **before** resizing (architecture §3.1)
- **Done when:**
  - `constants.json` matches `docs/designs/COPY.md` word for word. Spot-check five strings, including the headline, one Experience description and one "Also" row;
  - copy every string exactly as `docs/designs/COPY.md` has it; the spellings and the footer were settled by the user on 2026-12-09;
  - the logo keys follow the table in architecture §3.1: Multimodal Banana Panama Disease Detection System is `infectino`, and Prison Coin is `null`;
  - `a11y` holds "Menu", "Close menu", "Sections" and "About", from COPY.md's labels table;
  - the shape is the `Content` type in §3.1, including `contact.cvLabel`; `content` goes through the `Widen<Content>` check, so `tsc` fails on a missing field, and `validateContent` checks the literals and tuples;
  - `content.test.ts` passes every check in §3.3, including the fixture check that a broken href is caught;
  - the `LAUNCH=1` test fails, listing every placeholder;
  - `skill-icons.ts` reads `design-system/assets/skills/*.svg` with `import.meta.glob("@design/skills/*.svg", { query: "?raw", import: "default", eager: true })` and uses no `dangerouslySetInnerHTML`;
  - `LICENSE-devicon` reaches the build: the Devicon notice is copied to `public/licenses/devicon.txt`;
  - the cropped `infectino` logo fills the 200 x 128 plate the way the other logos do (attach a screenshot).

### 5. Layout shell

- **Owner:** frontend-dev
- **Files:**
  - `src/App.tsx`
  - `src/components/{SkipLink,Nav,Rail,Button,IconButton,OwlMark,ContentLink}.tsx`
  - `src/hooks/{useActiveId.ts,HeroProgress.tsx,SectionProgress.tsx,sectionMath.ts}`
  - `public/favicon.svg`
  - tests: `sectionMath.test.ts`, `useActiveId`, `ContentLink`
- **Status:** **done**, committed as `28abaee`, `29ec005`, `c7ac462` and `0cc1e3d`. Follow-ups are tracked in tasks 6c, 7 and 12.
- **Scope:** the rail's markup, states and current section belong here, because they are navigation state. **The fills belong in task 9d,** because they are scroll-linked motion, and Hello's fill needs the hero's `p` from task 8. Until 9d, every rod renders at `scaleY(0)`, which is exactly the no-JS look.
- **Done when:**
  - the landmarks, the six section stubs with ids and `scroll-margin-top`, and the skip link to `#main` are in place (§1, §6);
  - the nav has the home link labelled from `content.owner.homeLabel`, and the CV link goes through `ContentLink`, so the placeholder shows as text;
  - the nav bar is fixed and 72px tall at every width; it is transparent in the hero, then gets the paper fill, the bottom `rule`, day tone, and its content centred in the bar (from y 28 at 1024 and up) when `navSolid`: the hero text's top would pass under the bar (`isTextUnderNav`, §5.4). **Changed 2026-12-10 (`3b3e66c`):** it used to wait for `heroGone`, which let the headline show through the transparent bar;
  - `scroll-margin-top: 72px` is set on every section;
  - the rail shows at 1024 and up, with six items and its centre at `top: 42.4svh; translate: 0 -50%`:
    - each item is a native `<a href="#…">` with its label and an `aria-hidden` pill: a 10 x 32 track with a 1.5px border, holding a 4 x 26 rod at 3px, `origin-top`;
    - it is labelled in the hero, compact past the hero and always without JS (44 x 44 items, pills 38px clear of the content at 1440), and expanded on `:hover` and `:focus-within` (the §5.4 state table);
    - compact labels are `opacity: 0` but still in the accessibility tree;
    - its `<nav>` is labelled "Sections";
  - `SectionProgress` is in place (§5.4):
    - one shared `useScroll()`;
    - `measure()` runs on mount, from a `ResizeObserver` on `<main>`, on `resize`, after `document.fonts.ready` and on `load`, and nowhere else;
    - the current section is in React state that changes only when the id changes; it starts `undefined`, so the prerendered HTML has no `aria-current`, and `measure()` sets it on mount;
    - it sets `aria-current="location"` and the current label style on the rail, and the menu reads it later;
  - `sectionMath.test.ts` covers §9's cases, including **the clamp to `max`, so that at the bottom of a fixture page whose last sections can't reach the trigger line, every section's progress is 1**, and the `a = b` case;
  - the layout of the compact and expanded rail matches `rail-desktop-1440-over-content.png` and `rail-desktop-1440-over-content-expanded.png` (the fills are checked in 9d), and the nav matches `nav-desktop-1440-scrolled.png`;
  - the menu button is visible below 1024, labelled "Menu"; it is a stub that opens nothing yet;
  - the tone, bar and rail-fold states are wired to `HeroProgress`, with `heroGone` from an IntersectionObserver on the hero track through `isHeroGone()`, and `navSolid` from a second one through `isTextUnderNav()` (§5.4); the rail is compact by default and labelled only in the hero where its labels clear the moon; the rail's night tone applies only under `html.js`, and focus rings take `--focus-ring` from `data-tone`; the fold transitions are instant under reduced motion;
  - the unit tests pass.

### 6a. About and Skills

- **Owner:** frontend-dev
- **Files:** `src/sections/About.tsx`, `src/sections/Skills.tsx`, `src/components/SkillIcon.tsx`
- **Done when:**
  - the static layout matches `home-desktop-1440.png` and `home-mobile-390.png` side by side; attach screenshots at 390 and 1440;
  - About has its visually hidden `h2`, and the statement is a `<p>`;
  - the Skills columns are `<ul>`, and "Also" is a `<dl>`;
  - the icons are monochrome `currentColor`, `aria-hidden`;
  - there is no horizontal overflow at 390, 768, 1024 or 1440.

### 6b. Experience

- **Owner:** frontend-dev
- **Files:** `src/sections/Experience.tsx`, `src/components/Tag.tsx`
- **Done when:**
  - desktop has the sticky index pane (`top: 120px`), `aria-hidden`, with its tick at the active entry (no travel yet); mobile has the sticky heads at `top: 72px` with four `aria-hidden` ticks;
  - company names are `h3`, and the dates show `[Dates to confirm]` from the content;
  - the screenshots match the PNGs at 390 and 1440.

### 6c. Projects, Contact and footer

- **Owner:** frontend-dev
- **Files:** `src/sections/Projects.tsx`, `src/sections/Contact.tsx`, `src/sections/Footer.tsx`, `src/styles/main.css` (the `--focus-ring` default)
- **Done when:**
  - **shell follow-up from task 5:** `main.css` sets `:root { --focus-ring: var(--color-focus); }`, so a Button outside any `data-tone` element (Contact's "Download CV") gets the `focus` ring, not a `currentcolor` fallback; a keyboard screenshot of it focused is attached;
  - project rows are not links and not focusable, with names as `h3` and the stack as one comma-joined line (there is no plate yet);
  - Contact lists four profiles and "Download CV" through `ContentLink`, so placeholders render as text, with rows at least 61px tall on mobile;
  - the footer has the copyright from the content and "Back to the night sky" as a working anchor or button to the top (there is no smooth scroll yet);
  - the screenshots match the PNGs.

### 7. Hero, static

- **Owner:** frontend-dev
- **Files:** `scripts/build-hero-masks.mjs`, `package.json` (`predev`, `prebuild`), `src/sections/hero/{Hero,Scene,SceneLayer,HeroText}.tsx`, `src/sections/hero/layers.ts`, `src/sections/hero/tracks.ts` (the p 0 values only, for now), `src/styles/main.css` (the grain, the reduced-motion and no-JS rules, and the tone-aware placeholder colour), `src/components/ContentLink.tsx`
- **Don't deploy `main` before this task lands.** Until then the hero is a paper stub, and without JS the nav sits in night tone over it.
- **Done when:**
  - **the CV placeholder is legible at night:** the placeholder span in `ContentLink.tsx` is always `text-muted`, about 2.8:1 on the night nav. It takes a tone-aware colour instead (`night-ink-2` under `[data-tone="night"]`, `muted` otherwise) and passes AA over the hero at p 0, with and without JS;
  - the masks are generated from `design-system/assets/hero-scene.json` into `app/src/assets/hero/`; after `npm run build`, `git status` shows none of them (the root `.gitignore` entry works);
  - the layers come from `layers.ts`, which imports `design-system/assets/hero-layout.json` (32 layers per breakpoint) and joins it by name; there is no per-layer JSX (§5.2, §5.3);
  - the `"group": "near"` layers share one parallax wrapper;
  - the scene box rules hold (§5.1);
  - screenshots at 1440 x 900 and 390 x 844 match `hero-desktop-1440-scroll-000-night.png` and `hero-mobile-390-night.png` by eye. Send them, with 768 x 1024, 1024 x 768 and 1440 x 760, to ui-designer, who accepts the tablet and short-laptop crops or asks for changes;
  - the `h1` is the night copy, and the day copy is `aria-hidden`;
  - with JS off, the hero is 100svh, the night still;
  - the mask SVGs are at most 60 KB gzip per breakpoint.

### 8. Hero scrub

- **Owner:** frontend-dev
- **Files:** `src/sections/hero/tracks.ts`, `tracks.test.ts`, `useTrack.ts`, `SceneLayer.tsx`, `Scene.tsx`, `HeroText.tsx`, `src/hooks/HeroProgress.tsx`, `src/styles/main.css` (`will-change`)
- **Status:** committed as `bbfe7ad` (the tracks) and `08a7f62` (the scrub). As built: `fogNight`, `fogDawn` and `nearGroupY` are module-level tracks; `useTrack` uses a function transformer over `valueAt`; `will-change` is on `[data-blur]` and `[data-move]` only, released by `data-gone`; the fog copies are not promoted (§5.3). Optional follow-up: the range form on the scroll timeline (architecture §13).
- **Done when:**
  - every row of the Motion layer table, desktop and mobile, is in `tracks.ts`, including the extra stops (§5.3);
  - `mobileTracks` has the three overrides: the moon (+100 at 0.35, +440 by 0.6), `Paper Fade`, and `Low Mist`, which starts at op 0.3 (not 0.4);
  - `tracks.test.ts` pins the values at 0, 0.35, 0.7 and 1 and at the extra stops, and checks that the layer names match `hero-layout.json` both ways;
  - screenshots at p 0.35, 0.7 and 1 match the keyframe PNGs at 390 and 1440 by eye;
  - the tone switches at p 0.5, and the text crossfades over 0.48 to 0.52;
  - under reduced motion, nothing moves (a constant progress value);
  - a DevTools Performance trace of one full scrub at 1440 shows only composite work, with no layout or paint per frame; attach the screenshot of the summary.

### 9a. Reveals and the entrance

- **Owner:** frontend-dev
- **Files:** `src/hooks/useReveal.ts`, `src/styles/main.css`, `About.tsx`, `Skills.tsx`, `Experience.tsx`, `HeroText.tsx`
- **Status:** committed as `797a390`. **Accepted deviation:** the About statement reveals as one unit, not line by line (architecture §5.5).
- **Done when:**
  - the hero entrance is a CSS animation under `html.js`, with fill mode `backwards`, so no transform or stacking context is left after it;
  - each reveal unit is its own trigger, with a static `--i`, `--g`, `--r` or `--rm` in the markup; on desktop, Skills shares one `data-reveal-wide` trigger; transitions sit only on `[data-revealed]`; every hide is under `screen and (prefers-reduced-motion: no-preference)`, so print shows everything (§5.5);
  - the About lines and path line, the Skills rows (desktop column stagger, mobile group order) and the Experience entry fades and tick travel follow the scroll score (§5.5);
  - nothing is hidden with JS off or before hydration;
  - under reduced motion, everything shows whole and the tick jumps.

### 9b. Projects logo plate

- **Owner:** frontend-dev
- **Files:** `src/sections/LogoPlate.tsx`, `src/sections/plate.ts`, `plate.test.ts`, `src/hooks/useFinePointer.ts`
- **Done when:**
  - the plate shows only with a fine pointer; it fades and scales in, follows with a lerp of 0.15 along the whole row, clamped to the row's padded box, and floats over the row's text (user decision, 2026-12-10: every project with a logo shows it);
  - the name nudges 8px, and the fill turns `paper-2`;
  - `plate.test.ts` covers the clamp at both edges and the box-narrower-than-the-plate case;
  - under reduced motion, the plate is fixed with no follow, scale or nudge;
  - at 390 or on touch, no logo request appears in the Network panel.

### 9c. Footer owl and back to top

- **Owner:** frontend-dev
- **Files:** `src/sections/Footer.tsx`, `Contact.tsx`
- **Done when:**
  - the owl drops 40px with opacity over the last 30svh;
  - it is perched with JS off and under reduced motion;
  - "Back to the night sky" scrolls smoothly, or jumps under reduced motion, and the hero plays back to night.

### 9d. Rail fills (the scroll-progress bar)

- **Owner:** frontend-dev
- **Files:** `src/components/Rail.tsx` (the fill binding), `src/hooks/SectionProgress.tsx`, `src/styles/main.css` (smooth scrolling under `no-preference` only, and the pill's `forced-color-adjust`)
- **Done when:**
  - each rod's `scaleY` is `useTransform([scrollY, aMV, bMV], ([y, a, b]) => progressAt(y, a, b))`, linear, with no spring and no CSS transition on the rod (§5.4);
  - Hello's rod is the hero's `p`; under reduced motion it uses its measured range instead;
  - **no React render per scroll frame:** a React Profiler recording of a full-page scroll shows renders only when the current section changes (at most six);
  - **no layout read per scroll frame:** a DevTools Performance trace of a full-page scroll at 1440 shows no forced reflow from app code; attach the screenshot of the summary;
  - screenshots at 1440 match the drawn fill states:
    - the hero at 0%, 35%, 70% and 100%: Hello at 0, about 0.35, about 0.7, and 1 with About empty;
    - `rail-desktop-1440-over-content*.png` at 40% through Projects: Hello to Experience full, Projects at about 0.4, Contact empty;
  - at the very bottom of the page every pill is full, with Contact current;
  - under reduced motion the fills still follow the scroll and a click jumps instantly; with JS off every pill is empty and every link still jumps;
  - the fills don't overflow their tracks under forced colours (Windows High Contrast, or Chromium's emulation).

### 10. Menu sheet

- **Owner:** frontend-dev
- **Files:** `src/components/MenuSheet.tsx`, `Nav.tsx`, `src/styles/main.css`
- **Done when:**
  - the native `<dialog>` with `showModal()` has every behaviour in §6 "Menu sheet": the labels from `content.a11y` (the dialog "Menu", the close button "Close menu"), focus on the first link when it opens (set after `showModal()`, since `autoFocus` runs while the dialog is closed), Esc, focus returned to the menu button on Esc or the close button but following the anchor on a link close, the scroll lock, a link that closes the menu and then scrolls, and `aria-current="location"` on the current link, from `SectionProgress`;
  - the CSS fade (160ms) and link rise (8px, 40ms stagger) are instant under reduced motion;
  - with JS off, the menu button is hidden.

### 11. Accessibility, SEO and headers

- **Owner:** frontend-dev
- **Files:**
  - `scripts/prerender.mjs` (the head tags, JSON-LD, and the sitemap only when `VERCEL_PROJECT_PRODUCTION_URL` is set)
  - `public/robots.txt`, `public/og.png`, `vercel.json`
  - `src/content/constants.json` (`meta`)
- **Done when:**
  - `<title>` and the description come from `content.meta`, and the description is the hero lede word for word (§8);
  - a build with the variable set emits `canonical`, `og:url`, `og:image` and `sitemap.xml`; a build without it emits none of them;
  - `og.png` is a Playwright screenshot of the built hero, 1200 x 630, under 150 KB (re-shoot it in Phase 5 once the CV link is real);
  - the initial JS is within the 140 KB gzip budget (user decision, 2026-12-10), checked by the build;
  - `vercel.json` matches §10 exactly;
  - the `impeccable` `audit` and the `frontend-a11y` skill find no unresolved serious issue;
  - Hallmark's `sloplint.mjs` has been run on the built page (with Playwright's Chromium, per learnings), and its findings are listed in the hand-off.

### 12. Tests and verification

- **Owner:** qa-tester
- **Files:** `e2e/{page,hero,rail,menu,a11y,reduced,no-js}.spec.ts`, `playwright.config.ts` (projects), `docs/testing.md`
- **Done when:**
  - the e2e matrix in §9 passes: `default` at 390x844, 768x1024, 1024x768 and 1440x900, and `reduced` and `no-js` at 390 and 1440;
  - `rail.spec.ts`, and the rail rows in `reduced.spec.ts` and `no-js.spec.ts`, cover:
    - a click lands its section's top on the 72px line (± 1px);
    - the pills are full through the sections before the clicked one, and the clicked one is empty and `aria-current="location"`;
    - every pill is full at the page bottom;
    - under reduced motion a click jumps instantly (`scroll-behavior: auto`, final `scrollY` on the next frame) and the fills still follow;
    - with JS off, the links work and every pill is empty;
  - `no-js.spec.ts` also checks that the nav text (brand, CV link and its placeholder) meets AA contrast over the hero at 390 and 1440;
  - the hero screenshots at p 0, 0.35, 0.5, 0.7 and 1 are saved and compared with the PNGs, and differences are listed;
  - `docs/testing.md` has the manual checklist, and it has been run once: Lighthouse mobile and desktop against the §7 budgets, with the numbers recorded; hero text contrast at the four keyframes; keyboard-only use; 1440 x 760;
  - failures are filed back to frontend-dev as new tasks, not fixed by QA.

### 13. Vercel preview

- **Owner:** the lead, with the user; then qa-tester
- **Files:** none in the repo, beyond any `vercel.json` fix that comes out of it
- **Done when:**
  - the user has connected the Git repo to a Vercel Hobby project (open question 4). This is the user's account action, so no agent signs up or logs in;
  - the project's **Root Directory is `app`**, and **"Include files outside the root directory in the Build Step" is enabled**. Both are checked in the project settings; the second is an assumption until then (architecture §2.1);
  - a preview deploy builds green, and its build log shows the `build-tokens.mjs --check` step passing, which proves `../design-system` was reachable;
  - qa-tester confirms with `curl -I` that the CSP, `nosniff`, `Referrer-Policy`, `Permissions-Policy` and `X-Frame-Options` headers are present and that `/assets/*` is immutable;
  - the console has no CSP violations at 390 and 1440;
  - an unknown path returns 404;
  - Lighthouse on the preview URL meets §7.

### 14. README

- **Owner:** docs-writer
- **Files:** `README.md` (root)
- **Done when:**
  - the README says first to `cd app` (or use `npm --prefix app`), and never to run npm at the root;
  - a newcomer can find the install, dev, test, e2e, lint, build and deploy steps, including Vercel's Root Directory `app`;
  - it says where content lives (`app/src/content/constants.json`);
  - it says how tokens are regenerated (`node design-system/scripts/build-tokens.mjs` from the root);
  - it explains the placeholder launch gate (`LAUNCH=1 npm test` in `app/`).

## Out of Phase 4

- Real-device checks, swapping the placeholders for real content, and the production domain belong to **Phase 5 (Launch)**.
- A dark theme, project pages and screenshots are **not in the MVP** (user decisions, 2026-12-09).

## Open questions for the user

1. **Contact:** which channels should the site keep, and what are their URLs? A WhatsApp link publishes a phone number, so only include it if you're happy with that.
2. **CV:** please send the PDF you want published. Before it ships, its file metadata (author, address and so on) should be checked and stripped.
3. **Experience dates:** what dates should each of the four entries show?
4. **Hosting:** should the redesign replace the current Vercel project (`plsss-no.vercel.app`, keeping its URL), or go to a new project? Is there a custom domain?
5. ~~**Spellings and the footer name**~~: settled on 2026-12-09. Tool names use official spellings, the project is `CHEDx Website`, and the footer reads `© 2026 ir1ya`.
