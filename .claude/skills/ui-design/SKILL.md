---
name: ui-design
description: |
  Building front-end UI with the @k8ordo/ui design system.
  Minimal design built on soft spacing and quiet refinement.

  Use when:
  - Writing React components or pages with @k8ordo/ui
  - Implementing UI for k8o's web sites
  - A minimal, internally consistent interface is called for

  Characteristics: teal/cyan palette (OKLCH), restrained animation, generous
  spacing, soft radii, tuned for Japanese typography
---

# @k8ordo/ui Design Skill

The design itself lives in the `docs/` the library ships on npm — that is the
single source of truth. This skill bridges to it and adds only the rules under
"What this skill adds".

## Steps

1. **Read first**: `packages/ui/docs/GUIDE.md`
   (outside this repository: `node_modules/@k8ordo/ui/docs/GUIDE.md`)
2. From the "Reference" list at the end of GUIDE.md, follow **only what the
   task actually needs**. Token values, component props, and generative UI all
   live there.
3. When unsure, check the work against "Anti-patterns: avoiding AI slop" in
   `references/design.md`.

## What this skill adds

- **Look for an existing component first**: before hand-rolling a `div`, search
  the catalog in `references/components.md`. Never conclude a component is
  missing without reading that list.
- **Never write raw values**: colors, spacing, radii, and font weights all go
  through the semantic tokens (`var(--color-fg-mute)`,
  `calc(var(--spacing) * 6)`). Raw values and the palette (`--teal-500`) are
  out; `better-css-modules check` reports them in CSS Modules.
- **Verify in Storybook**: in this repository, look up props and usage with the
  Storybook CLI, as the Storybook section of the root `CLAUDE.md` describes. Do
  not write props from memory.
