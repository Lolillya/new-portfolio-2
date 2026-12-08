# Copy: every text node in the designs

> Written by ui-designer on 2026-12-09 (plan task P2) from `design-system/design-system.pen`: `Page · Desktop` (`kVi2H`), `Home · 390` (`M3jLsy`), `Menu · 390 · open` (`Ktmxn`), `Nav · 390 · over content` (`uF9lU`) and the new `Desktop · after the hero` (`iAymD`). The text is copied character for character from the nodes, not from the PNGs.
> `src/content/constants.json` is filled from this file. Placeholders (`[...]`) are kept exactly as drawn. Nothing here is new copy except the labels marked **proposed** under "Labels for assistive tech".

**Conventions**

- Text in a code span is the node's exact content. Apostrophes are the typographic `’` (U+2019) wherever they appear: `I’m`, `CHED’s`, `client’s`.
- `⏎` marks a hard line break inside one text node. There is only one, in the headline.
- **Same at both widths** unless a line says **Desktop only**, **Mobile only** or **Differs**. Size and weight changes between widths are layout, not copy, and are not listed.
- Comma-separated lists (skill names in "Also", project stacks) are drawn as one text node. The content model stores them as arrays and joins them with `", "`. The items are listed in drawn order.

## Owner and nav

| Key | Text | Notes |
| --- | --- | --- |
| owner.name (wordmark) | `Jerald` | nav at both widths, and in the menu sheet's bar |
| nav CV link label | `CV` | **Differs:** the desktop nav draws `CV` alone. The mobile menu draws `CV` then `[CV link to confirm]`. See "Mismatches" |
| cv.href | `[CV link to confirm]` | placeholder, drawn in the menu and in Contact |

## Sections (rail and menu labels, page order)

| id | Label |
| --- | --- |
| hello | `Hello` |
| about | `About` |
| skills | `Skills` |
| experience | `Experience` |
| projects | `Projects` |
| contact | `Contact` |

- **Desktop rail:** all six, since P4 (2026-12-09). Contact was added to the rail; before that, the desktop rail had five.
- **Mobile menu:** the same six labels, then a rule, then the CV link.

## Hero

| Key | Text |
| --- | --- |
| hero.headline | `Hello.` ⏎ `I’m Jerald.` (two lines: `["Hello.", "I’m Jerald."]`) |
| hero.lede | `Software engineer building web and native apps with React, Flutter, Node.js and .NET.` |
| hero.actions.primary | `See projects` → `#projects` |
| hero.actions.secondary | `Get in touch` → `#contact` |

## About

| Key | Text |
| --- | --- |
| about.statement | `I build web applications end to end, from design to deployment: React on the front, Node.js and .NET (C#) behind it, REST APIs between.` |
| about.path | `["Web developer", "Software engineer"]` |

- **Differs (order only):** on desktop the path is a column to the left of the statement, "Web developer" above "Software engineer". On mobile it comes under the statement as a sign-off, "Web developer", a 32px line, then "Software engineer". The words are the same.
- The section has no visible heading. The visually hidden `h2` is `About` (architecture §1).

## Skills

**skills.heading:** `What I build with`

| Column title | Items, in order |
| --- | --- |
| `Frontend` | `React`, `React Native`, `Flutter`, `TypeScript`, `Tailwind CSS` |
| `Backend` | `.NET Core`, `TypeScript`, `MySQL`, `PostgreSQL`, `GraphQL`, `Node.js` |
| `Tools` | `Docker`, `VS Code`, `Neovim`, `Postman`, `Git`, `MS Azure` |

- TypeScript is in both Frontend and Backend on purpose (user decision, 2026-12-09).
- **Mobile:** each group is two columns, filled column first (Frontend: React, React Native, Flutter | TypeScript, Tailwind CSS). The order of the list is the same.

**skills.also.title:** `Also`

| Label | Names (one text node each, as drawn) |
| --- | --- |
| `Web` | `HTML, CSS, Next.js, Vite, Redux, React Query, tRPC, shadcn/ui, Lucide` |
| `Languages` | `JavaScript, C#, Bash` |
| `Mobile` | `Expo` |
| `Data` | `SQLite, MSSQL` |
| `Workflow` | `GitHub, npm, Swagger, Figma` |
| `Platforms` | `Windows, Ubuntu` |
| `Blockchain` | `Solidity, Hardhat, MetaMask, Ethereum` |

- **Differs (layout only):** desktop puts each label left of its names; mobile puts the label above them.

## Experience

**experience.heading:** `Experience`

Every entry's dates are the placeholder `[Dates to confirm]`.

| # | Company (`h3`) | Role | Description | Tags, in order |
| --- | --- | --- | --- | --- |
| 1 | `CHED` | `Frontend developer` | `Built a responsive event website in React (Vite), Tailwind CSS and GSAP from Figma mockups, serving hundreds of concurrent users.` | `Vite React`, `Javascript`, `TypeScript`, `HTML`, `CSS`, `Tailwind CSS`, `GSAP`, `ShadCN` |
| 2 | `Contractual developer` | `Software engineer` | `Shipped a full-stack inventory platform with role-based access that replaced a client’s manual tracking, with REST APIs for products, users and transactions.` | `React`, `.NET`, `C#`, `MySQL`, `Docker` |
| 3 | `Hafstaff` | `Shopify developer` | `Extended Shopify storefronts with Liquid, GraphQL and Shopify CLI to improve page loads and checkout, and built reusable components from Figma.` | `Liquid Shopify`, `HTML`, `CSS`, `Javascript`, `TypeScript` |
| 4 | `Cloudnode` | `Backend game developer` | `Built Node.js and TypeScript services and REST APIs for gameplay loops and Ethereum smart-contract interactions, and fixed game-state bottlenecks.` | `Nest.js`, `TypeScript`, `Prisma ORM`, `Postman`, `Docker`, `PostgreSQL`, `Vitest` |

- **Desktop only:** the sticky index pane repeats each company and role (`CHED` / `Frontend developer`, and so on). It is `aria-hidden`, so it adds no copy to the content model.
- **Mobile only:** the four position ticks in each sticky head carry no text.

## Projects

**projects.heading:** `Projects`

| # | Name (`h3`) | Description | Stack (one text node, as drawn) | Logo |
| --- | --- | --- | --- | --- |
| 1 | `Chedx Website` | `Event website for CHEDx 2.0, CHED’s national IT education summit.` | `Vite React, Tailwind CSS, TypeScript, ShadCN, GSAP` | `chedx` |
| 2 | `Prison Coin` | `A permissioned blockchain currency for correctional facilities: secure, accountable, transparent.` | `Vite React, Tailwind CSS, TypeScript, .Net Core, C#, Ganache, Solidity, Hardhat, Docker` | none (`null`) |
| 3 | `Multimodal Banana Panama Disease Detection System` | `Detects Panama disease in banana plants with IoT sensors and image classification.` | `Vite React, React Native, Tailwind CSS, Nativewind CSS, TypeScript, .Net Core, C#, Google Maps API, Python, Docker, Raspberry Pi 4` | `infectino` (P4) |
| 4 | `Prince Educational Supplies Inventory System` | `Replaced manual processes with invoice tracking, supplier stock levels and analytics.` | `Next.js, Tailwind CSS, TypeScript, PostgreSQL, Prisma ORM` | `prince` |
| 5 | `Closeout Connection` | `Shopify Liquid store for a New York luxury homeware retailer.` | `HTML, CSS, Javascript, Liquid Shopify` | `closeout-connection` |
| 6 | `PopStop E-Commerce Website` | `Shopify Liquid store for a New Zealand pop culture collectibles shop.` | `HTML, CSS, Javascript, Liquid Shopify` | `popstop` |
| 7 | `PeelHealth` | `Flutter app that detects banana diseases with YOLO, built front to back.` | `Flutter, Dart, SQLite, Yolo, Ultralitycs, Machine Learning` | `peelhealth` |

- The Logo column is not drawn text; it is the pairing recorded in `design-system/claude.md` (P4). Logos show only in the desktop hover plate, never on mobile.

## Contact

| Key | Text |
| --- | --- |
| contact.heading | `Get in touch` |
| contact.note | `[Placeholder] How visitors should reach you is still to confirm. Until then, these are the profiles linked from the current site.` |

| Row label | Shown beside it (href placeholder) |
| --- | --- |
| `GitHub` | `[URL to confirm]` |
| `LinkedIn` | `[URL to confirm]` |
| `Facebook` | `[URL to confirm]` |
| `WhatsApp` | `[URL to confirm]` |
| `Download CV` | `[CV link to confirm]` (this is `cv`, shared with the nav and the menu) |

## Footer

| Key | Text |
| --- | --- |
| footer.copyright | `© 2026 ir1ya` |
| footer.backToTop | `Back to the night sky` |

## Labels for assistive tech

Named in the spec (`design-system/claude.md`, `docs/architecture.md`):

| Where | Label |
| --- | --- |
| home link (nav owl and wordmark) | `Jerald, home` (`owner.homeLabel`) |
| menu sheet (`<dialog>`, `aria-modal`) | `Menu` |
| About's visually hidden `h2` | `About` |
| hero scene, owl, moon, fog, pines, stars, grain; skill icons; Experience index pane and ticks; the hero's day-tone text copy | none: `aria-hidden` (decorative or duplicate) |

**Proposed** (the design draws these controls but names no label; frontend-dev uses these unless the lead says otherwise):

| Where | Proposed label |
| --- | --- |
| mobile menu button (Lucide `menu` icon) | `Menu`, with `aria-expanded` and `aria-controls` on the dialog |
| close button in the menu sheet (Lucide `x` icon) | `Close menu` |
| the desktop rail's `<nav>` | `Sections` (the bar's `<nav>`, if it is one, gets `Main`) |
| project logo in the hover plate | `alt=""`: the project name beside it is the text, and the plate only shows on hover |

## Mismatches and likely typos (reported, not changed)

Nothing below was changed in the design. Each one needs the user's call.

1. **The CV link in the desktop nav** draws `CV` with no placeholder, but the mobile menu draws `CV` `[CV link to confirm]`. Built through `ContentLink`, the desktop nav will show the placeholder too until the real link arrives. That is the honest behaviour, and the design should follow it.
2. **The copyright reads `© 2026 ir1ya`,** not `Jerald`. It looks like a handle carried over from the old site. Confirm it is the name the owner wants in the footer.
3. **`Javascript` and `JavaScript`:** the CHED and Hafstaff tags and the Closeout and PopStop stacks spell it `Javascript`, while the "Also" row spells it `JavaScript`.
4. **`.Net Core` and `.NET Core`:** the Prison Coin and Multimodal stacks use `.Net Core`; Skills uses `.NET Core`.
5. **`Yolo` and `YOLO`:** the PeelHealth stack says `Yolo`; its description says `YOLO`.
6. **`Ultralitycs`:** the library is spelled `Ultralytics`. CLAUDE.md records that the user confirmed this spelling (2026-12-09). Worth one more look, because it's a real product name.
7. **`ShadCN` and `shadcn/ui`:** a CHED tag and the Chedx stack say `ShadCN`; the "Also" row says `shadcn/ui`.
8. **`Chedx Website` and `CHEDx 2.0`:** the project name and its own description case the name differently.
9. **Smaller product names:** `Nativewind CSS` (the product is NativeWind), `Nest.js` (officially NestJS).
10. **Desktop and mobile copy match everywhere else.** The differences between widths are layout only: the About path's position, the Skills column order, and the "Also" label placement.
