# @k8ordo/effects

Hooks that keep a React component in step with the systems outside React, without writing `useEffect`.

Each hook names the system it talks to: the network, fullscreen, the page's scroll, `window` and `document` events, other tabs, the clock, a server asked again, and values that load in the browser. A value hook reads its server value while hydrating, so hydration never mismatches, and every callback is the latest render's, so there is no dependency list to keep.

Like every [k8ordo](https://ordo.k8o.me) package it assumes React 19 and Server Components, uses only what has reached Baseline newly available, and ships no polyfills.

- Documentation: https://ordo.k8o.me/effects
- Reference: [docs/GUIDE.md](docs/GUIDE.md), shipped inside this package

## Installation

```bash
pnpm add @k8ordo/effects
```

## Peer Dependencies

<!-- peers -->

| Package        | Version | Required | Needed for                                        |
| -------------- | ------- | -------- | ------------------------------------------------- |
| `react`        | ≥19.3.0 | yes      | the hooks                                         |
| `react-dom`    | ≥19.3.0 | yes      | `browser()`, which keeps resources off the server |
| `typescript`   | ≥7.0.0  | optional | the shipped type declarations                     |
| `@types/react` | ≥19.3.0 | optional | the shipped type declarations                     |

<!-- /peers -->

## Quick Start

```tsx
'use client';

import { useOnline, useWindowEvent } from '@k8ordo/effects';
import { useState } from 'react';

export function Slides({ slides }: { slides: string[] }) {
  const [index, setIndex] = useState(0);
  const online = useOnline();
  useWindowEvent('keydown', (event) => {
    if (event.key === 'ArrowRight')
      setIndex(Math.min(index + 1, slides.length - 1));
    if (event.key === 'ArrowLeft') setIndex(Math.max(index - 1, 0));
  });
  return (
    <section>
      {online ? null : <p>You are offline.</p>}
      <p>{slides[index]}</p>
    </section>
  );
}
```

## AI Agent Documentation

The docs ship inside the package, so an agent reads the version you installed. Point your agent at them from your project's `CLAUDE.md` or `AGENTS.md`:

```markdown
Use `@k8ordo/effects` instead of writing `useEffect` to follow the browser,
other tabs or the clock. Before adding such a hook, read
`node_modules/@k8ordo/effects/docs/GUIDE.md`.
```

| What                 | Where                                          |
| -------------------- | ---------------------------------------------- |
| Guide (entry point)  | `node_modules/@k8ordo/effects/docs/GUIDE.md`   |
| Docs index for LLMs  | `docs/llms.txt` · https://ordo.k8o.me/llms.txt |
| Reference on the web | https://ordo.k8o.me/effects/reference          |

## License

MIT License - see [LICENSE](https://github.com/k35o/k8ordo/blob/main/LICENSE) for details.
