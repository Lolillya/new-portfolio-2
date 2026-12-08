# Design exports

PNG exports of the frames in `design-system/design-system.pen`, for agents that can't open `.pen` files. Exported at scale 1. Every image was re-exported on 2026-12-08 after the hero was restyled to an atmospheric forest (filenames kept; the 035, 070 and 100 desktop names predate the new frame names). On 2026-12-09 (mobile pass B) the mobile files were added, and the desktop page, the 70% and 100% desktop keyframes and the design system sheet were re-exported. The desktop page and the design system sheet were exported again after pass C (tighter Experience and Projects). On 2026-12-09 (build prep, P4) the desktop page, the four desktop keyframes and the 100% mobile keyframe were re-exported, because the rail gained Contact and moved up 40px, and the three "after the hero" files were added. Later on 2026-12-09 (copy pass) the desktop page, the mobile page and the two rail files were re-exported after product names were respelled (`JavaScript`, `.NET Core`, `shadcn/ui` and others, listed in `COPY.md`); the mobile page grew 23px because the CHEDx stack line now wraps to two lines. The design notes, motion spec and component list are in `design-system/claude.md`; every text string is in `COPY.md`.

Status: desktop and mobile designed, light theme only; mobile awaiting the user's review. Dark mode is after the MVP; tablet is adapted in the build, not drawn.

## light/

| File | Frame (id) | Page | Width | What it shows |
| --- | --- | --- | --- | --- |
| `light/home-desktop-1440.png` | `Page · Desktop` (`kVi2H`) | Home, full page | 1440 | Hero at night (scroll 0%, atmospheric forest; the rail has six items, Contact last), About, Skills, Experience, Projects (first row in its hover state with the logo plate; each stack as one plain line), Contact and footer. Experience entries fit their content (pass C, 2026-12-09) |
| `light/hero-desktop-1440-scroll-000-night.png` | `Hero · 0% night` (`ZD5Sr`) | Home, hero | 1440 | Keyframe at 0: deep night, misty pines, moon glowing behind the owl, owl awake |
| `light/hero-desktop-1440-scroll-035-deep-blue.png` | `Hero · 35% fog` (`KghJC`) | Home, hero | 1440 | Keyframe at 0.35: the fog thickens, far pines fade, the moon starts to set |
| `light/hero-desktop-1440-scroll-070-dawn.png` | `Hero · 70% pre-dawn` (`PGGpc`) | Home, hero | 1440 | Keyframe at 0.7: moon set, cool grey-blue sky warming at the horizon, fog lifting, the branch's right end dissolving into the edge fog, text and nav in day tone |
| `light/hero-desktop-1440-scroll-100-day.png` | `Hero · 100% misty dawn` (`mfRVv`) | Home, hero | 1440 | Keyframe at 1: pale misty dawn, warm glow behind the fog, the bottom fades to paper, owl asleep |
| `light/home-mobile-390.png` | `Home · 390` (`M3jLsy`) | Home, full page | 390 | Hero at night, About, Skills, Experience (sticky entry heads), Projects (no logos, stack as a text line), Contact and footer |
| `light/hero-mobile-390-night.png` | `Hero · 390 · night 0%` (`HBMF3`) | Home, hero | 390 | Keyframe at 0: moon and owl top, misty pines, text on the forest floor in night tone |
| `light/hero-mobile-390-035-fog.png` | `Hero · 390 · fog 35%` (`iiTWJ`) | Home, hero | 390 | Keyframe at 0.35: fog thicker, far pines fading, the moon lower behind the owl |
| `light/hero-mobile-390-070-predawn.png` | `Hero · 390 · pre-dawn 70%` (`bzJL4`) | Home, hero | 390 | Keyframe at 0.7: moon set, pre-dawn sky, the forest floor faded to paper under the text, text and nav in day tone |
| `light/hero-mobile-390-100-dawn.png` | `Hero · 390 · misty dawn 100%` (`UUaTS`) | Home, hero | 390 | Keyframe at 1: misty dawn with the warm glow, owl asleep |
| `light/menu-mobile-390-open.png` | `Menu · 390 · open` (`Ktmxn`) | Menu | 390 | The open menu sheet: close button where the menu button was, six section links (Hello current), the CV link |
| `light/nav-desktop-1440-scrolled.png` | `Nav · 1440 · over content` (`FwrpA`) | Nav bar | 1440 | The fixed desktop nav bar after the hero (P4): 72 tall, paper fill, bottom hairline, brand at the left gutter, the CV link in day tone at the right gutter |
| `light/rail-desktop-1440-over-content.png` | `Rail · 1440 · over content` (`CAYQJ`) | Rail, past the hero | 1440 | The compact rail over Projects (P4): ticks only, in the right gutter, Projects active (the long `ink` tick); the labels are present but transparent |
| `light/rail-desktop-1440-over-content-expanded.png` | `Rail · 1440 · over content · expanded` (`ELDNY`) | Rail, past the hero | 1440 | The same rail on hover or keyboard focus: a paper panel with the six labels, Projects active, Contact focused; the ticks don't move |
| `light/nav-mobile-390-scrolled.png` | `Nav · 390 · over content` (`uF9lU`) | Nav bar | 390 | The fixed mobile nav bar after the hero: paper fill, bottom hairline, menu button in day tone |
| `light/design-system.png` | `Design system` (`KnaWC`) | Design system | n/a | Colour swatches, type specimen, components and their states, including `Menu link`, `Icon button` and the mobile `Project row` |

The keyframes are stills of one continuous scroll scrub. Positions between them, and the parallax offsets, are in the Motion section of `design-system/claude.md`.
