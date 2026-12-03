# Design exports

PNG exports of the frames in `design-system/design-system.pen`, for agents that can't open `.pen` files. Exported at scale 1 on 2026-12-04; the desktop page, the four keyframes and the design-system image were re-exported the same day after an overlap fix pass. The design notes, motion spec and component list are in `design-system/claude.md`.

Status: initial design, awaiting the user's review. Light theme only. Dark mode, tablet and the rest of the mobile page are not designed yet.

## light/

| File | Frame (id) | Page | Width | What it shows |
| --- | --- | --- | --- | --- |
| `light/home-desktop-1440.png` | `Page · Desktop` (`kVi2H`) | Home, full page | 1440 | Hero at night (scroll 0%), About, Skills, Experience, Projects (first row in its hover state with the logo plate), Contact and footer |
| `light/hero-desktop-1440-scroll-000-night.png` | `Hero · 0% night` (`ZD5Sr`) | Home, hero | 1440 | Hero scrub keyframe at progress 0: night, owl awake |
| `light/hero-desktop-1440-scroll-035-deep-blue.png` | `Hero · 35% deep blue` (`KghJC`) | Home, hero | 1440 | Keyframe at 0.35: stars fading, moon lower |
| `light/hero-desktop-1440-scroll-070-dawn.png` | `Hero · 70% dawn` (`PGGpc`) | Home, hero | 1440 | Keyframe at 0.7: dawn sky, the moon already set behind the trees, the sun clearing the tree line, text and nav in day tone |
| `light/hero-desktop-1440-scroll-100-day.png` | `Hero · 100% day` (`mfRVv`) | Home, hero | 1440 | Keyframe at 1: day sky, sun up, moon gone, owl asleep |
| `light/hero-mobile-390-night.png` | `Hero · 390 · night 0%` (`HBMF3`) | Home, hero | 390 | Mobile hero composition at night |
| `light/design-system.png` | `Design system` (`KnaWC`) | Design system | n/a | Colour swatches, type specimen, components and their states |

The keyframes are stills of one continuous scroll scrub. Positions between them, and the parallax offsets, are in the Motion section of `design-system/claude.md`.
