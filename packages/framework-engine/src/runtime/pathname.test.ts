import { describe, expect, it } from 'vite-plus/test';

import { withoutTrailingSlash } from './pathname';

describe('withoutTrailingSlash', () => {
  it.each([
    ['/about/', '/about'],
    ['/ja/posts/%E3%81%82/', '/ja/posts/%E3%81%82'],
  ])('sends %s to %s', (pathname, canonical) => {
    expect(withoutTrailingSlash(pathname)).toBe(canonical);
  });

  it.each(['/', '/about', '/about/index.rsc'])(
    'leaves %s, which href spells the same',
    (pathname) => {
      expect(withoutTrailingSlash(pathname)).toBeNull();
    },
  );

  it.each(['//evil.test/', '/\\evil.test/', '/\t/evil.test/', '/a//', '//'])(
    'sends %j nowhere, since a browser may read what is left as another host',
    (pathname) => {
      expect(withoutTrailingSlash(pathname)).toBeNull();
    },
  );
});
