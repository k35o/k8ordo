import { text } from '@k8ordo/i18n';

import { CodeBlock } from '../../../components/code-block';
import { LandingClaim, LandingHero } from '../../../components/landing';
import { Playground } from '../../../components/playground';
import { StateDemo } from '../../../demos/state/state-demo';

import styles from '../../../styles/pages/state.module.css';

const HERO_DEFINE = `export const listState = definePageState('product-list', {
  url: {
    q: field.string(),
    page: field.integer({ min: 1, default: 1 }),
  },
});`;

const HERO_USE = `const [{ q, page }, update] = useAppState(listState);

update({ page: page + 1 }, { history: 'push' });`;

const HERO_URL = `/products?q=lamp&page=2`;

const CLAIM_PLACES = `export const listState = definePageState('product-list', {
  url: {
    q: field.string(),
    page: field.integer({ min: 1, default: 1 }),
  },
  entry: {
    expanded: field.list(field.string()),
  },
});

export const prefs = defineLocalState('prefs', {
  fields: {
    view: field.enum(['grid', 'table'], { default: 'grid' }),
  },
});

export const density = defineCookieState('density', {
  fields: {
    density: field.enum(['cozy', 'compact'], { default: 'cozy' }),
  },
});`;

export default function StatePage() {
  return (
    <div className={styles.root}>
      <LandingHero
        code={
          <>
            <CodeBlock code={HERO_DEFINE} lang="ts" title="src/state.ts" />
            <CodeBlock
              code={HERO_USE}
              lang="tsx"
              title="src/components/filters.tsx"
            />
            <CodeBlock code={HERO_URL} lang="text" title="URL" />
          </>
        }
        directory="state"
        install="@k8ordo/state @k8ordo/field"
        name="@k8ordo/state"
        tagline={text({
          ja: 'URLやlocalStorage、Cookieの値を`useState`のように読み書きするReactの状態管理',
          en: 'React state management that reads and writes values in the URL, localStorage and cookies like `useState`',
        })}
      />
      <LandingClaim
        body={[
          text({
            ja: '`definePageState`はURLと履歴エントリに、`defineLocalState`はlocalStorageに、`defineCookieState`はCookieに状態を置きます。',
            en: '`definePageState` keeps state in the URL and the history entry, `defineLocalState` in localStorage, and `defineCookieState` in a cookie.',
          }),
          text({
            ja: '再読み込みで残るか、ほかのタブやサーバーから読めるかは置き場所で決まります。どこに置いた状態も、同じ`useAppState`で読み書きします。',
            en: 'Whether it survives a reload, and whether other tabs or the server can read it, follows from the place. Wherever it lives, `useAppState` reads and writes it.',
          }),
        ]}
        title={text({
          ja: '置き場所で決まる保存期間と共有範囲',
          en: 'Lifetime and reach, set by the place',
        })}
      >
        <CodeBlock code={CLAIM_PLACES} lang="ts" title="src/state.ts" />
      </LandingClaim>
      <LandingClaim
        body={[
          text({
            ja: 'URLやストレージから読み戻した値は、宣言したフィールドを通ります。合わないフィールドだけが既定値に戻り、ほかのフィールドはそのまま残ります。',
            en: 'Values read back from the URL or storage pass through the declared fields. A field that does not fit falls back to its default, and the other fields keep theirs.',
          }),
          text({
            ja: '`update()`で書く値も同じ宣言で検証されます。TypeScriptの型も宣言から作られるので、型を別に書くことはありません。',
            en: '`update()` runs the values it writes through the same fields. The TypeScript types come from the declaration too, so nothing is written twice.',
          }),
        ]}
        title={text({
          ja: '`field`で宣言した値',
          en: 'Values declared with `field`',
        })}
      >
        <Playground
          description={text({
            ja: 'このページのURLを実際に書き換える`definePageState`です。',
            en: 'A `definePageState` that rewrites this page’s URL for real.',
          })}
          id="demo"
          steps={[
            text({
              ja: 'アドレスバーで`page`を`0`に書き換えて開き直すと、`page`だけが`1`に戻り、`tab`はそのまま残ります。',
              en: 'Change `page` to `0` in the address bar and reload. Only `page` falls back to `1`; `tab` stays.',
            }),
            text({
              ja: '`page`の`+`を何度か押してから、ブラウザの戻るを押してください。`page`が1つずつ戻ります。',
              en: 'Press `+` beside `page` a few times, then the browser’s back button. `page` steps back one at a time.',
            }),
            text({
              ja: '`tab`を切り替えても、戻るの履歴は増えません。いまの履歴エントリを書き換えるだけです。',
              en: 'Switching `tab` adds nothing to the back history. It rewrites the current entry.',
            }),
          ]}
          title={text({ ja: 'URLの値のデモ', en: 'URL values demo' })}
        >
          <StateDemo />
        </Playground>
      </LandingClaim>
    </div>
  );
}
