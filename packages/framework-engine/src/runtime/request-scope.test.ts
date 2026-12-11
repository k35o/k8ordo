import { describe, expect, it, vi } from 'vite-plus/test';

import {
  answer,
  cookies,
  inPhase,
  nonce,
  requestHeaders,
  responseHeaders,
  waitUntil,
  withRequest,
} from './request-scope';

const request = new Request('https://example.test/');

describe.each([
  ['responseHeaders()', responseHeaders],
  ['cookies()', cookies],
  ['requestHeaders()', requestHeaders],
])('%s', (name, api) => {
  it('refuses outside a request, naming where it belongs', () => {
    expect(() => api()).toThrow(
      `${name} needs a request — call it while one is answered: from a guard.ts, a route.ts, a Server Action, or a layout or page`,
    );
  });

  it.each(['guard', 'route', 'action'] as const)('works in a %s', (phase) => {
    withRequest(request, () => {
      inPhase(phase, () => {
        expect(() => api()).not.toThrow();
      });
    });
  });
});

describe.each([
  ['cookies()', cookies],
  ['requestHeaders()', requestHeaders],
])('%s while a page renders', (_name, api) => {
  it('reads the request, as a guard and a Server Action do', () => {
    withRequest(request, () => {
      expect(() => api()).not.toThrow();
    });
  });
});

describe('responseHeaders() while a page renders', () => {
  it('refuses, since a render does not answer the request', () => {
    withRequest(request, () => {
      expect(() => responseHeaders()).toThrow(
        'responseHeaders() belongs to what answers the request, and a page is a render — call it from a guard.ts, a route.ts or a Server Action',
      );
    });
  });
});

describe('responseHeaders()', () => {
  it('is what a guard writes to, for the answer to carry', () => {
    const answered = withRequest(request, () => {
      inPhase('guard', () => {
        responseHeaders().set('x-content-type-options', 'nosniff');
      });
      return answer(new Response('page', { headers: { 'x-page': '1' } }));
    });
    expect(answered.headers.get('x-content-type-options')).toBe('nosniff');
    expect(answered.headers.get('x-page')).toBe('1');
  });

  it.each(['set', 'append'] as const)(
    'refuses to %s the Content-Security-Policy, which the framework writes',
    (method) => {
      withRequest(request, () => {
        inPhase('guard', () => {
          expect(() =>
            responseHeaders()[method](
              'Content-Security-Policy',
              "script-src 'self'",
            ),
          ).toThrow(
            new TypeError(
              "responseHeaders(): the Content-Security-Policy is the framework's — add sources to it with framework({ csp }) in vite.config.ts",
            ),
          );
        });
      });
    },
  );
});

describe('cookies()', () => {
  const withCookie = new Request('https://example.test/', {
    headers: { cookie: 'visitor=k8o; theme=dark' },
  });

  it('reads what the request carried', () => {
    withRequest(withCookie, () => {
      inPhase('action', () => {
        expect(cookies().get('visitor')).toBe('k8o');
      });
    });
  });

  it('carries a write from a guard through to a Server Action in the same request', () => {
    withRequest(withCookie, () => {
      inPhase('guard', () => {
        cookies().set('visitor', 'someone');
      });
      inPhase('action', () => {
        expect(cookies().get('visitor')).toBe('someone');
      });
    });
  });

  it('hands the render the cookies as the guards and the action left them', () => {
    withRequest(withCookie, () => {
      inPhase('guard', () => {
        cookies().delete('theme');
      });
      inPhase('action', () => {
        cookies().set('visitor', 'someone');
      });
      expect(cookies().get('visitor')).toBe('someone');
      expect(cookies().has('theme')).toBe(false);
    });
  });

  it.each(['set', 'delete'] as const)(
    'refuses to %s one while a page renders, naming where it belongs',
    (method) => {
      withRequest(withCookie, () => {
        expect(() => cookies()[method]('visitor', '')).toThrow(
          `cookies().${method}: a page is a render, and a render does not write the response — ${method} the cookie "visitor" from a guard.ts, a route.ts or a Server Action`,
        );
      });
    },
  );

  it('says nothing on the answer for a write the render was refused', () => {
    const answered = withRequest(withCookie, () => {
      expect(() => cookies().set('visitor', 'someone')).toThrow(
        'cookies().set: a page is a render',
      );
      return answer(new Response(null));
    });
    expect(answered.headers.getSetCookie()).toStrictEqual([]);
  });

  it('says every write as a Set-Cookie on the answer', () => {
    const answered = withRequest(withCookie, () => {
      inPhase('action', () => {
        cookies().set('visitor', 'someone');
        cookies().delete('theme');
      });
      return answer(new Response(null));
    });
    expect(answered.headers.getSetCookie()).toStrictEqual([
      'visitor=someone; Path=/; HttpOnly; Secure; SameSite=Lax',
      'theme=; Path=/; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT; HttpOnly; Secure; SameSite=Lax',
    ]);
  });
});

describe('requestHeaders()', () => {
  it.each(['action', 'render'] as const)(
    'is the headers the request arrived with, in the %s',
    (phase) => {
      const asked = new Request('https://example.test/', {
        headers: { 'accept-language': 'ja' },
      });
      withRequest(asked, () => {
        inPhase(phase, () => {
          expect(requestHeaders().get('accept-language')).toBe('ja');
        });
      });
    },
  );
});

describe('answer()', () => {
  it('replaces a header the answer already carries with what was added', () => {
    const answered = withRequest(request, () => {
      inPhase('guard', () => {
        responseHeaders().set('cache-control', 'private');
      });
      return answer(
        new Response(null, { headers: { 'cache-control': 'public' } }),
      );
    });
    expect(answered.headers.get('cache-control')).toBe('private');
  });

  it('keeps every Set-Cookie, the answer’s and the added ones', () => {
    const answered = withRequest(request, () => {
      inPhase('guard', () => {
        responseHeaders().append('set-cookie', 'a=1');
        responseHeaders().append('set-cookie', 'b=2');
      });
      return answer(
        new Response(null, { headers: { 'set-cookie': 'page=1' } }),
      );
    });
    expect(answered.headers.getSetCookie()).toStrictEqual([
      'page=1',
      'a=1',
      'b=2',
    ]);
  });

  it('writes onto a response whose own headers cannot be written', async () => {
    const answered = await withRequest(request, async () => {
      inPhase('guard', () => {
        responseHeaders().set('x-guarded', 'yes');
      });
      await Promise.resolve();
      return answer(Response.redirect('https://example.test/login', 303));
    });
    expect(answered.status).toBe(303);
    expect(answered.headers.get('location')).toBe('https://example.test/login');
    expect(answered.headers.get('x-guarded')).toBe('yes');
  });

  it('hands back the answer itself when nothing was added', () => {
    const response = new Response('page');
    expect(withRequest(request, () => answer(response))).toBe(response);
  });

  it('keeps two requests in flight apart', async () => {
    const guarded = withRequest(request, async () => {
      inPhase('guard', () => {
        responseHeaders().set('x-who', 'first');
      });
      await new Promise((resolve) => {
        setTimeout(resolve, 5);
      });
      return answer(new Response(null));
    });
    const plain = withRequest(request, async () => {
      await Promise.resolve();
      return answer(new Response(null));
    });
    expect((await guarded).headers.get('x-who')).toBe('first');
    expect((await plain).headers.get('x-who')).toBeNull();
  });
});

describe('nonce()', () => {
  it('refuses outside a request, naming where it belongs', () => {
    expect(() => nonce()).toThrow(
      'nonce() needs a request — call it while one is answered',
    );
  });

  it.each(['guard', 'route', 'action', 'render'] as const)(
    'is the same one in a %s of the request',
    (phase) => {
      withRequest(request, () => {
        const signed = nonce();
        inPhase(phase, () => {
          expect(nonce()).toBe(signed);
        });
      });
    },
  );

  it('is 128 random bits in base64, which a CSP nonce-source accepts', () => {
    const signed = withRequest(request, nonce);
    expect(signed).toMatch(/^[A-Za-z0-9+/]{22}==$/u);
  });

  it('is new for every request', () => {
    const signed = new Set(
      Array.from({ length: 50 }, () => withRequest(request, nonce)),
    );
    expect(signed.size).toBe(50);
  });
});

describe('waitUntil()', () => {
  it('reports what it was handed failing even when it refuses the call, leaving no rejection unhandled', async () => {
    const logged = vi.spyOn(console, 'error').mockImplementation(() => {
      // 出したことは呼び出しで確かめる
    });
    const failure = new Error('the save failed');
    const work = Promise.reject(failure);

    expect(() => {
      waitUntil(work);
    }).toThrow('waitUntil() needs a request');
    // 付けた受け手が走るのを待つ。work は reject 済みなので 1 回の await で届く
    await Promise.allSettled([work]);
    await Promise.resolve();
    const { calls } = logged.mock;
    logged.mockRestore();

    expect(calls).toStrictEqual([
      ['k8ordo: what a refused waitUntil() was handed failed', failure],
    ]);
  });

  it('refuses outside a request, naming where it belongs', () => {
    expect(() => {
      waitUntil(Promise.resolve());
    }).toThrow('waitUntil() needs a request — call it while one is answered');
  });

  it.each(['guard', 'route', 'action', 'render'] as const)(
    'hands the host one promise in a %s of the request',
    (phase) => {
      const held: Array<Promise<unknown>> = [];
      withRequest(
        request,
        () => {
          inPhase(phase, () => {
            waitUntil(Promise.resolve('done'));
          });
        },
        {
          waitUntil: (promise) => {
            held.push(promise);
          },
        },
      );
      expect(held).toHaveLength(1);
    },
  );

  it('calls the host as its own method, as a Worker’s ctx has to be', () => {
    const host = {
      held: 0,
      waitUntil(this: { held: number }): void {
        this.held += 1;
      },
    };
    withRequest(
      request,
      () => {
        waitUntil(Promise.resolve());
      },
      host,
    );
    expect(host.held).toBe(1);
  });
});
