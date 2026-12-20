'use client';

import { field, readText } from '@k8ordo/field';
import { text } from '@k8ordo/i18n';
import { defineRoutes } from '@k8ordo/router';
import { Button, Code, Tree } from '@k8ordo/ui';
import { useState } from 'react';

import type { CodeLine } from '../../components/code-tokens';
import {
  AddressChange,
  DemoCode,
  DemoLayers,
  DemoRoot,
  DemoTabs,
  DemoWindow,
} from '../../components/demo-window';
import { jsLiteral } from '../../components/js-literal';
import { Rich } from '../../components/rich';

import styles from './framework-demo.module.css';

export type Mode = 'static' | 'server';

const MODES = [
  { id: 'static', label: () => 'static' },
  { id: 'server', label: () => 'server' },
] as const;

const FILES = [
  { id: 'layout.tsx', label: 'layout.tsx' },
  { id: 'page.tsx', label: 'page.tsx' },
  { id: 'not-found.tsx', label: 'not-found.tsx' },
  {
    id: 'products',
    label: 'products',
    children: [
      { id: 'products/page.tsx', label: 'page.tsx' },
      {
        id: 'products/[id]',
        label: '[id]',
        children: [
          { id: 'products/[id]/page.tsx', label: 'page.tsx' },
          { id: 'products/[id]/paths.ts', label: 'paths.ts' },
        ],
      },
    ],
  },
  {
    id: 'old',
    label: 'old',
    children: [{ id: 'old/redirect.ts', label: 'redirect.ts' }],
  },
  {
    id: 'feed.xml',
    label: 'feed.xml',
    children: [{ id: 'feed.xml/route.ts', label: 'route.ts' }],
  },
];

const PARENTS = ['products', 'products/[id]', 'old', 'feed.xml'];

const URLS = [
  '/',
  '/products/3',
  '/products/7',
  '/products/abc',
  '/old',
  '/feed.xml',
  '/nope',
];

const URL_OF: Readonly<Partial<Record<string, string>>> = {
  'page.tsx': '/',
  'not-found.tsx': '/nope',
  'products/page.tsx': '/products',
  'products/[id]/page.tsx': '/products/3',
  'products/[id]/paths.ts': '/products/3',
  'old/redirect.ts': '/old',
  'feed.xml/route.ts': '/feed.xml',
};

function Stub() {
  return null;
}

const table = defineRoutes({
  '/': Stub,
  '/products': Stub,
  '/feed.xml': Stub,
  '/old': Stub,
  '/products/:id': Stub,
  '/*': Stub,
});

const productParams = field.object({ id: field.integer({ min: 1 }) });

const WRITTEN = new Set([1, 2, 3]);

type Answer = { file: string; text: string; params: unknown };

const builtPage = (file: string) =>
  text({
    ja: `ビルドが\`${file}\`を書き、ホストがそのまま配ります。`,
    en: `The build writes \`${file}\`, and the host serves it.`,
  });

const renderedPerRequestAnd = () =>
  text({
    ja: 'リクエストのたびにページをレンダーし、200で返します。',
    en: 'Rendered per request, and answered with 200.',
  });

const pageAt = (file: string, written: string, mode: Mode): Answer => ({
  file,
  text: mode === 'static' ? builtPage(written) : renderedPerRequestAnd(),
  params: {},
});

const answerOf = (pathname: string, mode: Mode): Answer => {
  let refused = false;
  for (const match of table.matchAll(pathname)) {
    switch (match.pattern) {
      case '/':
        return pageAt('page.tsx', 'dist/client/index.html', mode);
      case '/products':
        return pageAt(
          'products/page.tsx',
          'dist/client/products/index.html',
          mode,
        );
      case '/old':
        return {
          file: 'old/redirect.ts',
          text:
            mode === 'static'
              ? text({
                  ja: 'ビルドが`dist/client/old/index.html`に、`/products`へ移るページを書きます。',
                  en: 'The build writes `dist/client/old/index.html`, a page that moves to `/products`.',
                })
              : text({
                  ja: '`/products`へ移す307を返します。',
                  en: 'Answered with a 307 to `/products`.',
                }),
          params: {},
        };
      case '/feed.xml':
        return {
          file: 'feed.xml/route.ts',
          text:
            mode === 'static'
              ? text({
                  ja: 'ビルドが`GET`の本文を`dist/client/feed.xml`に書きます。',
                  en: 'The build writes `GET`’s body to `dist/client/feed.xml`.',
                })
              : text({
                  ja: 'リクエストごとに`GET`を呼び、その`Response`を返します。',
                  en: '`GET` is called per request, and its `Response` is the answer.',
                }),
          params: {},
        };
      case '/products/:id': {
        const reading = readText(productParams, match.params);
        if (reading.issues.length > 0) {
          refused = true;
          break;
        }
        const { id } = reading.value as { id: number };
        if (mode === 'static' && !WRITTEN.has(id)) {
          return {
            file: 'not-found.tsx',
            text: text({
              ja: '`paths.ts`が返さない値なので、ファイルがありません。ホストが`404.html`を404で返します。',
              en: '`paths.ts` does not return this value, so there is no file. The host answers `404.html` with 404.',
            }),
            params: {},
          };
        }
        return {
          file: 'products/[id]/page.tsx',
          text:
            mode === 'static'
              ? builtPage(`dist/client/products/${String(id)}/index.html`)
              : renderedPerRequestAnd(),
          params: reading.value,
        };
      }
      default:
        break;
    }
  }
  return {
    file: 'not-found.tsx',
    text:
      mode === 'static'
        ? text({
            ja: 'ファイルが無いので、ホストが`404.html`を404で返します。',
            en: 'There is no file, so the host answers `404.html` with 404.',
          })
        : refused
          ? text({
              ja: '`params`の宣言に合わないので、`not-found.tsx`を404で返します。',
              en: 'The `params` declaration refuses it, so `not-found.tsx` answers with 404.',
            })
          : text({
              ja: 'どのページにも合わないので、`not-found.tsx`を404で返します。',
              en: 'No page matches, so `not-found.tsx` answers with 404.',
            }),
    params: {},
  };
};

function AnswerView({ answer }: { answer: Answer }) {
  return (
    <div className={styles.answer}>
      <p className={styles.answered}>
        <span className={styles.label}>
          {text({
            ja: '答えるファイル',
            en: 'Answered by',
          })}
        </span>
        <Code>{answer.file}</Code>
      </p>
      <p className={styles.text}>
        <Rich>{answer.text}</Rich>
      </p>
    </div>
  );
}

export function FrameworkDemo({
  codes,
}: {
  codes: Record<Mode, readonly CodeLine[]>;
}) {
  const [mode, setMode] = useState<Mode>('static');
  const [url, setUrl] = useState('/products/3');
  const answers: Record<Mode, Answer> = {
    static: answerOf(url, 'static'),
    server: answerOf(url, 'server'),
  };

  return (
    <DemoRoot>
      <DemoTabs
        label={text({ ja: 'モード', en: 'Mode' })}
        onSelect={setMode}
        options={MODES.map((each) => ({ id: each.id, label: each.label() }))}
        selected={mode}
      />
      <DemoWindow
        address={<AddressChange>{url}</AddressChange>}
        host="shop.example"
        panel={
          <DemoLayers
            layers={MODES.map((each) => ({
              id: each.id,
              node: (
                <DemoCode
                  lines={codes[each.id]}
                  value={jsLiteral(answers[each.id].params)}
                />
              ),
            }))}
            selected={mode}
          />
        }
      >
        <div className={styles.frame}>
          <div className={styles.view}>
            <div className={styles.tree}>
              <Tree
                changeAction={(id) => {
                  const next = URL_OF[id];
                  if (next !== undefined) setUrl(next);
                }}
                expandedIds={PARENTS}
                items={FILES}
                label={text({
                  ja: 'src/routesのファイル',
                  en: 'Route files',
                })}
                selectedId={answers[mode].file}
              />
            </div>
            <div className={styles.side}>
              <div className={styles.urls}>
                {URLS.map((each) => (
                  <Button
                    aria-pressed={each === url}
                    color="base"
                    key={each}
                    onClick={() => {
                      setUrl(each);
                    }}
                    size="sm"
                    variant={each === url ? 'solid' : 'outline'}
                  >
                    {each}
                  </Button>
                ))}
              </div>
              <DemoLayers
                layers={MODES.map((each) => ({
                  id: each.id,
                  node: <AnswerView answer={answers[each.id]} />,
                }))}
                selected={mode}
              />
            </div>
          </div>
        </div>
      </DemoWindow>
    </DemoRoot>
  );
}
