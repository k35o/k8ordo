import { text } from '@k8ordo/i18n';

import { Pitfall } from '../../../../components/callout';
import { CodeBlock } from '../../../../components/code-block';
import { DocPage, DocSection } from '../../../../components/doc-page';
import { PageLink } from '../../../../components/page-link';
import { Rich } from '../../../../components/rich';

const PURE = `import { expect, test } from 'vitest';

import { density, listState } from './state';

test('a page below 1 reads as the first page', () => {
  expect(listState.parseUrl({ page: '0' }).page).toBe(1);
});

test('a link leaves the defaults out', () => {
  expect(listState.href('', { inStock: true, page: 1 })).toBe('?inStock=true');
});

test('a compact cookie reads back as compact', () => {
  const [name, value] = density.cookie(
    { density: 'compact' },
    new Map(),
  );
  const cookies = new Map([[name, value]]);
  expect(density.parseCookies(cookies).density).toBe('compact');
});`;

const RESET = `import { resetState } from '@k8ordo/state/testing';
import { afterEach } from 'vitest';

import { density, prefs } from './state';

afterEach(async () => {
  resetState();
  localStorage.removeItem(prefs.storageKey);
  await cookieStore.delete(density.cookieName);
});`;

const ROUTER = `import { mountPageUrl } from '@k8ordo/state/testing';

beforeEach(() => mountPageUrl());`;

const ROUTER_URL = `beforeEach(() => mountPageUrl({ search: 'q=css', hash: '3' }));`;

const STORAGE_EVENT = `localStorage.setItem(
  prefs.storageKey,
  JSON.stringify({ view: 'table', pageSize: 20 }),
);
window.dispatchEvent(
  new StorageEvent('storage', {
    key: prefs.storageKey,
    storageArea: localStorage,
  }),
);`;

const COOKIE_CHANGE = `const [name, value] = density.cookie(
  { density: 'compact' },
  new Map(),
);
await cookieStore.set(name, encodeURIComponent(value));`;

export default function StateTestingPage() {
  return (
    <DocPage
      introduction={text({
        ja: '`parseUrl`や`href`のテストをNodeで、`useAppState`を使うコンポーネントのテストをブラウザで書けるようになります。テストごとにストアと保存した値を消す手順もわかります。',
        en: 'You will be able to test `parseUrl` and `href` under Node, test components that use `useAppState` in a browser, and clear stores and stored values between tests.',
      })}
      path="/:locale/state/testing"
    >
      <DocSection
        id="pure"
        title={text({ ja: '純粋な関数', en: 'Pure functions' })}
      >
        <CodeBlock code={PURE} lang="ts" title="src/state.test.ts" />
        <p>
          <Rich>
            {text({
              ja: '`parseUrl`と`href`はブラウザのAPIを使いません。Cookieの`parseCookies`と`cookie`も同じです。Nodeで動くふつうのテストで確かめられます。',
              en: '`parseUrl`, `href`, and a cookie state’s `parseCookies` and `cookie` use no browser API. An ordinary test under Node checks them.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`parseUrl`には`URLSearchParams`か、フレームワークがページに渡す形のオブジェクトを渡します。`parseCookies`と`cookie`の2つ目の引数には、`Map`で作ったCookieを渡します。空の`Map`なら、何も保存していない訪問者です。',
              en: '`parseUrl` takes a `URLSearchParams` or a plain object shaped like what a framework hands a page. `parseCookies`, and `cookie` as its second argument, take cookies built as a `Map`; an empty one is a visitor with nothing saved.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="browser"
        title={text({ ja: 'ブラウザでのテスト', en: 'Tests in a browser' })}
      >
        <p>
          <Rich>
            {text({
              ja: '`useAppState`を使うコンポーネントは、本物のNavigation APIとWeb Storage、Cookie Store APIの上で動きます。ブラウザの中でテストします。このパッケージ自身はVitestのブラウザモードでテストしています。',
              en: 'A component that uses `useAppState` runs on the real Navigation API, Web Storage and Cookie Store API, so test it in a browser. This package tests itself with Vitest’s browser mode.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'Cookieの状態を確かめるテストは、HTTPSで配信します。Cookie Store APIが付ける`Secure`の扱いは',
              en: 'Serve tests that touch a cookie state over HTTPS. The `Secure` attribute the Cookie Store API sets is covered in ',
            })}
          </Rich>
          <PageLink path="/:locale/state/cookie" />
          <Rich>{text({ ja: 'を参照してください。', en: '.' })}</Rich>
        </p>
      </DocSection>

      <DocSection
        id="reset"
        title={text({ ja: 'テスト間の後始末', en: 'Cleanup between tests' })}
      >
        <CodeBlock code={RESET} lang="ts" marks={{ 7: 'highlight' }} />
        <p>
          <Rich>
            {text({
              ja: 'ストアはProviderの下にはなく、モジュールの中の登録表に残ります。`resetState()`で登録表を空にしないと、前のテストの状態が次のテストに持ち越されます。`resetState()`はテスト用の入り口`@k8ordo/state/testing`から読むので、アプリのバンドルには入りません。',
              en: 'Stores live in a registry inside the module, not under a Provider. Unless `resetState()` empties it, one test’s state carries into the next. It comes from `@k8ordo/state/testing`, the entry for tests, so nothing of it reaches the application’s bundle.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '登録表を空にしても、ブラウザに保存した値は残ります。localStorageとsessionStorageの値は定義の`storageKey`で、Cookieは`cookieName`で消します。',
              en: 'Emptying the registry leaves the values stored in the browser. Remove them by the definition’s `storageKey` in its storage area, and a cookie by its `cookieName`.',
            })}
          </Rich>
        </p>
        <Pitfall>
          <p>
            <Rich>
              {text({
                ja: '`resetState()`の前に、コンポーネントをアンマウントします。マウントされたままのフックは、クロージャを通して古いストアを持ち続けます。',
                en: 'Unmount components before calling `resetState()`. A hook that is still mounted keeps its old store through closures.',
              })}
            </Rich>
          </p>
        </Pitfall>
      </DocSection>

      <DocSection
        id="router"
        title={text({ ja: 'ルーターの代わり', en: 'A router stand-in' })}
      >
        <CodeBlock code={ROUTER} lang="ts" marks={{ 3: 'highlight' }} />
        <p>
          <Rich>
            {text({
              ja: 'URLを変える`update()`は`navigation.navigate()`を呼びます。どのリスナーも`intercept()`を呼ばなければ、別のドキュメントの読み込みになります。テストを動かしているページごと移動してしまいます。`@k8ordo/state/testing`の`mountPageUrl()`は、ルーターの代わりに`navigate`イベントを`intercept()`します。',
              en: 'An `update()` that changes the URL calls `navigation.navigate()`. Without an `intercept()`, that is a cross-document load, and the page running the tests navigates away. `mountPageUrl()` from `@k8ordo/state/testing` intercepts the `navigate` event in a router’s place.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`mountPageUrl()`は後始末の関数を返します。この関数は`resetState()`を呼び、URLと履歴エントリの状態を呼ぶ前のものに戻します。VitestとStorybookは`beforeEach`が返した関数をテストのあとに呼ぶので、そのまま返せば足ります。',
              en: '`mountPageUrl()` returns the cleanup. It calls `resetState()` and puts back the URL and the history entry’s state as they were. Vitest and Storybook call what `beforeEach` returns after the test, so returning it is enough.',
            })}
          </Rich>
        </p>
        <CodeBlock code={ROUTER_URL} lang="ts" />
        <p>
          <Rich>
            {text({
              ja: 'テストを始めるURLは引数で決めます。`search`は、ページに元からあるパラメーターの後ろに、渡した綴りのまま足されます。`hash`はフラグメントになります。',
              en: 'The arguments set the URL a test starts from. `search` is added after the params the page already has, in the spelling given. `hash` becomes the fragment.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="tabs"
        title={text({ ja: 'ほかのタブの再現', en: 'Another tab’s write' })}
      >
        <CodeBlock code={STORAGE_EVENT} lang="ts" />
        <p>
          <Rich>
            {text({
              ja: '`storage`イベントは、書き込んだドキュメント自身では発火しません。`setItem`で値を書いてから、`StorageEvent`を自分で発火させると、ほかのタブからの書き込みの代わりになります。',
              en: 'The `storage` event does not fire in the document that wrote. Write the value with `setItem` and dispatch the `StorageEvent` yourself, and it stands in for another tab’s write.',
            })}
          </Rich>
        </p>
        <CodeBlock code={COOKIE_CHANGE} lang="ts" />
        <p>
          <Rich>
            {text({
              ja: 'Cookie Store APIの`change`イベントは、同じタブでも発火します。テストが自分で`cookieStore.set()`を呼べば、それがほかのタブからの書き込みの代わりになります。値は`update()`が書くときと同じく、パーセントエンコードして書きます。',
              en: 'The Cookie Store API’s `change` event fires in the same tab too, so a test’s own `cookieStore.set()` stands in for another tab’s write. Percent-encode the value, as `update()` does when it writes.',
            })}
          </Rich>
        </p>
      </DocSection>
    </DocPage>
  );
}
