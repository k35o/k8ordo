import { describe, expect, it } from 'vite-plus/test';

import { DOCUMENT_HAND_OVER, routerIntercepts } from './navigation';
import type { NavigationFacts } from './navigation';

const facts = (overrides: Partial<NavigationFacts> = {}): NavigationFacts => ({
  canIntercept: true,
  hashChange: false,
  downloadRequest: null,
  navigationType: 'push',
  formData: null,
  info: undefined,
  destination: { sameDocument: false },
  ...overrides,
});

describe('routerIntercepts', () => {
  it('takes an ordinary same-origin navigation', () => {
    expect(routerIntercepts(facts())).toBe(true);
    expect(routerIntercepts(facts({ navigationType: 'traverse' }))).toBe(true);
    expect(routerIntercepts(facts({ navigationType: 'replace' }))).toBe(true);
  });

  it('leaves a reload to the browser', () => {
    // 握り潰すと F5 が何も起こさないページになる
    expect(routerIntercepts(facts({ navigationType: 'reload' }))).toBe(false);
  });

  it('leaves a form submission to the server', () => {
    // クライアントで描き直せば POST の本文は捨てられる
    expect(routerIntercepts(facts({ formData: new FormData() }))).toBe(false);
  });

  it('leaves what the platform says it cannot have', () => {
    expect(routerIntercepts(facts({ canIntercept: false }))).toBe(false);
    expect(routerIntercepts(facts({ downloadRequest: '' }))).toBe(false);
  });

  it('leaves a move within the document to a fragment to the browser', () => {
    expect(
      routerIntercepts(
        facts({ hashChange: true, destination: { sameDocument: true } }),
      ),
    ).toBe(false);
  });

  it('takes a move that drops the fragment, which WebKit announces as a hash change that loads a document', () => {
    expect(
      routerIntercepts(
        facts({ hashChange: true, destination: { sameDocument: false } }),
      ),
    ).toBe(true);
  });

  it('leaves a navigation the router handed to the browser, so it loads the document', () => {
    expect(routerIntercepts(facts({ info: DOCUMENT_HAND_OVER }))).toBe(false);
    expect(routerIntercepts(facts({ info: 'from the application' }))).toBe(
      true,
    );
  });
});
