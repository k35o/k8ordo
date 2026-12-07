import { text } from '@k8ordo/i18n';

import { Pitfall } from '../../../../components/callout';
import { CodeBlock } from '../../../../components/code-block';
import { DocPage, DocSection } from '../../../../components/doc-page';
import { PageLink } from '../../../../components/page-link';
import { Playground } from '../../../../components/playground';
import { Rich } from '../../../../components/rich';
import { CountsDemo } from '../../../../demos/state/storage/counts-demo';

const LOCAL = `import { field } from '@k8ordo/field';
import { defineLocalState } from '@k8ordo/state';

export const prefs = defineLocalState('prefs', {
  fields: {
    view: field.enum(['grid', 'table'], { default: 'grid' }),
    pageSize: field.integer({ min: 1, default: 20 }),
  },
});`;

const LOCAL_USE = `const [{ view }, update] = useAppState(prefs, ['view']);

update({ view: 'table' });`;

const SESSION = `import { field } from '@k8ordo/field';
import { defineSessionState } from '@k8ordo/state';

export const notices = defineSessionState('notices', {
  fields: { dismissed: field.list(field.string()) },
});`;

const MEMORY = `import { defineMemoryState } from '@k8ordo/state';

export const palette = defineMemoryState('command-palette', {
  initial: { open: false, query: '' },
});

type Panel = { tab: 'logs' | 'network' };

export const panel = defineMemoryState<Panel>('debug-panel', {
  initial: { tab: 'logs' },
});`;

export default function StateStoragePage() {
  const see = text({ ja: 'を見てください。', en: '.' });

  return (
    <DocPage
      introduction={text({
        ja: 'ブラウザの中に状態を置く定義は3つあり、保存される期間と共有される範囲が違います。違いを元に、表示形式のような好みをどこに置くかを決められます。',
        en: 'Three definitions keep state inside the browser, and they differ in how long the values last and who shares them. The difference tells you where a preference such as a view mode belongs.',
      })}
      path="/:locale/state/storage"
    >
      <DocSection
        id="local"
        title={text({ ja: 'localStorage', en: 'localStorage' })}
      >
        <CodeBlock code={LOCAL} lang="ts" title="prefs.ts" />
        <CodeBlock code={LOCAL_USE} lang="tsx" title="view-switch.tsx" />
        <p>
          <Rich>
            {text({
              ja: '`defineLocalState`は、状態をlocalStorageに置きます。`useAppState`で読み、`update()`で書きます。値は消すまで残り、同じブラウザのすべてのタブで同じ値が見えます。保存先は`k8ordo-state:prefs`というキーで、定義の`storageKey`で読めます。入るのは`{"view":"table","pageSize":20}`のような、宣言したフィールドだけのJSONです。',
              en: '`defineLocalState` keeps state in localStorage. `useAppState` reads it and `update()` writes it. The values stay until deleted, and every tab of the same browser sees the same ones. They are saved under the key `k8ordo-state:prefs`, which the definition exposes as `storageKey`. The saved value is the JSON of the declared fields alone, such as `{"view":"table","pageSize":20}`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: "どのフィールドの値も、JSONのまま保存できます。`field.date()`の値も`Date`ではなく`'2026-12-03'`のような文字列なので、読み込み直しても同じ値です。`Date`や`Map`のようなJSONで表せない値は、宣言できません。",
              en: "Every field holds a value JSON keeps as it is. A `field.date()` value is a string such as `'2026-12-03'`, not a `Date`, so it reads back the same after a reload. A value JSON cannot hold, such as a `Date` or a `Map`, cannot be declared.",
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'サーバーにはlocalStorageが無いので、サーバーの描画とハイドレーションの描画は既定値で行われます。保存した値に切り替わるのは、そのあとです。',
              en: 'The server has no localStorage, so the server render and the hydration render show the defaults. The saved values take over after that.',
            })}
          </Rich>
          <Rich>
            {text({
              ja: 'サーバーの描画から保存した値を出すなら、',
              en: ' To render the saved value on the server, see ',
            })}
          </Rich>
          <PageLink path="/:locale/state/cookie" />
          <Rich>{see}</Rich>
          <Rich>
            {text({
              ja: '最初の描画より前に`<html>`へ反映するなら、',
              en: ' To apply it to `<html>` before the first paint, see ',
            })}
          </Rich>
          <PageLink path="/:locale/state/before-hydration" />
          <Rich>{see}</Rich>
        </p>
      </DocSection>

      <DocSection
        id="tabs"
        title={text({ ja: 'ほかのタブとの同期', en: 'Other tabs' })}
      >
        <p>
          <Rich>
            {text({
              ja: "ほかのタブがこの状態の値を書き換えると、`storage`イベントが発火し、ストアが保存した値を読み直します。再描画されるのは、変わったキーを購読しているコンポーネントだけです。ほかのタブが`pageSize`だけを変えたなら、`['view']`だけを購読しているコンポーネントは再描画されません。",
              en: "When another tab changes this state's values, the browser fires a `storage` event and the store reads the saved value again. Only the components subscribed to a key that changed re-render: when the other tab changes only `pageSize`, a component subscribed to `['view']` alone stays as it is.",
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="session"
        title={text({ ja: 'sessionStorage', en: 'sessionStorage' })}
      >
        <CodeBlock code={SESSION} lang="ts" title="notices.ts" />
        <p>
          <Rich>
            {text({
              ja: '`defineSessionState`は`defineLocalState`と同じ作りで、置き場所だけがsessionStorageになります。値は再読み込みでは残り、タブを閉じると消えます。ほかのタブとは共有しないので、`storage`イベントが発火するのは同じタブの中のほかのフレームだけです。',
              en: '`defineSessionState` works like `defineLocalState`; only the place differs, and it is sessionStorage. The values survive a reload and are deleted when the tab closes. No other tab shares them, so the `storage` event fires only in other frames of the same tab.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`version`と`migrate`は取りません。詳しくは',
              en: 'It takes no `version` or `migrate`; see ',
            })}
          </Rich>
          <PageLink path="/:locale/state/migrate" />
          <Rich>{see}</Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: "同じ`'prefs'`を付けた`defineLocalState`とは別の状態で、保存した値も共有しません。キーの決まりは",
              en: "A `defineLocalState` also named `'prefs'` is a different state that shares no saved value. The rules for keys are on ",
            })}
          </Rich>
          <PageLink path="/:locale/state/places" />
          <Rich>{see}</Rich>
        </p>
      </DocSection>

      <DocSection id="memory" title={text({ ja: 'メモリ', en: 'Memory' })}>
        <CodeBlock
          code={MEMORY}
          lang="ts"
          marks={{ 9: 'highlight' }}
          title="palette.ts"
        />
        <p>
          <Rich>
            {text({
              ja: '`defineMemoryState`は、状態をJavaScriptの実行環境に置きます。離れたコンポーネントどうしで同じ値を読み書きでき、再読み込みで初期値に戻ります。フィールドは無く、型は`initial`に渡した初期値から推論されます。unionのように初期値から推論できない型は、型引数で書きます。',
              en: '`defineMemoryState` keeps state in the JavaScript runtime. Components far apart read and write the same values, and a reload puts them back to the initial ones. There are no fields: the type is inferred from the initial values passed as `initial`. A type they cannot infer, such as a union, goes in the type argument.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`update()`は呼ぶたびにその場で反映されます。ほかの置き場所のような書き込みのまとめは起きません。詳しくは',
              en: '`update()` applies each call on the spot. There is no write batching as in the other places; see ',
            })}
          </Rich>
          <PageLink path="/:locale/state/updates" />
          <Rich>{see}</Rich>
          <Rich>
            {text({
              ja: 'サーバーの描画は初期値で行われます。',
              en: ' The server renders the initial values.',
            })}
          </Rich>
        </p>
        <Pitfall>
          <p>
            <Rich>
              {text({
                ja: '値はその場で書き換えず、`update()`で置き換えてください。変わったかどうかは、`update()`が受け取った値を前の値と比べて決めます。入れ子のオブジェクトをその場で書き換えても、どのコンポーネントも再描画されません。',
                en: 'Replace values through `update()`; never mutate them in place. Whether something changed is decided by comparing what `update()` received with the previous value, so a nested object mutated in place re-renders no component.',
              })}
            </Rich>
          </p>
        </Pitfall>
      </DocSection>

      <Playground
        description={text({
          ja: 'localStorageとsessionStorageとメモリに1つずつ数を置いた、置き場所だけが違う同じ形の定義です。',
          en: 'Three definitions of the same shape that differ only in their place, each keeping one number: in localStorage, in sessionStorage and in memory.',
        })}
        id="demo"
        steps={[
          text({
            ja: '3つの数をそれぞれ何度か増やしてから、ページを再読み込みします。localStorageとsessionStorageの数は残り、メモリの数は0に戻ります。',
            en: 'Raise each number a few times, then reload the page. The localStorage and sessionStorage numbers stay, and the memory one goes back to 0.',
          }),
          text({
            ja: 'アドレスバーのURLをコピーし、新しいタブに貼り付けて開きます。引き継がれるのはlocalStorageの数だけで、sessionStorageの数は0から始まります。',
            en: 'Copy the URL from the address bar and open it in a new tab. Only the localStorage number carries over; sessionStorage starts from 0.',
          }),
          text({
            ja: '新しいタブでlocalStorageの数を増やしてから、元のタブに戻ります。元のタブの数も、同じ値に変わっています。',
            en: 'Raise the localStorage number in the new tab, then go back to the first one. Its number has changed to the same value.',
          }),
        ]}
        title={text({
          ja: '再読み込み後に残る値',
          en: 'Values that survive a reload',
        })}
      >
        <CountsDemo />
      </Playground>
    </DocPage>
  );
}
