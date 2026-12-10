# Architecture

> Owned by **architect**. Last updated 2026-12-10 (brought in line with the committed hero scrub, reveals and nav in `bbfe7ad`, `08a7f62`, `797a390` and `3b3e66c`, and with the hero crop rules and the compact rail already in the code). First written 2026-12-09 for Phase 4, then updated for ui-designer's P2 to P4 outputs and for the move of the frontend into `app/`.
> Binding rules are in `.claude/CLAUDE.md`. The design spec (sections, components, motion tables) is `design-system/claude.md`. This file says how the site is built from them. When the two disagree on how something looks or moves, `design-system/claude.md` wins; when they disagree on how it is built, this file wins. Tell architect either way.

## 1. What the site is

- **One static page**, prerendered to HTML at build time and hydrated by React. No server, no database, no CMS, no client router, no third-party scripts.
- **Light theme only** for the MVP. Every colour is a CSS variable, so a dark theme can be added later by overriding variables.
- **Sections, top to bottom:** Hello (hero), About, Skills, Experience, Projects, Contact, then the footer.
- **No project pages.** Project rows are static content: not links, not focusable.
- **Navigation** (ui-designer's P4 build calls, 2026-12-09, in `design-system/claude.md`):
  - **The nav bar:** fixed and 72px tall at every width, with the home link (owl and wordmark) and a "CV" link. It is transparent over the hero; once the hero text would pass under it, it takes `paper` and a bottom `rule` hairline (§5.4).
  - **The section rail:** on the right at 1024px and wider, with six items like the menu. It is **a clickable scroll-progress bar** (user decision, 2026-12-09): each item is a label and a pill that fills with ink as you read that section. Its centre sits at `top: 42.4svh; translate: 0 -50%`. **It is compact by default:** its pills sit in the gutter and its labels appear on hover or focus, on an invisible panel: no border, outline, radius or shadow, and a fill equal to the background of the section under the rail's centre, so it hides the text under the labels without showing (user decision, 2026-12-10); a compact rail anywhere over the hero (night or dawn) opens as a visible paper panel instead. Over the hero it shows its labels only where they clear the moon (§5.4).
  - **The menu:** a menu button below 1024px opens a full-height menu sheet (a modal dialog).

### Section ids and anchors

| Section | `id` | Heading | Rail (desktop) | Menu (mobile) |
| --- | --- | --- | --- | --- |
| Hello | `hello` | `h1`: the hero headline | yes | yes |
| About | `about` | `h2` "About", visually hidden (the design draws no heading) | yes | yes |
| Skills | `skills` | `h2` "What I build with" | yes | yes |
| Experience | `experience` | `h2` "Experience" | yes | yes |
| Projects | `projects` | `h2` "Projects" | yes | yes |
| Contact | `contact` | `h2` "Get in touch" | yes (joined in P4) | yes |

- Every section has `scroll-margin-top: 72px` at every width, because the bar is 72px tall everywhere, so anchors land below the fixed nav.
- The hero actions are plain anchors: "See projects" goes to `#projects`, "Get in touch" goes to `#contact`.

## 2. Folder layout

**The whole frontend lives in `app/`** (user decision, 2026-12-09). `design-system/`, `docs/` and `.claude/` stay at the repo root. There is no root `package.json` (§2.1).

**Path convention in this document:** a path that starts with `app/`, `design-system/`, `docs/` or `.claude/` is from the repo root. Commands and `package.json` scripts run with `app/` as the working directory, so their paths (`scripts/…`, `src/…`, `dist/`) are relative to `app/`.

```
portfolio-new/                  ← repo root: no package.json, no node_modules
├── .gitignore                  ← the only .gitignore (§10)
├── .gitattributes              ← LF pins for app/src/styles/tokens.css and motion.ts
├── design-system/              ← ui-designer; the app reads design-system/assets/ and runs scripts/build-tokens.mjs --check
├── docs/
└── app/                        ← Vite root, npm root, Vercel Root Directory
    ├── package.json, package-lock.json
    ├── index.html              ← shell: <!--app-head-->, <!--app-html-->, the inline .js flag script
    ├── vercel.json             ← build settings and security headers (Vercel reads it from the Root Directory)
    ├── vite.config.ts          ← React plugin, @tailwindcss/vite, build.manifest, the @design alias, server.fs.allow (§2.1)
    ├── tsconfig.json (+ tsconfig.app.json, tsconfig.node.json if Vite's template splits them)
    ├── eslint.config.js        ← flat config: typescript-eslint, react-hooks, jsx-a11y
    ├── playwright.config.ts    ← e2e matrix (section 9)
    ├── node_modules/
    ├── dist/                   ← build output (gitignored by the root dist/ pattern)
    ├── scripts/
    │   ├── test.mjs            ← Vitest wrapper that fixes the c:/C: drive-letter case (learnings: #vitest #windows)
    │   ├── build-hero-masks.mjs ← design-system/assets/hero-scene.json → app/src/assets/hero/*.svg (generated, gitignored)
    │   └── prerender.mjs       ← renders the app to HTML and fills app/dist/index.html
    ├── public/
    │   ├── favicon.svg         ← the owl mark, ink fill
    │   ├── robots.txt
    │   ├── licenses/devicon.txt ← Devicon MIT notice (required with the VS Code, Azure, .NET Core and MySQL marks)
    │   └── cv.pdf              ← later: the user's CV, once supplied and approved
    ├── e2e/                    ← Playwright specs (section 9)
    └── src/                    ← the next tree
```

```
app/src/
    ├── main.tsx                ← client entry: hydrateRoot (createRoot in dev when #root is empty)
    ├── entry-server.tsx        ← render(): renderToString(<App />), used only by prerender.mjs
    ├── App.tsx                 ← landmarks and section order, nothing else
    ├── content/
    │   ├── constants.json      ← ALL page copy, links and placeholders (section 3)
    │   ├── types.ts            ← the Content type
    │   ├── index.ts            ← typed export, isPlaceholder(), hrefOrNull()
    │   ├── skill-icons.ts      ← logo key → { viewBox, paths[] }, read from design-system/assets/skills/*.svg
    │   ├── project-logos.ts    ← logo key → image URL
    │   └── content.test.ts     ← validation (section 3.3)
    ├── styles/
    │   ├── tokens.css          ← GENERATED by design-system/scripts/build-tokens.mjs. Never edit.
    │   ├── motion.ts           ← GENERATED by the same script. Never edit.
    │   ├── fonts.css           ← @font-face for Besley and Hanken Grotesk, plus metric-matched fallbacks
    │   ├── main.css            ← @import "tailwindcss", tokens.css (unlayered), fonts.css; @theme inline mapping; base styles; static-state rules (section 5.6)
    │   └── tokens.test.ts      ← every token in tokens.css has a mapping in main.css
    ├── components/             ← shared, presentational
    │   ├── SkipLink.tsx
    │   ├── Nav.tsx             ← home link, CV link, menu button (mobile)
    │   ├── Rail.tsx            ← desktop section rail: six RailItems (label, pill, fill)
    │   ├── MenuSheet.tsx       ← native <dialog> (section 6)
    │   ├── Button.tsx          ← kinds primary | link
    │   ├── IconButton.tsx
    │   ├── Tag.tsx
    │   ├── OwlMark.tsx         ← inline SVG, fill from a prop (currentColor by default)
    │   ├── SkillIcon.tsx       ← inline SVG, fill="currentColor", aria-hidden
    │   └── ContentLink.tsx     ← renders a real <a> or, for a placeholder, plain text (section 3.2)
    ├── hooks/
    │   ├── SectionProgress.tsx ← context: section metrics as MotionValues, the shared scrollY, the current section (rail, menu)
    │   ├── sectionMath.ts      ← pure maths: NAV_HEIGHT, sectionRange(), progressAt(), currentSectionAt(), isHeroGone() (unit-tested)
    │   ├── useActiveId.ts      ← one IntersectionObserver: the active Experience entry only
    │   ├── useReveal.ts        ← adds data-revealed once an element is 30% visible
    │   ├── useFinePointer.ts   ← matchMedia("(hover: hover) and (pointer: fine)")
    │   └── HeroProgress.tsx    ← context: the hero's scroll progress p, plus heroGone (an IntersectionObserver on the hero track)
    ├── sections/
    │   ├── hero/
    │   │   ├── Hero.tsx        ← the 260svh track, sticky scene, text block
    │   │   ├── Scene.tsx       ← renders a layer list for one breakpoint
    │   │   ├── SceneLayer.tsx  ← one layer: box, paint, blur, and its motion tracks
    │   │   ├── layers.ts       ← merges design geometry with tracks into LayerSpec[] per breakpoint
    │   │   ├── tracks.ts       ← the Motion layer table as data
    │   │   ├── tracks.test.ts
    │   │   └── HeroText.tsx    ← h1, lede, actions; night copy plus aria-hidden day copy
    │   ├── About.tsx
    │   ├── Skills.tsx
    │   ├── Experience.tsx
    │   ├── Projects.tsx        ← plus LogoPlate.tsx and plate.ts (the clamp maths, unit-tested)
    │   └── Contact.tsx         ← plus Footer.tsx
    └── assets/
        ├── hero/               ← GENERATED mask SVGs (gitignored)
        └── projects/           ← project plate images, raster (PNG or WebP, about 400px wide), made from design-system/assets/
```

- **Design assets are imported from `design-system/assets/`, not copied:** `hero-layout.json`, the skill SVGs and `owl-mark.svg`. This means no drift. `hero-scene.json` is read only by `app/scripts/build-hero-masks.mjs` (Node), never by the bundle.
- **Project plate images are raster files** in `app/src/assets/projects/`: PNG or WebP, about 400px wide (2x the 200 x 128 plate). They are made once, in the content task.
  - They are raster even where the source is an SVG, because `chedx.svg` and `popstop.svg` turned out to be heavy PNGs wrapped in SVG; both are being converted.
  - They are lazy-loaded and never preloaded (§7).

### 2.1 Living in `app/`: what reaches outside it

The app's root is `app/`, but it reads `design-system/` one level up. Each place that crosses the boundary is set once:

| Where | Setting | Why |
| --- | --- | --- |
| Imports in `app/src` | a Vite alias, `@design` → `<repo>/design-system/assets` (`resolve.alias`, built with `fileURLToPath(new URL("../design-system/assets", import.meta.url))`), plus the matching tsconfig `paths`: `"@design/*": ["../design-system/assets/*"]` | no `../../../` chains that break when a file moves; Vite also accepts the alias in `import.meta.glob("@design/skills/*.svg", { query: "?raw", import: "default", eager: true })` |
| The dev server | `server.fs.allow: [searchForWorkspaceRoot(process.cwd()), <repo>/design-system/assets]` | Vite refuses to serve files outside its root unless they are allowed. Setting `allow` turns off the automatic root, so it is added back with `searchForWorkspaceRoot`. **Only `design-system/assets` is allowed, not the whole repo,** so a dev server started with `--host` can't serve `.claude/`, `docs/` or the `.pen` file. Vite's default `fs.deny` (`.env`, certificates) still applies |
| TypeScript | `include`: `["src", "../design-system/assets/*.json"]` in the app tsconfig, with `resolveJsonModule` | `tsc -b` with project references can reject an imported file that no `include` lists (TS6307); listing the JSON keeps `hero-layout.json` typed and in the program |
| ESLint | `eslint.config.js` ignores `dist/`, and lints `src/`, `scripts/` and `e2e/` only | it should never lint `design-system/` |
| The token check | `prebuild` runs **`node ../design-system/scripts/build-tokens.mjs --check`** from `app/` | the script resolves every path from its own file location (`import.meta.url`), not from the working directory, so it gives the same result from `app/` or the root. One command keeps `npm run build` self-contained |
| The hero masks | `app/scripts/build-hero-masks.mjs` reads `new URL("../../design-system/assets/hero-scene.json", import.meta.url)` and writes `app/src/assets/hero/` | it is resolved from the script's file location, as above, so it doesn't depend on the working directory |
| Tests that read files | `csp.test.ts` and `tokens.test.ts` open `index.html`, `vercel.json`, `tokens.css` and `main.css` with `new URL(…, import.meta.url)` | not dependent on the working directory; the Vitest wrapper changes it anyway |
| Vitest | configured in `vite.config.ts` (`test.include: ["src/**/*.test.{ts,tsx}"]`); root `app/` | it never picks up `design-system/scripts/build-tokens.test.mjs`, which runs with `node --test` from the root |
| Playwright | `playwright.config.ts` in `app/`: `testDir: "e2e"`, `webServer.command: "npm run preview"`, `webServer.cwd` left at the config's directory | the paths resolve from the config file |
| Vercel | Root Directory **`app`**; `vercel.json` in `app/`; output `dist` (that is, `app/dist`); **"Include files outside the root directory in the Build Step" enabled** | the build reads `../design-system`. That setting is on by default for new projects; **it is an assumption to verify in plan task 13**. If it is off, the build fails loudly on the first import of `@design/…` |

- **Commands run from `app/`:** `cd app` and then `npm ci`, `npm run dev`, `npm test`, `npm run e2e` and `npm run build`. From the root, use `npm --prefix app run build`.
- **No root `package.json`:** nothing at the root needs npm. `build-tokens.mjs` is plain Node with no dependencies. Its tests run with `node --test design-system/scripts/build-tokens.test.mjs` from the root, and the hero-scene generator is also plain Node.
- **The catch:** `npm install <pkg>` run at the root by mistake creates a stray root `package.json`, lockfile and `node_modules/`. The README (plan task 14) says `cd app` first, and code-reviewer rejects a root `package.json`.

## 3. Content model

### 3.1 Where it lives and how it is typed

- `app/src/content/constants.json` holds every word and link on the page (user decision, 2026-12-09). No component hard-codes copy, URLs or dates.
- `app/src/content/types.ts` declares `Content`. `app/src/content/index.ts` imports the JSON and checks it in two layers:

  ```ts
  import raw from "./constants.json";
  // JSON imports widen literal unions to string and tuples to arrays, so `const c: Content = raw` can't compile.
  // Widen<Content> turns every literal union into string and every tuple into an array, and keeps the object shape,
  // so tsc still fails on a missing or misspelt field, or a wrong type.
  const checked: Widen<Content> = raw;
  export const content = checked as Content;   // the narrowing is justified only by validateContent() below
  ```

  - **Compile time (`tsc`):** shape only. That means missing or misspelt fields, and a string where an array belongs.
  - **Run time (`validateContent`, run by `content.test.ts`):** everything the widening lets through. That means the literal values (`SkillLogoKey`, `ProjectLogoKey`, `SectionId`, `meta.lang`), the tuple lengths (`about.path` has exactly 2 entries), and the hrefs (section 3.3). A typo in a logo key compiles but fails the test.
- **Build `constants.json` from `docs/designs/COPY.md`.** ui-designer wrote it on 2026-12-09 (P2): every text node in `design-system.pen`, copied character for character. Don't transcribe from the PNG exports. Copy it exactly as written there, including the typographic apostrophe in "I’m" and the headline line break.
- **Copy is final as COPY.md has it.** The user settled the spellings on 2026-12-09 (official tool names, `CHEDx Website`, `© 2026 ir1ya`), and COPY.md already uses them. The build copies the text exactly.

```ts
// app/src/content/types.ts (shape; frontend-dev owns the file)
export type Placeholder = `[${string}]`;   // e.g. "[URL to confirm]", "[Dates to confirm]"
export type Href = string;                  // "https://…", "mailto:…", "/cv.pdf", "#section", or a Placeholder

export type SectionId = "hello" | "about" | "skills" | "experience" | "projects" | "contact";
export type SkillLogoKey =
  | "react" | "flutter" | "typescript" | "tailwindcss" | "postgresql" | "graphql" | "nodedotjs"
  | "docker" | "neovim" | "postman" | "git" | "vscode" | "azure" | "dotnetcore" | "mysql";
export type ProjectLogoKey = "chedx" | "prince" | "popstop" | "closeout-connection" | "peelhealth" | "infectino";

export interface LinkItem { label: string; href: Href }

export interface Content {
  meta: { lang: "en"; title: string; description: string };   // section 8
  owner: { name: string; homeLabel: string };                  // "Jerald", "Jerald, home"
  sections: { id: SectionId; label: string }[];                // rail and menu labels, in page order
  cv: LinkItem;                                                // one CV link, used by the nav, the menu and Contact
  hero: {
    headline: string[];                                        // one string per rendered line
    lede: string;
    actions: { primary: LinkItem; secondary: LinkItem };       // href "#projects", "#contact"
  };
  about: { statement: string; path: [string, string] };        // "Web developer", "Software engineer"
  skills: {
    heading: string;
    columns: { title: string; items: { name: string; logo: SkillLogoKey }[] }[];
    also: { title: string; rows: { label: string; names: string[] }[] };
  };
  experience: {
    heading: string;
    entries: { company: string; role: string; dates: string; description: string; tags: string[] }[];
  };
  projects: {
    heading: string;
    items: { name: string; description: string; stack: string[]; logo: ProjectLogoKey | null }[];
  };
  contact: {
    heading: string; note: string;
    profiles: LinkItem[];                                      // GitHub, LinkedIn, Facebook, WhatsApp
    cvLabel: string;                                           // "Download CV" in Contact; the href is cv.href, and the nav and menu use cv.label "CV"
  };
  footer: { copyright: string; backToTop: string };
  a11y: { menu: string; closeMenu: string; sections: string; aboutHeading: string; skipLink: string };  // §6 labels; skipLink "Skip to content"
}
```

- **Stacks and names are arrays.** The comma-separated lines (the project stack, the "Also" names) are joined with `", "` in the component, so the commas are plain text, as the design asks.
- **`meta.title` and `meta.description`** are built only from words already on the page (section 8).
- **Logos** (P4 (d), 2026-12-09):

  | Project | Logo |
  | --- | --- |
  | CHEDx Website | `chedx` |
  | Prison Coin | `null` (none saved) |
  | Multimodal Banana Panama Disease Detection System | `infectino` |
  | Prince Educational Supplies Inventory System | `prince` |
  | Closeout Connection | `closeout-connection` |
  | PopStop E-Commerce Website | `popstop` |
  | PeelHealth | `peelhealth` |

  - **Crop `infectino.png` before resizing it,** to its alpha box (368, 231) to (916, 977) of the 1280 x 1280 canvas. Uncropped, the mark fills only about a third of the plate.
  - `shopify.png` and `ched.svg` aren't used.

### 3.2 Placeholders

- A placeholder is any string that matches `^\[.+\]$`, for example `[URL to confirm]`, `[CV link to confirm]` or `[Dates to confirm]`. The contact note is a sentence that starts with `[Placeholder]`, as drawn.
- **A placeholder href never becomes an `href`.** `ContentLink` renders it as plain text: the label, then the placeholder in `muted`, as the design shows. This means no broken links and no `href="[URL to confirm]"` in the HTML.
- Placeholders ship to the Vercel preview exactly as the design shows them. **Launch gate (Phase 5):** `content.test.ts` has a test, skipped unless `LAUNCH=1`, that fails while any placeholder is left.

### 3.3 Validation test (`content.test.ts`)

These fail on a typo in the JSON:

- every `href` is a placeholder, an absolute `https://` URL, `mailto:`, a path starting with `/`, or `#` plus a known `SectionId`;
- every `SkillLogoKey` used exists in `skill-icons.ts`, and every icon parses to at least one path;
- every `ProjectLogoKey` used exists in `project-logos.ts`;
- the other literals and tuples that `Widen<Content>` lets through: every section `id` is a `SectionId`, `meta.lang` is `"en"`, and `about.path` has exactly 2 entries;
- there are no empty strings and no leading or trailing spaces;
- `sections` lists the six ids in page order, with no duplicates;
- there are exactly 4 experience entries and 7 projects. These counts match the design; update the test when the user changes the content;
- one fixture check: a copy of the content with one deliberately broken href makes the validator return an error, which shows the validator can fail.

The validator is a plain function in `content/index.ts` (`validateContent(c): string[]`), with no schema library. The test calls it.

## 4. Tokens and motion tokens

```
design-system/tokens.json ──build-tokens.mjs──► app/src/styles/tokens.css   (CSS variables on an unlayered :root)
                                          └────► app/src/styles/motion.ts    (typed constants for motion/react)
                                          └────► design-system/scripts/pen-variables.json
```

- `build-tokens.mjs` belongs to ui-designer and was written on 2026-12-09. **Its output contract is specified in `design-system/claude.md` ("CSS variable names" and "Motion tokens in TypeScript"),** and this section follows it. The script is plain Node with no dependencies. It writes LF output, re-checks the AA pairs (33 on 2026-12-09) in `tokens.json` under `contrast-pairs`, and exits 1 on a break. `--check` writes nothing and exits 1 when a committed file is stale.
- Both generated files are committed and pinned `eol=lf` in `.gitattributes` (learnings: #ci #windows).
- `npm run build` (run in `app/`) starts with `node ../design-system/scripts/build-tokens.mjs --check` (`prebuild`, §2.1). A stale `tokens.css` or `motion.ts` fails the build instead of deploying something that differs from `tokens.json`.

### 4.1 `app/src/styles/tokens.css` and the Tailwind mapping

- **`tokens.css`** is unprefixed variables on an unlayered `:root`, in px:
  - `--color-<k>`, `--font-<k>` (family only), `--text-<k>` with `--line-height`, `--font-weight` and `--letter-spacing`;
  - `--space-<k>`, `--radius-<k>`, `--layout-<k>`, `--shadow-<k>`;
  - `--duration-<k>`, `--ease-<k>`, `--distance-<k>`, `--scroll-<k>`.

  The full table is in `design-system/claude.md`.
- **`main.css`** (hand-written by frontend-dev) does three things:
  1. `@import "tailwindcss";`, then `@import "./tokens.css";` **unlayered**. Never import it with `layer(...)` and never paste it inside `@theme`. Tailwind copies the self-referencing mappings into `@layer theme`, and only the unlayered `:root` winning the cascade keeps them from becoming cycles (ui-designer verified this with Tailwind 4.3.5).
  2. Clears Tailwind's default palette and scales in `@theme`: `--color-*: initial; --font-*: initial; --text-*: initial; --radius-*: initial; --shadow-*: initial; --ease-*: initial;`. Off-palette utilities such as `bg-red-500` then don't exist, so a one-off colour fails at authoring time.
  3. Registers every token in `@theme inline`:
     - same-name mappings for colour, text, radius, shadow and ease (`--color-paper: var(--color-paper);`);
     - space under Tailwind's name (`--spacing-md: var(--space-md);`);
     - `--container-page: var(--layout-container);`;
     - **fonts with their fallback stack:** `--font-display: var(--font-display), "Besley Fallback", Georgia, serif;` and `--font-body: var(--font-body), "Hanken Grotesk Fallback", Arial, sans-serif;`. With `inline`, the utility gets this whole value, so `font-display` resolves to `"Besley", "Besley Fallback", Georgia, serif`. The token itself stays family-only, as pen.dev needs.
- **Adding a token** means one new mapping line in `main.css`. `tokens.test.ts` (frontend-dev) reads `tokens.css` and fails when a `--color-*`, `--text-*`, `--space-*`, `--radius-*` or `--shadow-*` variable has no mapping in `main.css`.
- **Tailwind's base `--spacing` stays,** because `0`, `px` and the layout utilities need it. Components use the named spaces (`p-lg`, `gap-xl`); code-reviewer flags numeric spacing such as `p-4`.
- **A dark theme later:** utilities compile to `var(--color-…)`, so a `[data-theme="dark"] { --color-…: … }` block is enough, with no utility rebuild.

### 4.2 `app/src/styles/motion.ts`

- **Contents:** `duration`, `easing`, `distance` and `scroll`, each `as const`, with camelCase keys (`easing.inOut`, `distance.moonSet`, `scroll.heroTrack`).
- **Units:**
  - durations and `scroll.stagger` are numbers in **ms**. motion/react takes seconds, so convert at the call site with one helper, `s(ms) = ms / 1000`, in `app/src/hooks/`;
  - easings are cubic-bezier tuples or `"linear"`;
  - distances are numbers in px;
  - `scroll.heroTrack` is the string `"260svh"`.
- **CSS transitions** use the CSS variables instead (`duration-(--duration-fast)`, `ease-out`, `--scroll-stagger`), so CSS and JS read the same token.
- **The hero layer values** (each layer's opacity and offset at each keyframe) are not tokens. They live in `app/src/sections/hero/tracks.ts` (section 5.3). That file uses `distance.*` wherever the design names a distance token.

### 4.3 Fonts

- Besley and Hanken Grotesk (both OFL) come from the npm packages `@fontsource-variable/besley` and `@fontsource-variable/hanken-grotesk`. These are dependencies, not a CDN: Vite copies the `woff2` files into `app/dist/assets/` with hashed names.
- **Don't import the packages' CSS.** `fonts.css` declares its own `@font-face` with these settings:
  - family names exactly as in the tokens (`"Besley"`, `"Hanken Grotesk"`);
  - the latin `wght` variable file only;
  - `font-display: swap`;
  - `unicode-range` for latin.
- **Metric-matched fallbacks** (`"Besley Fallback"` on local Georgia, `"Hanken Grotesk Fallback"` on local Arial) use `size-adjust`, `ascent-override`, `descent-override` and `line-gap-override`. Compute the values once, for example with `@capsizecss/metrics` as a dev dependency, and write them into `fonts.css`. This keeps the swap from shifting the layout (CLS budget, section 7).
- `prerender.mjs` adds `<link rel="preload" as="font" type="font/woff2" crossorigin>` for both files. It finds their hashed names in `app/dist/.vite/manifest.json`.

## 5. Hero and scroll architecture

### 5.1 Structure

```
<section id="hello" class="hero-track">          height: var(--scroll-hero-track) (260svh); 100svh when reduced or without JS
  <div class="hero-scene" data-gone?>            position: sticky; top: 0; height: 100svh; overflow: clip; container-type: inline-size
    <div class="scene-frame max-lg:hidden">      the desktop scene
      …layers…                                   absolutely placed in scene units (below); Grain is the last layer
    </div>
    <div class="scene-frame lg:hidden">          the mobile scene (plus the tablet floor, below)
      …layers…
    </div>
    <div class="scene-frame">                    HeroText: the real h1 (night copy) plus an aria-hidden day copy
  </div>
</section>                                       the track itself is observed for heroGone and navSolid (§5.4)
```

- **The scene frame gives one coordinate system per breakpoint.** It has the design frame's aspect ratio:
  - 1440 x 900 on desktop, 390 x 844 on mobile (`Hero.tsx` passes `W`, `H`, the moon's top and the text box from `hero-layout.json` to CSS as `--w-d`, `--h-d`, `--moon-y-d`, `--text-*-d` and their `-m` twins);
  - its width is `max(100%, 100svh * W / H)`, so it always covers the viewport, and it is centred (`left: 50%; translate: -50% 0`).
- Every layer is positioned in percent of that frame (`x / W`, `y / H`), so the SVG layers and the gradient `div`s scale together, at any viewport size.
- **The hero text has its own `scene-frame`** over the scenes, so it is placed in the same scene units and moves with its ground.
- **Crop rules** (`.scene-frame` in `main.css`). The frame's height is `--frame-h = max(100svh, 100cqw * H / W)`, and everything above 100svh is overflow that has to be cropped:
  - **Bottom first, but the moon stays below the bar.** The frame is pulled up by `--shift`, which is the whole overflow (bottom-anchored, the CSS form of `xMidYMax slice`) unless that would put the moon's top above the nav bar's bottom plus `space-sm`. The shift stops there, and the rest of the overflow is cropped off the **bottom** of the scene instead. So a wide or short screen keeps the moon in view, and loses ground under the text before it loses sky.
  - **`Paper Fade` stays on the viewport's bottom edge:** it is translated up by the part of the frame cropped off the bottom, so the dawn still meets About on paper.
  - **The text never leaves the page gutter:** its `left` is `max(the design x, the frame's visible left edge + the gutter)`, with `gutter-mobile` below 1024 and `gutter` from 1024. From 1024 its width is `layout-hero-text`.
- **Tablet (768 to 1023) is not drawn.** Below `lg` the site uses the mobile layout. A 390 x 844 frame covering a 768 x 1024 viewport would be about 1660px tall and would crop away the moon and owl. So from 768 to 1023:
  - the mobile frame is **fitted to the height** (`--frame-h: 100svh`, width by aspect, centred);
  - the gradient layers marked `data-bleed` (the sky stops, `Dawn Glow`, the `Mist` bands, `Low Mist`, `Front Fog`, `Paper Fade`, `Grain`) run out to the full viewport width. They are gradients, so they have no edge;
  - the drifting `Mist` bands are widened by `--distance-fog-drift` (half the drift on each side), so no edge strip shows as they move;
  - a **tablet floor** (`tree-near`, from y 480 of 844, fading in over its top third) continues the ground past the frame's sides;
  - the pines, branch and stratus layers fade out at the frame's sides (a 12% side mask), and `Edge Fog L` and `Edge Fog R` are hidden, because with no frame edges they would draw them.

  ui-designer reviews the 768 and 1024 screenshots (plan task 7) and either accepts this or draws a tablet hero frame. This is flagged as a risk (section 11).
- **Both scenes are in the HTML,** and CSS shows one. That is the only way the prerendered HTML is right at every width without a hydration mismatch. A hidden scene's mask images are not fetched, and its motion values cost almost nothing.

### 5.2 How the layers are drawn

| Layer kind | Built as | Source |
| --- | --- | --- |
| Sky stops, dawn glow, moon halo and glow, stratus, mist, edge fog, low mist, front fog, fade to paper | `div` with a `linear-gradient` or `radial-gradient` of token variables, and a static `filter: blur()` at half the pen.dev radius | geometry and stops from `design-system/assets/hero-layout.json` (P3) |
| Pines 1, 2, 3, near (with the edge giants), branch, branch rim, branch dawn copy | `div` with `mask-image: url(<generated SVG>)`, `mask-size: 100% 100%`, and its background set to the token colour (or the dawn copy's gradient); blurred layers get the blur on a wrapper `div`, because a mask clips its own element's filter | paths from `design-system/assets/hero-scene.json` |
| Moon disc | `div`, radial or solid `moon`, blur 0.4px | `hero-layout.json` |
| Owl, owl rim, owl lids | inline SVG: `OwlMark` (evenodd, so the moon shows through the eye rings); the rim is a second `OwlMark` at about 102% with `blur(1.5px)`; the lids are a small stroked SVG | `owl-mark.svg` and `hero-layout.json` |
| Stars | absolutely placed `span`s, 12 desktop and 7 mobile, each with its own size and opacity | `hero-layout.json` |
| Grain | the `Grain` layer: one `div` with a tiled 128 x 128 PNG background (`app/src/assets/hero/grain.png`, generated with the masks), never animated | `build-hero-masks.mjs` renders the pen.dev shader (`design-system/assets/grain.glsl`, strength 0.06); never the export's 2.9MB WebP |

- **Why masks and not inline paths for the pines:** `hero-scene.json` holds roughly 100 to 180 KB of path data for the two breakpoints. Inline SVG in a prerendered, hydrated app ships every path twice: once in the HTML and once in the JS bundle that React needs for hydration. The design intent is kept: the paths come from `hero-scene.json`, are drawn as vectors and are filled from tokens. Masks also keep them out of the JS budget, and the browser fetches only the visible breakpoint's files and caches them.
- `app/scripts/build-hero-masks.mjs` reads `design-system/assets/hero-scene.json`, resolved from its own file location (§2.1), and writes one SVG per path per breakpoint to `app/src/assets/hero/`: `viewBox="0 0 W H"`, `preserveAspectRatio="none"`, black fill, fill rule as noted in the JSON. It runs in `predev` and `prebuild`; its output is gitignored, so it can't drift.
- **`design-system/assets/hero-layout.json`** comes from ui-designer, exported from `design-system.pen` on 2026-12-09 (P3):
  - 32 layers per breakpoint, each with its box (scene units), paint (token names and stop positions) and CSS blur (already halved);
  - the star, moon, owl and lid placements, and the hero text block's box;
  - a `"group": "near"` marker on the near group (`Branch Rim`, `Branch`, `Branch Dawn`, `Owl Rim`, `Owl`, `Owl Lids`, `Pines Near`), which is adjacent in z-order, so one wrapper carries the 48px parallax.

  Layer `name`s match the Motion table's backticked names exactly; frontend-dev never measures a PNG. **Import it; don't copy it.** A rename has to happen in pen.dev, `hero-layout.json` and `tracks.ts` together.

### 5.3 Layer tables as data

`tracks.ts` is the Motion layer table from `design-system/claude.md`, written as data, one entry per named layer, per breakpoint where they differ:

```ts
export type Track = readonly (readonly [p: number, value: number])[];    // e.g. [[0, 0.55], [0.35, 0.95], [0.7, 0.7], [1, 0.85]]
export interface LayerTracks {
  opacity: Track;                       // every layer has one; a one-stop track holds its value
  x?: Track;                            // translateX in px
  y?: Track;                            // translateY in px
}
export function valueAt(track: Track, p: number): number;            // linear between stops, clamped to the first and last
export const fogNight: Track;          // [[0, 1], [0.45, 1], [0.6, 0]]: the fog bands' night copy
export const fogDawn: Track;           // [[0, 0], [0.45, 0], [0.6, 1]]: their dawn copy
export const nearGroupY: Track;        // [[0, 0], [1, distance.parallaxNear]]: the near group's parallax
export const desktopTracks: Record<LayerName, LayerTracks> = { … };
export const mobileTracks: Record<LayerName, LayerTracks> = { … };   // spreads desktop, then overrides (below)
```

- **The fog crossfade and the near parallax are module-level tracks,** not per-layer flags. A fog band is recognised by its paint (`hero-layout.json` gives it `night` and `dawn` paints), so `LayerTracks` needs no `fogCopies` field.
- **There is no `staticOpacity`.** A layer's static value is its p 0 value, which `layers.ts` writes into the SSR `style` (`valueAt(track.opacity, 0)`). The one exception, the desktop `Paper Fade`, is a CSS rule on `data-static="paper-fade"` (§5.6).

- **`mobileTracks` overrides,** from the Motion section's "five differences":
  - `Moon`, `Moon Halo`, `Moon Glow`: Y +100 at 0.35, then +440 (`distance.moonSetMobile`) by 0.6;
  - `Paper Fade`: 0.15 at 0.48, 0.8 at 0.52, 1 from 0.7;
  - `Low Mist`: op **0.3** at p 0 (0.4 on desktop), then 0.75, 0, 0.

  `Edge Fog R`'s position and the lid scale are geometry, so they live in `hero-layout.json`, not in the tracks.
- `layers.ts` joins `hero-layout.json` (geometry and paint) with `tracks.ts` (motion) by layer name, which gives `LayerSpec[]` per breakpoint. `Scene` maps over it. **There is no hand-written JSX per layer.**
- **`useTrack(track)`** (`app/src/sections/hero/useTrack.ts`) turns a track into a MotionValue with a **function transformer:** `useTransform(source, v => valueAt(track, v))`. The source is the hero's `p`, or a constant `useMotionValue(0)` when the track is `undefined`, so the hook is always called the same way. Motion writes the value straight to the element, with no React render per frame.
- **`SceneLayer`** wraps each layer in a `Frame`. A layer whose tracks move (an opacity track with more than one stop, or any `x` or `y`) renders `Moving`: a `motion.div` with `opacity` and, only where the layer has them, `x` and `y`. A layer with nothing to move renders a plain `div`, so it calls no hooks.
- **Why a function and not the range form** `useTransform(p, offsets, values)`: `valueAt` is the same function `tracks.test.ts` pins, so the code and the test can't disagree. The DevTools trace of a full scrub is already composite-only (plan task 8). **Open point, optional:** the range form could let Motion hand the scrub to the browser's scroll timeline (`ScrollTimeline`), off the main thread. Try it only if a phone drops frames in Phase 5.
- **Compound motions nest instead of doing maths:**
  - **Fog colour:** a band's wrapper carries the band's opacity and drift from the table. It has two `FogCopy` children: the night copy (`fogNight`, 1 to 0 over p 0.45 to 0.6) and the dawn copy (`fogDawn`, 0 to 1). Opacities multiply, so the result is exactly the spec.
  - **Parallax groups:** the near group (near pines, branch, owl) is one `motion.div` wrapper (`data-group="near"`, `data-move`) on `nearGroupY`, 0 to 48px, and its children carry only their own opacity.
- **`will-change`** (`main.css`): `will-change: transform, opacity` goes on `[data-blur]` and `[data-move]` elements only, and only under `html.js`, `prefers-reduced-motion: no-preference` and `.hero-scene:not([data-gone])`. `Hero` sets `data-gone` from `heroGone`, so the layers are released once the hero has passed under the nav.
  - **The `FogCopy` children are deliberately not promoted.** Promoting them would add two compositor layers per fog band. The trade is two one-frame paint bursts, when the crossfade starts at p 0.45 and ends at p 0.6, in exchange for less GPU memory.
- **The steepened tracks are listed as extra stops,** not as special cases: the pre-dawn sky (0.38 at 0.48, 0.8 at 0.52), the mobile fade to paper (0.15 at 0.48, 0.8 at 0.52), the lids (0.82 to 0.9) and the branch dawn copy (0.45 to 0.6).
- **`tracks.test.ts`** pins the table. For every layer it checks the value at p 0, 0.35, 0.7 and 1 (and at the extra stops) against the spec, using a small `valueAt(track, p)` helper. It also checks that every layer name in `hero-layout.json` has an entry in the tracks (or is marked static), and the other way round, which catches a layer renamed in pen.dev.
- **When the spec changes,** ui-designer updates `design-system/claude.md` and tells frontend-dev, who updates `tracks.ts`. The test makes a half-done update fail.

### 5.4 Progress, tone and the nav

- `HeroProgress` (context) provides:
  - `p`: `useScroll({ target: trackRef, offset: ["start start", "end end"] }).scrollYProgress`;
  - `heroGone`: true once the whole hero track has passed under the 72px nav. One IntersectionObserver watches the track (`rootMargin: "-72px 0px 0px 0px"`), and each entry goes through `isHeroGone(isIntersecting, trackBottom)` in `sectionMath.ts`: out of view **and** the track's bottom above the 72px line (so a track below the viewport is not "gone").
    - **Why the track, not a 1px sentinel:** an instant jump past a sentinel from above (an anchor jump, a fast scrollbar drag) takes it from out of view below to out of view above, so its state never changes and the observer never fires. The track is in view whenever the page is in the hero, so leaving it is always a change (the comment in `HeroProgress.tsx`, above `observer.observe(track)`).
    - `heroGone` drives the scene's `data-gone` (which releases `will-change`, §5.3) and the reduced-motion tone. **It no longer drives the nav bar.**
  - `navSolid`: true once the top of the hero text would pass under the 72px bar, a little before `heroGone`. A second IntersectionObserver watches the same track with `rootMargin: -(72 + lead)px 0 0 0`, where `lead` is the scene's bottom minus the text's top (measured on mount and on `resize`). Each entry goes through `isTextUnderNav(isIntersecting, trackBottom, lead)` in `sectionMath.ts`, which is `isHeroGone` with the line moved down by `lead`. The context exposes `navSolid || heroGone`, so the bar is solid whenever the hero is gone too.
- **Tone:** `tone = reduced ? (heroGone ? "day" : "night") : (p >= 0.5 ? "day" : "night")`, set with `useMotionValueEvent`. React state changes only when the tone flips, not on every frame.
  - The rail and the hero text carry it as `data-tone`. **The nav carries `navSolid ? "day" : tone`:** a solid bar is paper, so it is always in day tone. **The rail's night-tone rules apply only under `html.js`;** without JS the rail is compact over content, in day tone.
  - **Focus rings** read `--focus-ring`, which `[data-tone="night"]` sets to `focus-on-dark` and `[data-tone="day"]` to `focus`. An element outside any toned ancestor has no `--focus-ring` yet (follow-up in plan task 6c).
  - The nav, rail and menu button switch tone by a class, with a 160ms colour transition (none under reduced motion).
  - The hero's secondary link ("Get in touch") switches the same way. The primary button never changes.
  - The headline and lede crossfade instead: the night copy goes 1 to 0 and the day copy 0 to 1 over p 0.48 to 0.52. The day copy is `aria-hidden` and is a `div`, not a second `h1`.
- **The nav bar** (P4 (b); `Nav.tsx` and `.site-nav` in `main.css`):
  - fixed and 72px tall at every width (`position: absolute` without JS, §5.6);
  - in the hero it is transparent. From 1024 its content sits 16px low, at y 28 as drawn (`translate: 0 var(--space-md)` inside the bar); at 390 it is centred in the bar;
  - **when `navSolid`** (the hero text's top would pass under the bar, see above) it takes `data-solid`: `paper`, a 1px bottom `rule`, day tone, and its content moves to the centre of the bar. The colours change over `duration.fast`, the move over `duration.fast` with `ease-out`;
  - **why not `heroGone`:** the hero text sits well above the track's bottom, so waiting for `heroGone` let the headline scroll under a transparent bar and show through it;
  - once solid, the brand is `ink`, and the CV link is the day-tone `link` Button at the right gutter;
  - under reduced motion there are no transitions.

  Drawn as `Nav · 1440 · over content` and `Nav · 390 · over content`.
- **The rail** (P4 (a) and (c), and "The rail fills" in `design-system/claude.md`): one `<nav aria-label="Sections">` with six `<a href="#…">` items. Its centre is at `top: 42.4svh; translate: 0 -50%`, so it never meets the bar.
  - **Each item** is a 44-tall link: the label, then a pill. The pill is a `span` track, 10 x 32, with a 1.5px border and radius 5px. Inside it sits the rod, an `m.span` 4 x 26 placed 3px in, radius 2, with `origin-top` and `style={{ scaleY }}`.
  - **Colours:** day tone is track `ink-2` and rod `ink`; night tone is `night-ink-2` and `night-ink`. The tone switches at p 0.5 by class.
  - **The pill is `aria-hidden`;** the label names the link.
  - **Three layout states, all CSS.** **Compact is the default** (`.rail` with no attribute). Labelled is a `data-hero` attribute under `html.js`, and expanded is `:hover` or `:focus-within`.
  - **`data-hero` is set only while the hero track's bottom edge is still below the rail's bottom edge and the labels clear the moon** (user decision, 2026-12-10; it used to wait for `heroGone`, which left the labelled rail over About's text for 200 to 300px; a first version folded at the rail's top edge and still left about 35px of overlap at 1440 x 900). `useRailPastHero` in `Rail.tsx` measures the rail's bottom edge (`top` from the computed style plus half `offsetHeight`, since it is `42.4svh` with `translate: 0 -50%`) and runs one IntersectionObserver on the hero track with `rootMargin: -(railBottom + 1)px 0 0 0`, re-made on `resize`; each entry goes through `isRailPastHero(isIntersecting, trackBottom, line)` in `sectionMath.ts` (the +1 is the same touching-edge tolerance as `OBSERVER_LINE`). No scroll listener, and state changes only when the fold flips. `useRailLabelled` in `Rail.tsx` reads the labels' left edge in the labelled position (forced for the read with no transition, then restored before any frame) and passes it to `isRailLabelled` in `railLabels.ts`: the labels must sit at least `RAIL_MOON_CLEARANCE` (24px, `space-lg`, pinned by a test) right of the moon's right edge, computed for the covering scene at the current viewport. It measures on mount, on `resize` and after `document.fonts.ready`, never on scroll. The first switch to labelled at load has no slide.

  | State | When | Look |
  | --- | --- | --- |
  | Labelled | `data-hero`: in the hero, until the track's bottom passes the rail's bottom edge, where the labels clear the moon | as drawn in the hero frames; items' right edge 68px from the viewport edge (pills at viewport − 86 to − 76); night or day tone from `tone` |
  | Compact | the default: past the hero, in the hero where the labels would cross the moon, **and always without JS** | translated 44px right of labelled, no vertical move (items' right edge 24px from the viewport edge, pills at viewport − 42 to − 32, 38px clear of the content column at 1440); labels at `opacity: 0`, still in the accessibility tree (never `display: none` or `visibility: hidden`); each item a 44 x 44 link with its pill 8px in from the right; day tone, or night tone over the hero |
  | Expanded | compact plus `:hover` or `:focus-within` | an invisible panel (user decision, 2026-12-10): no border, outline or radius, and a fill = the background of the section under the rail's centre (`--rail-fill`, set by `Rail.tsx` from the section tops and computed backgrounds measured on mount, resize and font load; a scroll frame only compares one number via `markAt`); fades with the labels over `duration.fast`, instant under reduced motion; `p-xs` keeps its right edge at viewport − 16; labels at full opacity (current `ink` at 600). Exception: a compact rail anywhere over the hero (`data-over-hero`, set until the same fold point; night or dawn) opens as a visible `paper` panel with a `rule` inset outline and `radius-control`, in day colours, and it wins over the `--rail-fill` rule; the tops and backgrounds are re-measured on mount, resize, font load and by a `main` ResizeObserver; the pills don't move, the labels open to their left and clear the content column at 1024 and 1440; no shadow |

  - **Layout motion:** the fold fades the labels over `duration.fast` and translates over `duration.base` with `ease-out`; expanding and collapsing fade over `duration.fast`. These are CSS transitions, instant under reduced motion. The fills are a separate system (next bullet), and they still run under reduced motion.

- **Section progress: the rail fills and the current section** (`SectionProgress` context and `sectionMath.ts`).
  - **One shared scroll source.** `SectionProgress` calls Motion's `useScroll()` once (window, no target) and shares its `scrollY`. Nothing else reads `window.scrollY`.
  - **Metrics are measured, never read per frame.** `measure()` does the only layout reads. For each section element it records the document `top = rect.top + scrollY` and `bottom = rect.bottom + scrollY`, plus `max = scrollHeight − innerHeight`, then writes `[a, b] = sectionRange(top, bottom, max)` into two `MotionValue`s per section. `measure()` runs:
    - in a `useLayoutEffect` on mount;
    - from one `ResizeObserver` on `<main>`, which catches content height changes from fonts, images and width changes;
    - on window `resize`, because a viewport height change moves `max` without resizing `<main>`;
    - after `document.fonts.ready`;
    - on window `load`.

    These are 12 reads in all, batched into one function, run only on those events, and never inside a scroll handler.
  - **The pure maths** live in `sectionMath.ts`, with no DOM, so they are unit-tested:
    - `sectionRange(top, bottom, max)` returns `a = clamp(top − 72, 0, max)` and `b = clamp(bottom − 72, 0, max)`. The 72 is the nav height, the trigger line;
    - `progressAt(y, a, b)` is 0 while `y ≤ a`, 1 once `y ≥ b`, and linear in between. When `a = b`, it is 0 below `b` and 1 at `b`. This guard is why the build doesn't use `useTransform`'s range form, which would divide by zero;
    - `currentSectionAt(y, ranges)` is the last section whose `a ≤ y` (Hello by default).
  - **Fills without re-renders.** Each pill's `scaleY` is `useTransform([scrollY, aMV, bMV], ([y, a, b]) => progressAt(y, a, b))`. It recomputes when the scroll moves or when a re-measure changes `a` or `b`. Motion writes the transform straight to the element, so a scroll frame triggers no React render and no layout read.
  - **Hello's pill** reads the hero's `p` from `HeroProgress` instead (`scaleY = p`), because it fills over the 160svh scrub and is full at dawn. Under reduced motion there is no scrub, `Hero` provides a constant 0, and Hello's pill falls back to the general rule with its own measured range.
  - **The current section** is computed from the same metrics in `useMotionValueEvent(scrollY, "change", …)` and in `measure()`. It goes into React state **only when the id changes,** which is at most six renders across the whole page. It starts `undefined`, so the prerendered HTML has no `aria-current`; `measure()` sets it on mount. It drives:
    - the rail's `aria-current="location"` and the current label style;
    - the menu sheet's current link (§6).

    This replaces the IntersectionObserver for sections. `useActiveId` stays only for the Experience entry, whose rule (an entry's middle crossing the viewport's middle) is a different one.
  - **Clicks are native anchors.** Every section has `scroll-margin-top: 72px`, and `html { scroll-behavior: smooth }` is set only inside `@media (prefers-reduced-motion: no-preference)`. A jump lands the section's top on the trigger line. The fills follow `scrollY` all the way there, so they end full through the clicked section, which shows empty and current. There is no click handler and no JS scroll call.
    - Hello's link is `#hello`, so it scrolls to the top.
    - Contact may not reach the line; the jump stops at `max`, where every pill is full because of the clamp.
  - **Without JS:** the server render runs with `scrollY` and `p` at 0, so every rod is in the HTML as `scaleY(0)`, the empty pills. The links still jump.
  - **At every width:** the rail is in the HTML at every width and hidden by CSS below 1024. That keeps server and client markup identical. Its six fills cost six transform writes per scroll frame even while hidden, which is negligible. The mobile menu takes its current link from the same context.
- **`will-change`:** see §5.3. It is released by the scene's `data-gone`, which follows `heroGone`, not `navSolid`.

### 5.5 Other sections

| Section | Mechanism | Why |
| --- | --- | --- |
| Hero page-load entrance | CSS `rise-in` keyframes on `.hero-in` under `html.js`, `animation-delay: calc(var(--i) * var(--scroll-stagger))` (80ms), fill mode **`backwards`**. It sits on plain wrappers (the headline line spans, the lede and actions wrappers), because the `h1` and the lede copies carry motion opacity | runs before hydration, so there's no flash, and it ends visible even if React fails. `backwards`, not `both`: once the animation ends, the element drops its animation values and rests on its own style, so no transform or stacking context is left behind |
| About, Skills and Experience reveals | `useReveal`, in an effect after hydration, arms only the `[data-reveal]` units that are below the fold (`data-reveal-armed`, which CSS hides) and sets `data-revealed` once a unit's trigger is 30% visible. Details below the table | no motion/react code; the prerendered HTML is the finished state; if hydration fails, nothing is ever hidden |
| Experience active entry and tick | `useActiveId(entries, "-50% 0px -50% 0px")`; the tick is a CSS `transform` transition (320ms `ease-out`); company colour by class | the entry rule (its middle at the viewport middle) differs from the sections' 72px trigger line, so it keeps its own hook |
| Rail fills | `SectionProgress` (§5.4): metrics measured on resize and load, fills as `useTransform` over the shared `scrollY` (Hello over `p`) | scroll-linked and linear; no per-frame layout read or React render; still runs under reduced motion, because it shows state |
| Experience sticky index (desktop) and sticky heads (mobile) | `position: sticky` only | layout, not motion, so it stays under reduced motion |
| Projects logo plate | `useFinePointer` gates it; fade and scale by CSS; horizontal follow is a `requestAnimationFrame` lerp of 0.15 written to `style.translate`; the clamp is a pure function in `plate.ts` (unit-tested): the row's padded box, so the plate floats over the row's text (user decision, 2026-12-10); under reduced motion it sits fixed at the box's right edge | the only pointer-driven effect; it does nothing on touch or keyboard, as specified |
| Footer owl landing | `useScroll({ target: contact, offset: ["end end", …] })` over the last 30svh, with `useTransform` to y and opacity | scroll-linked, like the hero |
| Back to the night sky | `window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" })` | the hero plays back to night on the way up |
| Anchor links | `html { scroll-behavior: smooth }` inside `@media (prefers-reduced-motion: no-preference)` only | native, with no smooth-scroll library |

- **How the reveals work** (`useReveal.ts`, and the reveal rules in `main.css`):
  - **One trigger per unit.** Each `[data-reveal]` element is a unit, and it is its own trigger. **On desktop, Skills shares one trigger:** its `Container` carries `data-reveal-wide`, so from 1024 its three columns and the "Also" group reveal together, whatever their heights.
  - **The stagger is static, in the markup:** `--i` orders About's items, `--g` the Skills groups (columns 120ms apart, desktop only), `--r` the rows down a column, and `--rm` the rows of a phone's two-column list, so both columns rise in step. Experience entries are the one exception: they carry `data-reveal-batch`, and entries revealed in the same observer batch get `--i` 0, 1, 2 at that moment.
  - **Arming is instant.** Transitions sit only on `[data-revealed]` elements, so only the reveal itself animates.
  - **Every hide is inside `@media screen and (prefers-reduced-motion: no-preference)`,** so print shows everything, and under reduced motion nothing is armed in the first place.
  - **Accepted deviation from the scroll score:** the About statement reveals as one unit (`.reveal-item`, `--i` 0), not line by line. The path follows (`--i` 1), and its line then draws.
- **motion/react** uses the full `motion` component, not `LazyMotion` with `m.*` (measured in task 11, 2026-12-10). `m.*` without features stops rendering motion values in `style`; synchronous `LazyMotion` with `domAnimation` saves only about 2 KB; loading the features asynchronously moves about 20 KB out of the initial chunk (137 to 117 KB) without shrinking the total. None of these reach the old 110 KB budget, so the budget was raised instead (§7).

### 5.6 Reduced motion and no JS

- **The static state is the finished page,** and the prerendered HTML is it. The p = 0 night hero is the reduced-motion still.
- An inline script in `<head>` adds `js` to `<html>` before first paint. The hero entrance is scoped to `html.js`, and the reveals to `[data-reveal-armed]`, so with JS off nothing is ever hidden. Its CSP hash is pinned in `app/vercel.json` and checked by a test (section 10).
- **Under reduced motion and without JS,** CSS does the layout part:
  - `.hero-track { height: 100svh }`, with the scene not sticky;
  - entrance and reveal hides off;
  - no CSS transitions on transform;
  - the desktop fade to paper at opacity 1;
  - the mobile fade to paper at 0;
  - the footer owl perched.

  These rules use `!important` on the few elements whose SSR inline style holds a p = 0 value. They are marked `data-static="…"` so they're easy to find.
- **Under reduced motion with JS,** `HeroProgress` provides a constant `useMotionValue(0)` instead of the scroll progress, so no layer moves, and tone comes from `heroGone`. The nav still turns solid, in day tone, on `navSolid`, when the hero text's top would pass under the bar. The menu sheet appears at once, the Experience tick jumps, the plate appears fixed with no follow, scale or nudge, and "Back to the night sky" jumps.
- **Without JS:**
  - the nav is `position: absolute`, so it scrolls away with the hero instead of sitting in night tone on paper;
  - the rail shows in its compact state, with empty pills (P4 (a)). Its links are plain anchors, and its expand is pure CSS (`:hover`, `:focus-within`), so it works without JS; only the fills and `aria-current` need JS;
  - the menu button is hidden, because the dialog needs JS;
  - the hero actions and every section stay plain HTML with working anchors;
  - every word of content is present and visible.

## 6. Accessibility

- **Landmarks:**
  - `<header>` with the bar. The bar holds only the home link and the CV link, so it is not a `<nav>` and needs no "Main" label;
  - the rail as `<nav aria-label="Sections">` (desktop);
  - `<main id="main">` holding the hero and every section;
  - `<footer>` with the owl perch, the copyright and "Back to the night sky".
  - Each `<section>` is `aria-labelledby` its heading.
- **Headings:** one `h1` (the hero headline, night copy only). The `h2`s are listed in section 1. Company and project names are `h3`. The About statement is a `<p>`. Skills columns are `<ul>`; "Also" is a `<dl>` (label `<dt>`, names `<dd>`).
- **Skip link:** "Skip to content", first in the tab order. It is visually hidden until focused, and its target is `#main`.
- **Decorative parts are `aria-hidden`:**
  - every hero layer, the owl in the hero and footer, the grain, the stars;
  - skill icons (the name is the text);
  - Experience index ticks;
  - the desktop Experience index pane, because the entries' `h3`s carry the same names;
  - the hero's day-tone copy;
  - project logos (`alt=""`; the plate is decoration on a non-interactive row).
- **Accessible labels** (from `docs/designs/COPY.md`, "Labels for assistive tech"; the proposed ones are adopted here):

  | Element | Label |
  | --- | --- |
  | home link (nav owl and wordmark) | "Jerald, home" (`content.owner.homeLabel`) |
  | mobile menu button | "Menu", with `aria-haspopup="dialog"`, `aria-expanded` and `aria-controls` pointing at the dialog |
  | menu sheet `<dialog>` | `aria-label="Menu"` |
  | close button in the sheet | "Close menu" |
  | desktop rail `<nav>` | `aria-label="Sections"` |
  | About's visually hidden `h2` | "About" |
  | project logo in the hover plate | `alt=""` |

  **The labels live in `constants.json`** under `a11y` (`menu`, `closeMenu`, `sections`), next to `owner.homeLabel`, so no component hard-codes them.
- **Menu sheet** (native `<dialog>` opened with `showModal()`):
  - the labels are in the table above;
  - `showModal()` makes the rest of the page inert and traps Tab;
  - on open, focus goes to the first section link (`autoFocus`);
  - it closes on the close button, on any link, or on Esc (the native `cancel` event);
  - on Esc or the close button, focus goes back to the menu button, explicitly, not left to the browser; on a link close, focus follows the anchor jump into the section, as a plain anchor would (WCAG 2.4.3);
  - page scroll is locked with `html:has(dialog[open]) { overflow: hidden }`;
  - a link closes the dialog first, then scrolls to its section;
  - the current section's link has `aria-current="location"`, the same value as the rail, from `SectionProgress`. It is marked by its label colour and tick height, not by the accent alone. The `Menu link` component spec says `"true"`; the build uses `"location"` for both, because both mark where the reader is on the page.
- **Rail:**
  - **Links:** six native `<a href="#…">`, with `aria-current="location"` on the current section, from `SectionProgress` (§5.4).
  - **Pills:** `aria-hidden`, because the progress is a visual aid. The current section is what assistive tech gets; no `role="progressbar"` per pill, which would add six live widgets to every scroll.
  - **Compact state:** the labels are transparent but still name the links.
  - **Focus:** focusing a link expands the rail's labels (`:focus-within`), so a keyboard user sees the label they're on. The focus ring wraps the whole 44-tall item, with radius `radius-tag`.
  - **Targets:** 44 x 44 when compact.
  - **Forced colours:** the pill gets `forced-color-adjust: none`, so its rod and track keep their token colours instead of being flattened to the canvas colour.
- **Focus:** a 2px ring with a 2px offset, instant. It uses `focus` on light surfaces and `focus-on-dark` on the night hero, through the `--focus-ring` variable that `data-tone` sets (§5.4). Use `:focus-visible`.
- **Targets:** the menu and close buttons are 44 x 44; buttons are 48 tall; contact rows are at least 61 tall on mobile.
- **Contrast:** the token pairs are checked by the build script. The hero's 4% tone-switch dip is accepted by the user (2026-12-09). QA re-measures the built hero at the four keyframes (plan task 12).
- **Forced colours:** the mask-drawn hero layers disappear in Windows High Contrast. They are decorative, so that is acceptable; text and controls keep system colours.

## 7. Performance budgets

| Measure | Budget | How it is checked |
| --- | --- | --- |
| LCP (Lighthouse mobile, simulated slow 4G) | ≤ 2.5 s; desktop ≤ 1.5 s | Lighthouse on `vite preview` and on the Vercel preview |
| CLS | ≤ 0.05, including the font swap | Lighthouse, and the Playwright layout-shift observer |
| TBT (Lighthouse mobile) | ≤ 150 ms | Lighthouse |
| Scroll | no long tasks over 50 ms while scrubbing the hero; only composite work (opacity and transform) per frame | DevTools Performance on desktop; a real mid-range Android phone in Phase 5 |
| JS, initial, gzip | ≤ 140 KB (user decision, 2026-12-10; was 110 KB: React DOM and Motion put the floor near 137 KB) | a build check that fails past 140 KB and prints the size on every build |
| CSS, gzip | ≤ 20 KB | `vite build` report |
| HTML, gzip | ≤ 30 KB | the size of `app/dist/index.html` |
| Fonts | 2 `woff2` files (latin, variable), ≤ 120 KB together, preloaded | `app/dist/assets` |
| Hero mask SVGs | ≤ 60 KB gzip per breakpoint | `app/dist/assets` |
| Project plate images | raster only (PNG or WebP), about 400px wide, at most 400 x 256 (2x the plate), ≤ 30 KB each; the `<img>` mounts only on the first hover of its row, **never preloaded**; not shown below 1024 or without a fine pointer, so phones never fetch them. No SVG-wrapped rasters (`chedx` and `popstop` are being converted) | `app/dist/assets` |
| First load at 390 | ≤ 300 KB transferred | DevTools Network |

- **The LCP element should be the `h1` text.** There are no raster images in the first viewport.
- **Don't preload the mask SVGs:** they are decorative, and the `h1` must win.

## 8. SEO basics

- `prerender.mjs` writes the `<head>` from `content.meta`, so there is one source. The tag logic is the pure `headTags(content, domain)` in `app/src/content/headTags.ts` (unit-tested, escapes every value; `<` becomes `<` in the JSON-LD), and `validateContent` fails the build if the meta rules below drift:
  - `<html lang="en">`;
  - `<title>`: `meta.title`;
  - `<meta name="description">`: `meta.description`;
  - `og:title`, `og:description`, `og:type=website`;
  - `twitter:card` (`summary`, or `summary_large_image` once an `og:image` exists);
  - a Person JSON-LD with the name, the role and, when known, the URL; `sameAs` stays out while the profile links are placeholders.
- **Only facts the page already states:**
  - `meta.description` is the hero lede, word for word;
  - `meta.title` joins the owner's name and the role the hero states ("Jerald" and "Software engineer"). frontend-dev writes it as `Jerald · Software engineer`, the shortest form, and lists it for the user's review;
  - no other meta copy is written.
- **URL-dependent tags (`canonical`, `og:url`, `og:image` with `og:image:width`, `og:image:height` and `og:image:alt`, the JSON-LD `url`, `sitemap.xml` and the robots `Sitemap:` line)** need an absolute URL. `prerender.mjs` emits them only when `VERCEL_PROJECT_PRODUCTION_URL` is set. Vercel sets this system variable at build time; it is a public domain name, not a secret, and it is never put in a `VITE_*` variable. A local build simply omits these tags. No domain is invented. The value must be a bare host such as `site.vercel.app`, or the build fails.
- **OG image:** `app/public/og.png`, 1200 x 630, a Playwright screenshot of the built hero at p 0 (a real render of the page, not generated art), under 150 KB. It is added in plan task 11 and referenced only when the production URL is known. **Re-shoot it before launch** (Phase 5): the current shot shows the "[CV link to confirm]" placeholder, and Vercel sets the production URL on preview builds too, so previews already reference it.
- **JSON-LD:** one `Person` block, with `name` "Jerald", `jobTitle` "Software engineer", and `url` when known. `sameAs` gets the profile URLs only once they are real, never placeholders.
- `app/public/robots.txt`: `User-agent: *` / `Allow: /`. A `Sitemap:` line is added by the prerender step only when the production URL is known.

## 9. Testing strategy

**Unit and component tests** (Vitest, React Testing Library, jsdom, run with `npm test` in `app/`, through `app/scripts/test.mjs`; test files live next to their code in `app/src/`):

- `content.test.ts`: section 3.3;
- `tracks.test.ts`: section 5.3;
- `plate.test.ts`: the plate clamp at both edges, including a row box narrower than the plate;
- `useActiveId`: with a mocked IntersectionObserver, the right Experience entry wins;
- `sectionMath.test.ts` (the rail maths, no DOM):
  - `NAV_HEIGHT` equals the `--layout-nav-height` token;
  - `isHeroGone` is true only when out of view and the track bottom is above the 72px line;
  - `sectionRange` clamps to 0 and to `max`;
  - `progressAt` gives 0 at and below `a`, 1 at and above `b`, 0.5 at the midpoint, and handles `a = b` (0 below, 1 at);
  - **a fixture page whose last two sections can't reach the trigger line** (Contact, and Projects too, shorter than the viewport minus 72) has every section at progress 1 when `y = max`;
  - a page that ends exactly on a boundary has no section stuck at 0.99;
  - `currentSectionAt` gives Hello at `y = 0`, the clicked section when `y = a` exactly, and Contact at `y = max`;
- `ContentLink`: a placeholder renders no `<a>`; a real URL renders `<a>` with `rel="noopener noreferrer"` when it opens a new tab;
- `csp.test.ts`: the SHA-256 of the inline script in `app/index.html` appears in the CSP in `app/vercel.json`;
- `App` render: exactly one `h1`, six sections with the expected ids, and no text missing from `constants.json`;
- the menu dialog's focus behaviour is tested in Playwright, not jsdom, because jsdom's `<dialog>` support is incomplete.

**End-to-end tests** (Playwright with `@playwright/test`, Chromium, against `vite preview` of the prerendered build; specs in `app/e2e/`, `webServer` in `app/playwright.config.ts`, run with `npm run e2e` in `app/`):

| Project | Viewports | Settings |
| --- | --- | --- |
| `default` | 390x844, 768x1024, 1024x768, 1440x900 | none |
| `reduced` | 390x844, 1440x900 | `reducedMotion: "reduce"` |
| `no-js` | 390x844, 1440x900 | `javaScriptEnabled: false` |

| Spec | Checks |
| --- | --- |
| `page.spec.ts` | no console errors or warnings (hydration mismatches included); one `h1`; landmarks present; every `#anchor` resolves to an id; no horizontal overflow at any width; placeholders render as text, not links |
| `hero.spec.ts` | scrolls the track to p 0, 0.35, 0.5, 0.7 and 1 (`scrollTo(trackTop + p * (trackHeight - innerHeight))`, then waits two animation frames); saves screenshots to compare by eye with `docs/designs/light/hero-*.png`. No pixel diff against pen.dev exports, which won't match a browser render. Also checks that the nav, rail and menu button switch tone at 0.5; that the nav turns solid (paper, day tone) before any hero text reaches the bar, and that past the hero the rail folds to pills that don't overlap the content column at 1024 and 1440; and that the rail expands on hover and on focus |
| `menu.spec.ts` | at 390: open, focus on the first link, Tab stays inside, Esc closes and focus returns to the button; a link closes the menu and lands on its section; the page doesn't scroll while the menu is open |
| `a11y.spec.ts` | `@axe-core/playwright` with no serious or critical violations, at 390 and 1440, at p 0 and below the hero; the skip link is the first Tab stop and moves focus to `#main` |
| `rail.spec.ts` (1440 and 1024) | for each of About, Skills, Experience and Projects, clicking its rail link and waiting for the scroll to settle (two equal `scrollY` reads a frame apart) leaves the section's top at 72px ± 1 from the viewport top; the earlier pills read `scaleY` 1 (from the computed transform matrix), the clicked pill reads 0 and has `aria-current="location"`, and the later pills read 0. Scrolling to the bottom leaves every pill at 1 with Contact current. Clicking Contact makes Contact current, and if the jump stopped at `max`, every pill is 1. Clicking Hello returns to the top with every pill at 0. Midway through a section, its pill is between 0 and 1 and matches `progressAt` within 0.02. Over the hero, Hello's pill matches the scrub progress at p 0.35 and 0.7. After a resize from 1440 to 1024, a click still lands right, which shows the metrics re-measure |
| `reduced.spec.ts` | the hero track is 100svh; scrolling doesn't change any layer's computed transform or opacity; the menu opens with no transition; the content is fully visible; **the rail:** `html`'s computed `scroll-behavior` is `auto`, a rail click lands at its final `scrollY` on the next frame (an instant jump, no animation), and the fills still follow the scroll, with Hello on the 72px rule |
| `no-js.spec.ts` | every section heading and every content string is visible (opacity 1); the hero is 100svh; the menu button is hidden; the rail is compact with every pill at `scaleY(0)`, and expands on keyboard focus; clicking each rail link changes the URL hash and puts its section's top at 72px (Contact: the page bottom); the nav text (brand, CV link and placeholder) meets AA contrast over the hero |

**Manual checks** live in `docs/testing.md` (qa-tester): Lighthouse budgets, hero contrast at the keyframes, a 1440 x 760 laptop viewport (the moon under the nav), the tablet hero at 768 and 1024, and keyboard-only use. Hallmark's `sloplint.mjs` and the taste inspector are re-run on the built page (learnings: run the linters on the built site in Phase 4; use Playwright's Chromium, not the Edge stub).

## 10. Build and deploy

- **Scripts (`app/package.json`, run in `app/`; paths are relative to `app/`):**
  - `predev`: `node scripts/build-hero-masks.mjs`
  - `dev`: `vite`
  - `prebuild`: `node ../design-system/scripts/build-tokens.mjs --check && node scripts/build-hero-masks.mjs`
  - `build`: `tsc -b && vite build && vite build --ssr src/entry-server.tsx --outDir dist-ssr && node scripts/prerender.mjs && node scripts/check-budget.mjs` (the last step prints the initial JS size and fails past 140 KB gzipped, §7)
  - `preview`: `vite preview`
  - `test`: `node scripts/test.mjs`
  - `e2e`: `playwright test`
  - `lint`: `eslint .`
- **From the repo root,** use `npm --prefix app run <script>`. The design-system self-check stays at the root: `node --test design-system/scripts/build-tokens.test.mjs`.
- **`app/scripts/prerender.mjs`:**
  1. imports `app/dist-ssr/entry-server.js` and calls `render()`;
  2. puts the HTML into `<!--app-html-->` and the head tags (section 8) and font preloads into `<!--app-head-->` in `app/dist/index.html`;
  3. writes `app/dist/sitemap.xml` and adds the robots `Sitemap:` line when `VERCEL_PROJECT_PRODUCTION_URL` is set;
  4. deletes `app/dist-ssr/`.

  It resolves every path from its own file location, as the other scripts do (§2.1).
- **The `.js` flag:** `app/index.html` holds one inline script, `document.documentElement.classList.add("js")`. Its SHA-256 goes in the CSP; `csp.test.ts` fails if the script changes and the hash doesn't.
- **Vercel (Hobby, from Git):**
  - **Root Directory: `app`**. Vercel runs the install and the build inside `app/`, and reads `app/vercel.json`. A `vercel.json` at the repo root would be ignored;
  - **"Include files outside the root directory in the Build Step": enabled.** The build reads `../design-system`. This is on by default; it is an assumption to verify in plan task 13 (§2.1);
  - framework preset Vite, build `npm run build`, output `dist` (relative to the Root Directory, so `app/dist`), Node LTS;
  - every push makes a preview deployment;
  - **no rewrites:** there is no client router, and navigation is by `#hash`, so an unknown path should return a real 404, not the home page;
  - no environment variables and no secrets are needed.
- **`app/vercel.json`:**

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "framework": "vite",
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "cleanUrls": true,
  "trailingSlash": false,
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        { "key": "Content-Security-Policy", "value": "default-src 'none'; script-src 'self' 'sha256-<hash of the .js flag script>'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; manifest-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'; object-src 'none'; upgrade-insecure-requests" },
        { "key": "X-Content-Type-Options", "value": "nosniff" },
        { "key": "Referrer-Policy", "value": "strict-origin-when-cross-origin" },
        { "key": "Permissions-Policy", "value": "camera=(), microphone=(), geolocation=()" },
        { "key": "X-Frame-Options", "value": "DENY" }
      ]
    },
    {
      "source": "/assets/(.*)",
      "headers": [{ "key": "Cache-Control", "value": "public, max-age=31536000, immutable" }]
    }
  ]
}
```

- **Why `style-src 'unsafe-inline'`:** React's server render writes `style` attributes (the motion values at p 0, the scene percentages), and `style-src-attr` support is uneven across browsers. The site has no user input and no third-party content, so the injection risk this allows is very low. Scripts stay strict.
- **`img-src data:`** covers the grain tile and any small asset Vite inlines.
- **The JSON-LD block** is a data block, not a script, so browsers don't run it and CSP doesn't block it. QA confirms the console is clean on the preview.
- **The root `.gitignore`** already has `node_modules/`, `dist/`, `.vercel/`, `.env`, `.env.*`, `playwright-report/` and `test-results/`. A pattern with no slash in the middle matches at any depth, so these already cover `app/`. **Add two lines:**
  - `dist-ssr/`;
  - `app/src/assets/hero/`. **It needs the `app/` prefix:** a pattern with a slash in the middle is anchored to the `.gitignore`'s folder, so `src/assets/hero/` would match nothing, and the generated masks would get committed.

  Keep one `.gitignore` at the root; don't add `app/.gitignore`.

## 11. Risks

| Risk | Mitigation |
| --- | --- |
| No-JS and the first paint depend on the prerender step | `no-js.spec.ts`; a build fails if `<!--app-html-->` is still in `app/dist/index.html` (a check in `prerender.mjs`) |
| **`app/` move:** Vercel's "Include files outside the root directory" is turned off, so `../design-system` is missing at build | it is on by default; plan task 13 checks it; the build fails loudly at the first `@design/…` import or the `--check` step, so it can't ship half-built |
| **`app/` move:** a `.gitignore` pattern written relative to `app/` matches nothing (anchored at the root) | the root `.gitignore` uses `app/src/assets/hero/` (§10); task 7 checks `git status` after `npm run build` shows no generated SVG |
| **`app/` move:** the dev server shows a 403 for design-system files, or serves more than it should | `server.fs.allow` lists `design-system/assets` only (§2.1); task 3 checks a `@design` import in `npm run dev` |
| **`app/` move:** npm is run at the root by mistake and creates a stray root `package.json` and `node_modules/` | the README says `cd app`; code-reviewer rejects a root `package.json` |
| **`app/` move:** a script or test depends on the working directory (the Vitest wrapper changes it, and Vercel runs in `app/`) | every script and file-reading test resolves paths with `import.meta.url` (§2.1) |
| A hydration mismatch makes the scene jump | no `window` or `matchMedia` reads during render (only in effects); both scenes in the HTML; `page.spec.ts` fails on hydration warnings |
| Hero performance on phones (about 25 composited layers, blurred, per scene) | blur is static; only opacity and transform animate; `will-change` only on screen; measure on a real mid-range phone in Phase 5; if it drops frames, merge static layers first |
| Tablet and short-laptop hero crops (not drawn) | the scene box rules in section 5.1; screenshots at 768x1024, 1024x768 and 1440x760 go to ui-designer for review |
| The desktop rail overlapping the content column past the hero | **resolved** by P4 (a): it folds to its pills in the gutter (§5.4). QA checks that it clears the content at 1024 and 1440 |
| Rail fills drift from the real page: stale metrics after late font or image loads, or after viewport changes | re-measure on `ResizeObserver(<main>)`, `resize`, `document.fonts.ready` and `load` (§5.4); the `max` clamp unit test; `rail.spec.ts` re-checks after a resize |
| React fails to hydrate and content stays hidden | reveal hides need `data-reveal-armed`, which only a hydrated effect sets; the CSS hero entrance always ends visible; `page.spec.ts` catches hydration errors |
| Placeholders reach production | the launch-gate test (`LAUNCH=1`) in Phase 5 |
| Personal data: the CV PDF can carry metadata (author, address), and a WhatsApp link publishes a phone number | the user approves each before it ships; strip the PDF metadata |
| pen.dev free plan (5 agent-design days a month) | P2 to P4 are done; later design follow-ups (the tablet hero review, re-exports) are batched into one session; no image generation |
| A secret in the bundle | none needed; no `VITE_*` variables at all |

## 12. Key decisions

| Decision | Reason |
| --- | --- |
| The frontend in `app/` (Vite root, npm root, Vercel Root Directory); `design-system/` and `docs/` at the root; no root `package.json`; design assets through the `@design` alias (user decision, 2026-12-09) | keeps the app separate from design and docs; one alias and one `fs.allow` entry are the only crossings, so the boundary is easy to see |
| Prerender with Vite SSR and a 40-line `prerender.mjs`, then hydrate | content must be visible without JS (design spec), and SEO needs real HTML; this needs no new dependency or framework |
| No client router, no rewrites | one page, hash anchors; honest 404s |
| Content in one `constants.json`, shape-checked by `tsc` through `Widen<Content>`, literals and tuples checked by a plain validator test | user decision 2026-12-09; type safety without a schema library |
| Placeholder hrefs render as text | no broken links, no fake URLs |
| `tokens.css` (unlayered, generated) mapped by a hand-written `@theme inline` in `main.css`, defaults cleared, fonts given their fallback stack in the mapping | tokens are the only theme values; a dark theme can be added later with no rebuild; follows ui-designer's script contract |
| `motion.ts` generated from the same `tokens.json`, `prebuild` runs `--check` | one source for CSS and JS motion values; a stale file fails the build |
| Hero pines and branch as CSS masks of generated SVGs from `hero-scene.json` (the owl stays inline SVG) | avoids shipping about 150 KB of paths twice (HTML and hydration JS); the fill still comes from tokens |
| Skill logos as inline SVG, parsed at build from `design-system/assets/skills/*.svg` with `import.meta.glob("@design/skills/*.svg", { query: "?raw", import: "default", eager: true })` | as the design asks (monochrome `currentColor`, `aria-hidden`); small; no `dangerouslySetInnerHTML`, no SVGR dependency |
| One scene box per breakpoint, both in the HTML, CSS picks one | exact design geometry at any size; no hydration mismatch |
| The layer table as data (`tracks.ts`) joined to exported geometry (`hero-layout.json`) | no hand-written JSX per layer; one test pins the spec |
| Reveals and entrances in CSS, triggered by IntersectionObserver; motion/react only for scroll-linked and pointer-follow effects | the prerendered HTML is the finished page; a smaller JS bundle |
| Native `<dialog>` for the menu | built-in inertness, Esc and top layer; less code than a focus-trap library |
| Fonts from `@fontsource-variable/*`, with our own `@font-face` | self-hosted, no CDN; family names match the tokens; latin only |
| Mobile layout below 1024 (`lg`), desktop at 1024 and up | the sticky Experience diptych and the rail need the width; tablet is not drawn |
| The rail as a scroll-progress bar (user decision, 2026-12-09): metrics measured on resize and load into MotionValues, fills via `useTransform` over one shared `scrollY`, Hello over the hero's `p`; the current section from the same metrics, replacing the IntersectionObserver for sections | no per-frame layout read and no per-frame React render; the fill and `aria-current` can never disagree; native anchors mean no click code |
| Past the hero, the rail folds to its pills in the gutter and expands on hover or focus; the nav takes a 72px paper bar at every width (ui-designer, P4, 2026-12-09) | keeps desktop section navigation without reflowing three sections; one bar rule at all widths; the compact rail works without JS |
| The nav turns solid on `navSolid` (the hero text's top reaches the bar), not on `heroGone`; a solid nav is always day tone. `heroGone` keeps driving `data-gone` and the `will-change` release; the rail folds earlier, when the track's bottom passes the rail's bottom edge (2026-12-10) | the headline must never show through a transparent bar; the scene's layers can stay promoted until the hero has really gone |
| The rail is compact by default and shows its labels over the hero only where they clear the moon by `space-lg` | the compact rail is also the no-JS state, and labels must never sit on the moon at any viewport |
| Hero tracks as MotionValues from a function transformer over `valueAt`; `will-change` only on `[data-blur]` and `[data-move]` while the hero is on screen, and never on the fog colour copies | one function for the code and the test; the trace is composite-only; fewer compositor layers, for two one-frame paint bursts |
| The hero frame is bottom-anchored, but its upward shift is capped to keep the moon below the bar; the rest is cropped off the bottom | the moon and owl are the hero's subject; ground under the text is the cheaper loss |
| The hero entrance uses fill mode `backwards`; reveal hides are screen-only and transitions sit only on `[data-revealed]` | no transform or stacking context left after the entrance; print shows everything; arming never animates |
| `VERCEL_PROJECT_PRODUCTION_URL` for canonical, OG and the sitemap | no invented domain; local builds stay valid |

## 13. Open items

**For ui-designer:**

- P1 to P4 are done (2026-12-09). The decisions are under "Build calls (P4)" in `design-system/claude.md`.
- Still open: reviewing the tablet hero (768 to 1023) and short-laptop screenshots from plan task 7 (§5.1). ui-designer either accepts them or draws a tablet hero frame.
- For the record: the About statement reveals as one unit, not line by line (accepted deviation, §5.5).

**For frontend-dev (optional, not blocking):**

- **Scroll timeline:** the hero tracks use a function transformer (§5.3). The range form `useTransform(p, offsets, values)` could let Motion run the scrub on the browser's scroll timeline. The current trace is already composite-only, so try this only if a real phone drops frames in Phase 5.
- **`LazyMotion`:** settled in task 11: the full `motion` component stays, and the initial-JS budget is 140 KB (§5.5, §7).

**For the user:** see the open questions in `docs/plans/phase-4-build.md`.
