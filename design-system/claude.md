# Design system: notes for Claude Code

> This file holds the portfolio's design system: design decisions, tokens, color roles, type, components and page notes. Keep it up to date when design decisions change.
> The general project guide is `.claude/CLAUDE.md`. Every learning, including pen.dev gotchas, goes in `.claude/learnings.md` with its template, not here.

Status: **initial design, 2026-12-04, awaiting the user's review.** Light theme, desktop page at 1440, hero keyframes, mobile hero at 390. Dark mode, tablet and the rest of mobile are not designed yet.

## Design decisions

- **The idea: the night owl clocks off.** The owner's mark is an owl whose body is a serif "l". The page opens at night with the owl on a branch in front of the moon; the moon shows through the owl's eye rings and belly, because the traced mark has those as holes. Scrolling turns night into day, the owl closes its eyes, and the rest of the site is daylight. The night sky survives into the day as the ink colour.
- **Light is the site theme.** The hero is the only dark surface, because it is the night sky. By the end of the hero scrub it is day, and every section after it is on paper.
- **Type: Besley over Hanken Grotesk.** Besley is a Clarendon serif; its bracketed serifs match the foot of the owl's "l". It sets the headline, section headings, company and project names and the wordmark, at weight 500 (400 for the About statement). Hanken Grotesk sets everything else. Two families, no monospace, no tracked capitals.
- **Palette:** cool paper (`#F4F6F8`, never cream), night-navy ink, one accent: the sun (`#F2B53A`), used for the primary button fill, the active rail and index ticks, and the sun itself. Accent never carries text on paper; ink sits on it (9.5:1).
- **The hero scene is drawn from shapes** (user decision): gradient sky, stars, moon, three clouds, a far pine line, a near tree line, a branch, and the owl. No generated images. The owl is the traced logo (`assets/owl-mark.svg`), not a redrawn one.
- **Layout breaks the old site's habits.** No centred section stacks, no cards, no logo-left/text-right rows. Each section has its own composition: a side-annotated statement (About), a heading over three typeset lists and an "Also" index of grouped names (Skills), a sticky index beside the entries (Experience), a full-width index of rows with a pointer-following logo plate (Projects), a two-column close on a flat sky-blue field (Contact).
- **Logos appear only for projects, and only on hover.** Experience has no logos (the old site used a React logo as a stand-in for two companies).
- **The section rail stays** (it was the old site's navigation), reworked: right edge, label then tick, sentence case. Desktop only.
- **Contact is unresolved.** The close lists the four profiles from the old site (GitHub, LinkedIn, Facebook, WhatsApp) with URL placeholders until the user decides how visitors should reach them.
- **Skill priority when skills disagree:** the user's direction, then Hallmark's Floor, then the rest. On record: the hero gradient and the drawn scene are the user's direction (taste-skill bans gradients; Hallmark 80 flags drawn scenes); hairlines between project, index and contact rows stay (Hallmark allows them; taste-skill bans them); the logo plate keeps its shadow because it floats.

## Tokens

- Source of truth: `design-system/tokens.json`. Every colour has a `use` note.
- Build: `node design-system/scripts/build-tokens.mjs` generates `src/styles/tokens.css` and `design-system/scripts/pen-variables.json`. **Pending: the script is not written yet.** For this pass the pen.dev variables were pushed with `SetVariables(payload, true)` from a scratch script that reads `tokens.json`; 63 variables, 0 mismatches. 25 AA pairings were checked and pass; the build script must re-check them and fail on a break.
- **Colour, light theme:** `paper`, `paper-2` (wells, hover), `ink`, `ink-2` (secondary text), `muted` (captions, tags; 4.5:1 on paper and paper-2, but not on `day-sky-top`, where `ink-2` is used instead), `rule` (decorative hairlines), `rule-strong` (tag outlines, hairlines on the sky-blue close), `accent`, `accent-hover`, `accent-ink`, `focus`, `focus-on-dark`, `disabled-fill`, `disabled-ink`.
- **Colour, hero sky:** `night-*`, `moon`, `star`, `cloud-night`, `tree-far-night`, `tree-near`; `deep-sky-*` (35%); `dawn-sky-*`, `cloud-dawn`, `tree-far-dawn` (70%); `day-sky-*`, `cloud-day`, `tree-far-day` (100%).
- **Type sizes (px):** display 112, display-mobile 60, section 64, statement 36, title 36, lede 22, body 18, small 15.
- **Space (px):** 2xs 4, xs 8, sm 12, md 16, lg 24, xl 32, 2xl 48, 3xl 64, 4xl 96, 5xl 128, 6xl 160; gutter 80 (1440), gutter-mobile 20.
- **Radius (px):** tag 4, control 6, plate 12. **Layout:** container 1280, control height 48.
- Motion tokens are in `tokens.json` under `motion` and listed in the Motion section below. They are not pen.dev variables.

## Motion

Built with `motion/react`. Only `transform` and `opacity` animate, plus the sky, which is four stacked gradient layers cross-faded by opacity (no colour interpolation needed). Native scroll and `position: sticky` only: no scroll hijacking, no wheel interception, no smooth-scroll library. Everything is visible with scripting off (the static state is the finished page; entrance hides apply only under a `.js` class).

### The signature move: night turns to day

The hero section is a 260svh track; the scene inside it is `position: sticky; top: 0; height: 100svh`. Progress `p` is `useScroll({ target: track, offset: ["start start", "end end"] }).scrollYProgress`, so the scrub runs over 160svh of scroll. Every track below is `useTransform(p, [...], [...])` with linear mapping (easing detaches the page from the thumb). Stills: `docs/designs/light/hero-desktop-1440-scroll-{000,035,070,100}-*.png`.

| Layer (back to front) | p 0 to 0.35 (night to deep blue) | p 0.35 to 0.7 (dawn) | p 0.7 to 1 (day) |
| --- | --- | --- | --- |
| Sky: night gradient (base, always 1) plus deep, dawn and day gradient layers | deep layer opacity 0 to 1 | dawn layer 0 to 1 | day layer 0 to 1 |
| Stars | opacity 1 to 0.3 | 0.3 to 0 by p 0.6 | 0 |
| Moon (behind the far trees) | translateY 0 to 140px | 140 to 620px by p 0.6: fully set behind the far tree line | stays hidden at +620 |
| Sun (behind the far trees) | hidden at +610px | hidden until p 0.6, when the moon has fully set; then translateY +610 to +458px at p 0.7 (just clearing the tree line) | +458 to 0 |
| Clouds: night, dawn and day copies | translateX drift 0 to 60px across the whole scrub (left cloud leftwards, others rightwards) | night copy fades out, dawn copy in | dawn copy out, day copy in (0.8 opacity) |
| Far pine line: night, dawn and day copies | translateY 0 to 16px across the whole scrub | night copy out, dawn copy in | dawn out, day in |
| Near trees, branch, owl (one group) | translateY 0 to 48px across the whole scrub | | |
| Owl lids (two discs and two closed-eye lines) | 0 | 0 | opacity 0 to 1 over p 0.82 to 0.9: the owl falls asleep |
| Hero text: a night-ink copy and an ink copy stacked (the ink copy `aria-hidden`) | night copy | crossfade over p 0.48 to 0.56 | ink copy |
| Nav and rail | night tone | switch to day tone at p 0.5 (class toggle, 160ms opacity crossfade, not scrubbed) | day tone |

- The moon and the sun never share the sky: the moon is fully behind the trees at p 0.6, and the sun starts rising only then, on a different x (the sun is 20px left of the moon's column). Their discs never touch.
- The text never moves; only its colour copy crossfades. The primary button does not change.
- At p 1 the pin releases and About scrolls up over the near trees onto paper.
- Mobile uses the same tracks on the portrait composition (`Hero · 390 · night 0%`). Its dawn, day and sun positions are not designed yet.

### Scroll score

Six acts, six device families, no family twice in a row, one peak.

| Section | Feeling | Device family | Trigger | Scroll distance | What moves |
| --- | --- | --- | --- | --- | --- |
| Hello (hero) | hush, then wonder, then ease | **scrub** with parallax planes (the peak) | pinned scrub | 160svh (the largest span on the page) | the signature move above |
| About | a plain voice | **kinetic** | on enter, once, at 30% visible | none (runs on time) | the statement's lines rise from a line mask, 24px, 640ms, 80ms stagger; then the path line scales Y 0 to 1 from the top |
| Skills | order, competence | **reveal** | on enter, once | none | each list row slides up out of an `overflow: clip` row mask (translateY 100% to 0), columns staggered 120ms, rows 40ms; the group titles fade in first; the "Also" rows reveal last, as one more column in the stagger |
| Experience | trust | **pin** (sticky diptych) | the index pane is sticky (`top: 120px`) while the entries scroll | about 4 x 560px | the accent tick translates to the active row (the entry whose middle crosses the viewport middle), 320ms ease-out; the active company goes to full ink, the others to `ink-2`; each entry fades from 0.3 to 1 with a 16px rise on enter |
| Projects | curiosity | **pointer** | hover with a fine pointer | none | the logo plate fades and scales in (0.96 to 1, 320ms), then follows the pointer horizontally with a lerp of 0.15 per frame, centred on the row vertically, clamped to the band between the right edge of the name's longest rendered line plus 24px and the description column minus 24px, so it never covers any text; where that band is narrower than the plate (long two-line names), the plate does not show and the row's fill and nudge carry the hover; the name nudges 8px right; the row fill turns `paper-2` (160ms) |
| Contact (close) | resolution | **parallax** | scroll-linked as the close enters | the last 30svh | the footer owl drops 40px onto its perch with opacity 0 to 1, so the page ends with the owl landing in daylight; "Back to the night sky" scrolls to the top, and the hero scrub plays back to night |

- The peak is the opening act; its own first third (night at rest) is the quiet before the turn.
- Page-load entrance (hero only): headline lines, then lede, then actions, rising 24px with opacity, 80ms stagger, 640ms. No other element carries both an entrance and a scroll effect.

### Motion tokens

| Token | Value | Use |
| --- | --- | --- |
| `duration.instant` | 0ms | focus rings |
| `duration.fast` | 160ms | hover fills, nav tone swap, row nudge |
| `duration.base` | 320ms | logo plate in and out, index tick |
| `duration.slow` | 640ms | entrances, kinetic lines |
| `easing.out` | cubic-bezier(0.16, 1, 0.3, 1) | entrances, hover |
| `easing.in-out` | cubic-bezier(0.65, 0, 0.35, 1) | the plate following the pointer |
| `easing.scrub` | linear | anything mapped to scroll |
| `distance.rise` / `nudge` | 24px / 8px | entrances / project name |
| `distance.moon-set` / `sun-rise` | 620px / 610px | hero (the moon is set by p 0.6; the sun rises over p 0.6 to 1) |
| `distance.parallax-far` / `parallax-near` | 16px / 48px | hero planes |
| `distance.cloud-drift` / `owl-land` | 60px / 40px | hero clouds / footer owl |
| `scroll.hero-track` | 260svh | hero section height |
| `scroll.stagger` | 80ms | kinetic lines, list rows |

### Reduced motion (`prefers-reduced-motion: reduce`)

| Effect | Reduced version |
| --- | --- |
| Night to day | No pin and no scrub: the hero is 100svh and shows the night still (owl awake). The page below is on paper as usual. Nav and rail switch to day tone when the hero leaves the viewport, with no crossfade. |
| Hero entrance | Content is there at load, no rise or fade. |
| About kinetic lines | The statement is shown whole; the path line is drawn. |
| Skills reveal | Lists, including the "Also" rows, shown whole. |
| Experience | The index stays sticky (layout, not motion); the tick jumps to the active row without travel; entries are at full opacity. |
| Projects plate | The plate appears instantly beside the name, fixed in place (no following, no scale); no name nudge; the hover fill stays (colour, not motion). |
| Footer owl | Already perched. |
| Back to the night sky | Jumps to the top instead of scrolling. |

## Components

All in the `Design system` frame (`KnaWC`) of `design-system.pen`.

| Component | Id | Variants and states | Notes |
| --- | --- | --- | --- |
| `Owl mark` | `Nt6CL` | one; fill overridden per use (`ink`, `night-ink`, `tree-near`) | traced path, evenodd, viewBox 0 0 408 715; same geometry as `assets/owl-mark.svg` |
| `Tag` | `dRxds` | one | not interactive; body face 15/500 `muted` text, 1px `rule-strong` outline, radius 4 |
| `Button` | `WUfCS` | kind `primary`, `link` x state `default`, `hover`, `focus`, `active`, `disabled` | 48px tall; primary is the accent fill with ink; link is underlined text (`night-ink` on the hero); focus is a 2px ring, offset 2px, instant (drawn as an outer stroke); disabled uses fill, ink, `not-allowed` cursor and the native attribute |
| `Rail item` | `MmB9F` | tone `day`, `night` x state `default`, `active`, `hover`, `focus` | label then a 3px tick; active tick is accent and taller; desktop only |
| `Section heading` | `DPWU5` | one | Besley 500 at `text-section`, ink, tracking -1.2 |
| `Logo plate` | `HV2ck` | one | 200 x 128, paper, 1px rule, radius 12, the one shadow on the page; image contained |
| `Project row` | `r1993` | state `default`, `hover`, `focus` | name column 560, description and tags beside it; hover fills `paper-2` and nudges the name; focus is a 2px ink ring; the whole row is one link |

Logo images in pen.dev use PNG copies in `design-system/assets/raster/` (pen.dev does not render SVG image fills). The site should use the original SVGs.

## Pages

- **`Page · Desktop` (`kVi2H`), 1440, light.** Hero (night, 0%), About, Skills, Experience, Projects (first row in its hover state with the logo plate), Contact and footer. Export: `docs/designs/light/home-desktop-1440.png`.
- **Skills (`PRx3o`).** The heading "What I build with" sits over three columns (Frontend, Backend, Tools): a group title in Besley 500 at `text-lede`, then one name per row (no rules). Below them is `Skill Group Also` (`R1b8U`), which replaced the old icon wall with text (user's list, 2026-12-08). Its title "Also" sits in column 1, and the list `Also List` (`lZPuc`) spans columns 2 and 3. That list has seven rows, also without rules, each a `text-small` `muted` label (120px) followed by the names in `text-body` `ink`, comma-separated:
  - Web: HTML, CSS, Next.js, Vite, Redux, React Query, tRPC, shadcn/ui, Lucide.
  - Languages: JavaScript, C#, Bash.
  - Mobile: React Native, Expo.
  - Data: SQLite, MSSQL.
  - Workflow: GitHub, npm, Swagger, Figma.
  - Platforms: Windows, Ubuntu.
  - Blockchain: Solidity, Hardhat, MetaMask, Ethereum.

  These are the 26 names from the user's list that aren't already in the three columns; each appears once. The section holds about 63 words. In the build, the columns and the "Also" block are each a `<ul>` (or a `<dl>` for "Also", label as `<dt>`), and the commas are plain text, not separators drawn as glyphs.
- **`Hero scroll keyframes` (`ZOT2z`).** `Hero · 0% night` (`ZD5Sr`), `Hero · 35% deep blue` (`KghJC`), `Hero · 70% dawn` (`PGGpc`), `Hero · 100% day` (`mfRVv`).
- **`Page · Mobile` (`QLaUj`).** `Hero · 390 · night 0%` (`HBMF3`): moon and owl in the top half, the text on the dark forest floor, a 44px menu button, 48px actions. Its own composition, not the desktop one shrunk.
- **Semantics for the build:** the hero headline is the page's `h1`; section headings are `h2`; company and project names are `h3`; the About statement is a `<p>` (36px is the ceiling for a statement paragraph); the hero owl, moon, trees and stars are decorative (`aria-hidden`); the nav owl sits inside the home link, which is labelled "Jerald, home".
- **Placeholders, clearly marked in the design:** experience dates (`[Dates to confirm]`), contact URLs (`[URL to confirm]`), the contact method note.
- **Copy proposed in this pass, pending the user's approval:** listed in the ui-designer report of 2026-12-04. Every change shortens or re-sets existing content; none adds a fact.
