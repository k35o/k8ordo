import { Writable } from 'node:stream';

import { renderToPipeableStream } from '@vitejs/plugin-rsc/vendor/react-server-dom/server.node';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vite-plus/test';

const root = vi.hoisted(() => ({
  segment: true,
  locale: 'en' as unknown,
}));

vi.mock('next/root-params', () => ({
  get locale() {
    return root.segment ? () => Promise.resolve(root.locale) : undefined;
  },
}));
vi.mock('next/navigation', () => ({
  notFound: () => {
    throw new Error('NEXT_NOT_FOUND');
  },
}));
// バンドラは 'use client' のモジュールを RSC で評価せず、参照に置き換える。
// ここにはバンドラが無いので、同じ置き換えを手で書く
vi.mock('../../../contracts/dist/tree-pathname.mjs', () => ({
  TreePathname: null,
}));
vi.mock('../../../contracts/dist/request-seed-context.mjs', () => ({
  RequestSeedContext: null,
}));
vi.mock('./client', () => ({
  LocaleScope: ({
    locale,
    children,
  }: {
    locale: string;
    children: ReactNode;
  }) => <div data-locale={locale}>{children}</div>,
}));

const { defineLocales } = await import('../locales');
const { text } = await import('../text');
const { LocaleProvider, accept } = await import('./server');

const locales = defineLocales({
  locales: {
    ja: { timeZone: 'Asia/Tokyo', dir: 'ltr' },
    en: { timeZone: 'UTC', dir: 'ltr' },
  },
});
const home = () => text({ ja: 'ホーム', en: 'Home' });

const later = (): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, 1);
  });

const render = (
  node: ReactNode,
): Promise<{ payload: string; errors: unknown[] }> =>
  new Promise((resolve) => {
    const errors: unknown[] = [];
    let payload = '';
    const sink = new Writable({
      write(chunk, _encoding, done) {
        payload += String(chunk);
        done();
      },
      final(done) {
        resolve({ payload, errors });
        done();
      },
    });
    renderToPipeableStream(
      node,
      {},
      {
        onError: (error) => {
          errors.push(error);
        },
      },
    ).pipe(sink);
  });

const at = (locale: unknown, segment = true): void => {
  root.locale = locale;
  root.segment = segment;
};

describe('a synchronous Server Component', () => {
  it.each([
    ['en', 'Home'],
    ['ja', 'ホーム'],
  ])(
    'renders its text in the root layout’s [locale] (%s) with nothing written',
    async (locale, expected) => {
      at(locale);
      function Page() {
        return <h1>{home()}</h1>;
      }
      const { payload, errors } = await render(<Page />);
      expect(errors).toStrictEqual([]);
      expect(payload).toContain(JSON.stringify(expected));
    },
  );

  it('answers a [locale] the set does not have with notFound()', async () => {
    at('fr');
    function Page() {
      return <h1>{home()}</h1>;
    }
    const { errors } = await render(<Page />);
    expect(errors).toMatchObject([{ message: 'NEXT_NOT_FOUND' }]);
  });

  it('refuses a root layout without [locale], naming the file it has to be', async () => {
    at('en', false);
    function Page() {
      return <h1>{home()}</h1>;
    }
    const { errors } = await render(<Page />);
    expect(errors).toMatchObject([
      {
        message:
          '@k8ordo/i18n/next: the root layout has no [locale] segment — it has to be app/[locale]/layout.tsx',
      },
    ]);
  });
});

describe('an async Server Component', () => {
  it.each([
    ['en', 'Home'],
    ['ja', 'ホーム'],
  ])(
    'renders text after an await in the [locale] (%s) that accept() read first',
    async (locale, expected) => {
      at(locale);
      async function Page() {
        await accept();
        await later();
        return <h1>{home()}</h1>;
      }
      const { payload, errors } = await render(<Page />);
      expect(errors).toStrictEqual([]);
      expect(payload).toContain(JSON.stringify(expected));
    },
  );

  it('refuses text read after an await without accept(), naming accept()', async () => {
    at('en');
    async function Page() {
      await later();
      return <h1>{home()}</h1>;
    }
    const { errors } = await render(<Page />);
    expect(errors).toMatchObject([
      {
        name: 'TypeError',
        message:
          '@k8ordo/i18n/next: text was read after an await — an async Server Component or generateMetadata awaits accept() first, before anything else',
      },
    ]);
  });

  it('refuses a [locale] the set does not have at accept(), with notFound()', async () => {
    at('fr');
    async function Page() {
      await accept();
      return <h1>{home()}</h1>;
    }
    const { errors } = await render(<Page />);
    expect(errors).toMatchObject([{ message: 'NEXT_NOT_FOUND' }]);
  });
});

describe('LocaleProvider', () => {
  it('hands the root layout’s [locale] to the Client Components below it', async () => {
    at('ja');
    const { payload, errors } = await render(
      <LocaleProvider>
        <p>child</p>
      </LocaleProvider>,
    );
    expect(errors).toStrictEqual([]);
    expect(payload).toContain('"data-locale":"ja"');
    expect(payload).toContain('"child"');
  });
});

describe('outside a render — a Server Action, a Route Handler', () => {
  it('refuses accept(), naming locales.run', async () => {
    at('en');
    await expect(accept()).rejects.toThrow(
      /^accept: not inside a Server Component render — a Server Action or a Route Handler runs its text inside locales\.run\(locale, …\)$/u,
    );
  });

  it('leaves the text to locales.run, and to the default without it', () => {
    at('en');
    expect(locales.run('en', () => home())).toBe('Home');
    expect(home()).toBe('ホーム');
  });
});
