# Design exports

PNG exports of the frames in `design-system/design-system.pen`, for agents that can't open `.pen` files. Exported at scale 1; every image was re-exported on 2026-12-08 after the hero was restyled to an atmospheric forest (filenames kept; the 035, 070 and 100 names predate the new frame names). The design notes, motion spec and component list are in `design-system/claude.md`.

Status: initial design, awaiting the user's review. Light theme only. Dark mode, tablet and the rest of the mobile page are not designed yet.

## light/

| File | Frame (id) | Page | Width | What it shows |
| --- | --- | --- | --- | --- |
| `light/home-desktop-1440.png` | `Page · Desktop` (`kVi2H`) | Home, full page | 1440 | Hero at night (scroll 0%, atmospheric forest), About, Skills, Experience, Projects (first row in its hover state with the logo plate), Contact and footer |
| `light/hero-desktop-1440-scroll-000-night.png` | `Hero · 0% night` (`ZD5Sr`) | Home, hero | 1440 | Keyframe at 0: deep night, misty pines, moon glowing behind the owl, owl awake |
| `light/hero-desktop-1440-scroll-035-deep-blue.png` | `Hero · 35% fog` (`KghJC`) | Home, hero | 1440 | Keyframe at 0.35: the fog thickens, far pines fade, the moon starts to set |
| `light/hero-desktop-1440-scroll-070-dawn.png` | `Hero · 70% pre-dawn` (`PGGpc`) | Home, hero | 1440 | Keyframe at 0.7: moon set, cool grey-blue sky warming at the horizon, fog lifting, text and nav in day tone |
| `light/hero-desktop-1440-scroll-100-day.png` | `Hero · 100% misty dawn` (`mfRVv`) | Home, hero | 1440 | Keyframe at 1: pale misty dawn, warm glow behind the fog, the bottom fades to paper, owl asleep |
| `light/hero-mobile-390-night.png` | `Hero · 390 · night 0%` (`HBMF3`) | Home, hero | 390 | Mobile hero at night: moon and owl top, misty pines, text on the forest floor |
| `light/design-system.png` | `Design system` (`KnaWC`) | Design system | n/a | Colour swatches, type specimen, components and their states |

The keyframes are stills of one continuous scroll scrub. Positions between them, and the parallax offsets, are in the Motion section of `design-system/claude.md`.
