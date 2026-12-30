import { describe, expect, it } from 'vite-plus/test';

import { routeRefusals } from './static-refusals';

const inRoutes = (file: string): string => `src/routes/${file}`;

describe('what static mode refuses of route files', () => {
  it('names one file under every rule it breaks, as vite dev asks of it', () => {
    const refusals = routeRefusals(
      new Map([['files/[...path]/route.ts', new Set(['POST', '*'])]]),
      inRoutes,
    );

    expect(refusals).toStrictEqual([
      expect.stringContaining('\n  src/routes/files/[...path]\n'),
      expect.stringContaining(
        '\n  src/routes/files/[...path]/route.ts (POST)\n',
      ),
      expect.stringContaining('export * names none of them'),
    ]);
  });

  it('names every file that breaks a rule in that rule’s one refusal, as the build asks', () => {
    const refusals = routeRefusals(
      new Map([
        ['guard.ts', new Set<string>()],
        ['admin/guard.ts', new Set<string>()],
        ['page.tsx', new Set(['default', 'search'])],
      ]),
      inRoutes,
    );

    expect(refusals).toStrictEqual([
      expect.stringContaining(
        '\n  src/routes/guard.ts\n  src/routes/admin/guard.ts\n',
      ),
      expect.stringContaining('\n  src/routes/page.tsx\n'),
    ]);
  });

  it('refuses nothing of a page and a GET', () => {
    expect(
      routeRefusals(
        new Map([
          ['page.tsx', new Set(['default'])],
          ['feed.xml/route.ts', new Set(['GET'])],
        ]),
        inRoutes,
      ),
    ).toStrictEqual([]);
  });
});
