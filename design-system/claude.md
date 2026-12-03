# Design system: notes for Claude Code

> This file holds the portfolio's design system: design decisions, tokens, color roles, type, components and page notes. Keep it up to date when design decisions change.
> The general project guide is `.claude/CLAUDE.md`. Every learning, including pen.dev gotchas, goes in `.claude/learnings.md` with its template, not here.

## Design decisions

None yet. Phase 2 fills this in.

## Tokens

- Source of truth: `design-system/tokens.json`.
- Build: `node design-system/scripts/build-tokens.mjs` generates `src/styles/tokens.css` and `design-system/scripts/pen-variables.json`.

## Motion

The scroll effects are designed here, because pen.dev frames are static. ui-designer owns this section; frontend-dev builds exactly what it says.

- **Scroll score:** for each section, what moves, what triggers it (on enter, scrubbed by scroll, or pinned) and over what scroll distance.
- **Signature move:** the one effect the site is remembered by.
- **Motion tokens:** durations, easings, distances.
- **Reduced motion:** the `prefers-reduced-motion: reduce` version of every effect.

None yet. Phase 3 fills this in.

## Components

None yet.

## Pages

None yet.
