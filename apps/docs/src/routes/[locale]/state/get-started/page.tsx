import { text } from '@k8ordo/i18n';

import { Remark, TryIt } from '../../../../components/aside';
import { CodeCard } from '../../../../components/code-card';
import {
  getStartedIntroduction,
  PackageInstall,
} from '../../../../components/install';
import { LearnPage, LearnSection } from '../../../../components/learn-page';
import { LocaleAnchor } from '../../../../components/locale-anchor';
import { InlineCode, Rich } from '../../../../components/rich';
import { PagerDemo } from '../../../../demos/state/pager-demo';

const DEFINE = `import { field } from '@k8ordo/field';
import { definePageState } from '@k8ordo/state';

export const listState = definePageState('list', {
  url: {
    page: field.integer({ min: 1, default: 1 }),
  },
});`;

const PAGER = `'use client';

import { useAppState } from '@k8ordo/state';

import { listState } from '../state';

export function Pager() {
  const [{ page }, update] = useAppState(listState, ['page']);
  return (
    <>
      <button
        disabled={page === 1}
        onClick={() => update({ page: page - 1 })}
      >
        Previous
      </button>
      <span>{page}</span>
      <button onClick={() => update({ page: page + 1 })}>Next</button>
    </>
  );
}`;

export default function StateGetStartedPage() {
  return (
    <LearnPage
      introduction={getStartedIntroduction('@k8ordo/state')}
      path="/:locale/state/get-started"
    >
      <LearnSection
        id="install"
        title={text({
          ja: 'インストール',
          en: 'Install',
        })}
      >
        <PackageInstall name="@k8ordo/state" />
        <p>
          <LocaleAnchor path="/:locale/field">
            <InlineCode>@k8ordo/field</InlineCode>
          </LocaleAnchor>
          <Rich>
            {text({
              ja: 'は、stateが持つ項目を宣言するのに使います。',
              en: ' declares the fields a state holds.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection
        id="define"
        title={text({
          ja: 'stateを定義する',
          en: 'Define a state',
        })}
      >
        <CodeCard code={DEFINE} lang="ts" marks={[4, 6]} title="src/state.ts" />
        <p>
          <Rich>
            {text({
              ja: '`definePageState`の1つ目の引数は、このstateの名前です。ほかのstateと重ならない名前にします。',
              en: 'The first argument of `definePageState` names the state. Give each state its own name.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`url`に並べた項目がURLのクエリになり、`field`で種類とデフォルト値を決めます。`page`は1以上の整数で、URLに無いときは1です。',
              en: 'Each field under `url` becomes a query param, and `field` sets its kind and default. `page` is an integer of at least 1, and 1 when the URL has none.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '定義は、サーバーとブラウザの両方からimportするモジュールに置きます。',
              en: 'Put the definition in a module that both the server and the browser import.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection
        id="use"
        title={text({
          ja: 'コンポーネントで読み書き',
          en: 'Read and update it in a component',
        })}
      >
        <CodeCard
          code={PAGER}
          lang="tsx"
          marks={[8, 13, 18]}
          title="src/components/pager.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '`useAppState`は`useState`と同じく、値と更新する関数の組を返します。2つ目の引数に読む項目を渡すと、その項目が変わったときだけ再レンダーします。',
              en: 'Like `useState`, `useAppState` returns the value and a function that updates it. Pass the keys to read as the second argument, and the component re-renders only when one of them changes.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`update`には変えたい項目だけを渡します。`page`を2にするとURLが`?page=2`になり、デフォルト値の1に戻すと`page`はURLから消えます。',
              en: 'Pass `update` only the keys to change. Setting `page` to 2 turns the URL into `?page=2`, and setting it back to the default 1 removes `page` from the URL.',
            })}
          </Rich>
        </p>
        <Remark>
          <p>
            <Rich>
              {text({
                ja: 'URLへの書き込みは、Navigation APIの画面遷移です。遷移を横取りするルーターが無いと、書き込むたびにページが読み込み直されます。',
                en: 'A write to the URL is a navigation through the Navigation API. Without a router that intercepts it, each write loads the page again. ',
              })}
            </Rich>
            <LocaleAnchor path="/:locale/framework">
              <InlineCode>@k8ordo/framework</InlineCode>
            </LocaleAnchor>
            <Rich>{text({ ja: 'と', en: ' and ' })}</Rich>
            <LocaleAnchor path="/:locale/router">
              <InlineCode>@k8ordo/router</InlineCode>
            </LocaleAnchor>
            <Rich>
              {text({
                ja: 'は、この遷移を横取りします。',
                en: ' intercept it.',
              })}
            </Rich>
          </p>
        </Remark>
      </LearnSection>
      <TryIt
        steps={[
          text({
            ja: '「次へ」を押すと、URLが`?page=2`になります。',
            en: 'Press Next. The URL becomes `?page=2`.',
          }),
          text({
            ja: '「前へ」で1に戻すと、URLから`page`が消えます。',
            en: 'Go back to 1 with Previous. `page` leaves the URL.',
          }),
          text({
            ja: 'ブラウザの戻るボタンを押すと、ページ番号ではなく前のページに戻ります。書き込みのたびに履歴エントリを置き換えているためです。',
            en: 'Press the browser’s Back button. It leaves this page instead of stepping through the numbers, because each write replaces the history entry.',
          }),
        ]}
        title={text({
          ja: 'URLのページ番号',
          en: 'A page number in the URL',
        })}
      >
        <PagerDemo />
      </TryIt>
    </LearnPage>
  );
}
