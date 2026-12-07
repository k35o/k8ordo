import { text } from '@k8ordo/i18n';

import { CodeBlock } from '../../../../components/code-block';
import { DocPage, DocSection } from '../../../../components/doc-page';
import { Playground } from '../../../../components/playground';
import { Rich } from '../../../../components/rich';
import { OrdersDemo } from '../../../../demos/state/entry/orders-demo';

const ENTRY = `import { field } from '@k8ordo/field';
import { definePageState } from '@k8ordo/state';

export const ordersState = definePageState('orders', {
  entry: {
    expanded: field.list(field.string()),
    showNotes: field.boolean(),
  },
});`;

const BOTH = `export const ordersState = definePageState('orders', {
  url: {
    status: field.enum(['all', 'pending', 'shipped'], {
      default: 'all',
    }),
  },
  entry: {
    expanded: field.list(field.string()),
  },
});

const [{ status, expanded }, update] = useAppState(ordersState);`;

const WRITES = `update({ status: 'pending' }, { history: 'push' });

update({ expanded: ['A-102'] });`;

export default function StateEntryPage() {
  return (
    <DocPage
      introduction={text({
        ja: '開いている行や広げたパネルのように、戻るボタンでは元に戻したい一方で、リンクでは共有したくない状態があります。こうした状態は`entry`に置きます。',
        en: 'Some state should come back with the back button but stay out of a shared link: an open row, an expanded panel. That state goes in `entry`.',
      })}
      path="/:locale/state/entry"
    >
      <DocSection
        id="define"
        title={text({ ja: '`entry`のフィールド', en: 'The `entry` fields' })}
      >
        <CodeBlock
          code={ENTRY}
          lang="ts"
          marks={{ 4: 'highlight', 6: 'highlight' }}
          title="orders-state.ts"
        />
        <p>
          <Rich>
            {text({
              ja: '`definePageState`の`entry`にフィールドを宣言します。値はURLには含まれません。Navigation APIが履歴エントリごとに持つ状態の、定義のキーの下に保存されます。',
              en: 'Declare fields in the `entry` slot of `definePageState`. The values never appear in the URL. They are stored in the state the Navigation API keeps for each history entry, under the definition’s key.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '値は文字列にされず、型の付いたまま保存されます。`field.boolean()`は`true`か`false`を、`field.integer()`は数をそのまま保存します。`url`と違って、`field.object()`や`default`を付けた`field.list()`も置けます。',
              en: 'The values are stored typed, never turned into strings: `field.boolean()` keeps `true` or `false`, and `field.integer()` keeps the number. Unlike `url`, `entry` also holds a `field.object()` and a `field.list()` with a `default`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'サーバーには履歴エントリが無いので、サーバーの描画とハイドレーションの描画は既定値で行われます。',
              en: 'The server has no history entry, so the server render and the hydration render show the defaults.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="both"
        title={text({
          ja: '`url`と`entry`の併用',
          en: '`url` and `entry` together',
        })}
      >
        <CodeBlock code={BOTH} lang="tsx" marks={{ 12: 'highlight' }} />
        <p>
          <Rich>
            {text({
              ja: '1つの定義に`url`と`entry`の両方を書けます。`useAppState`は、2つを1つのオブジェクトにまとめて返します。',
              en: 'One definition can hold both `url` and `entry`. `useAppState` returns the two merged into one object.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'フィールドを`url`から`entry`へ移しても、宣言も呼び出す側のコードもそのまま動きます。逆に`entry`から`url`へ移せるのは、URLに書ける種類のフィールドだけです。',
              en: 'Moving a field from `url` to `entry` changes neither its declaration nor the call sites. The other way round, only a field of a kind a URL can spell moves into `url`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '同じ名前のフィールドを両方に書くと、型エラーになります。実行時にも、`status`を両方に書けば`definePageState: "orders" declares in both url and entry: status`というエラーになります。',
              en: 'Declaring the same field in both is a type error. At runtime, declaring `status` in both fails with `definePageState: "orders" declares in both url and entry: status`.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="atomic"
        title={text({ ja: '書き込みの振り分け', en: 'Write routing' })}
      >
        <CodeBlock
          callouts={{
            1: text({
              ja: 'navigation.navigate()が1回',
              en: 'One navigation.navigate()',
            }),
            3: text({
              ja: 'updateCurrentEntry()で今の履歴エントリを書き換える',
              en: 'updateCurrentEntry() on the current history entry',
            }),
          }}
          code={WRITES}
          lang="ts"
        />
        <p>
          <Rich>
            {text({
              ja: '1回の`update()`で、`url`と`entry`の両方を変えられます。`url`の値が変わるかどうかで、書き込み方が決まります。',
              en: 'One `update()` can change both `url` and `entry`. Whether a `url` value changed decides how it is written.',
            })}
          </Rich>
        </p>
        <ul>
          {[
            text({
              ja: '`url`の値が変わるとき：`navigation.navigate()`を1回呼び、新しいURLと`entry`の値を一緒に渡します。URLだけ、または`entry`だけが変わった状態が表示されることはありません。',
              en: 'When a `url` value changes: one `navigation.navigate()` carries the new URL and the `entry` values together. The page never renders with only one of the two changed.',
            }),
            text({
              ja: "`entry`の値だけが変わるとき：`navigation.updateCurrentEntry()`で今の履歴エントリを書き換えます。遷移しないので、どのルーターの下でも動きます。`{ history: 'push' }`を付けても、新しい履歴エントリは作られません。",
              en: "When only `entry` values change: `navigation.updateCurrentEntry()` rewrites the current history entry. No navigation happens, so it works under any router, and `{ history: 'push' }` creates no new history entry.",
            }),
          ].map((item) => (
            <li key={item}>
              <Rich>{item}</Rich>
            </li>
          ))}
        </ul>
        <p>
          <Rich>
            {text({
              ja: 'URLを変える書き込みは、今の`entry`の値を新しい履歴エントリへ持ち越します。ほかの定義が履歴エントリに保存した値も、そのまま残ります。',
              en: 'A write that changes the URL carries the current `entry` values over to the new history entry. Values other definitions keep on the history entry stay as they are.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="restore"
        title={text({
          ja: 'ブラウザ操作での復元',
          en: 'Restore on browser actions',
        })}
      >
        <p>
          <Rich>
            {text({
              ja: '`url`も`entry`も、ブラウザの履歴エントリにあります。ライブラリは別の記録を持ちません。ブラウザで戻る、進む、再読み込みをすると両方に同じように反映されます。',
              en: 'Both `url` and `entry` live on the browser’s history entry. The library keeps no record of its own. Back, forward and reload apply to both in the same way.',
            })}
          </Rich>
        </p>
        <ul>
          {[
            text({
              ja: '戻る/進む：移った先の履歴エントリにあった`url`と`entry`が、一緒に戻ります。',
              en: 'Back and forward: the `url` and `entry` values of the history entry you land on come back together.',
            }),
            text({
              ja: '再読み込み：同じ履歴エントリのまま読み込み直すので、どちらも残ります。',
              en: 'Reload: the page loads again on the same history entry, so both stay.',
            }),
            text({
              ja: 'URLを新しいタブで開く：渡るのはURLだけです。`url`は同じ値になり、`entry`は既定値から始まります。',
              en: 'Opening the URL in a new tab: the new tab receives only the URL. `url` has the same values, and `entry` starts from its defaults.',
            }),
            text({
              ja: 'リンクのクリック：新しい履歴エントリには`entry`の値がまだ無いので、既定値から始まります。',
              en: 'Following a link: the new history entry has no `entry` values yet, so they start from the defaults.',
            }),
            text({
              ja: 'セッションの復元：古いコードが書いた値が戻ることがあります。宣言に合わない値は、そのフィールドだけが既定値に戻ります。',
              en: 'Session restore: values older code wrote may come back. A value its field refuses falls back to that field’s default alone.',
            }),
          ].map((item) => (
            <li key={item}>
              <Rich>{item}</Rich>
            </li>
          ))}
        </ul>
      </DocSection>

      <Playground
        description={text({
          ja: '絞り込みを`url`に、開いている注文を`entry`に置いた`definePageState`で、このページのURLと履歴エントリを実際に書き換えます。',
          en: 'A `definePageState` with the filter in `url` and the open orders in `entry`, rewriting this page’s URL and history entry for real.',
        })}
        id="demo"
        steps={[
          text({
            ja: '「A-102」を開きます。`entry`の値は変わりますが、URLのクエリは変わりません。',
            en: 'Open “A-102”. The `entry` value changes, and the URL’s query does not.',
          }),
          text({
            ja: '絞り込みを「未発送」に切り替えます。クエリが`?status=pending`になり、「A-102」は開いたまま残ります。',
            en: 'Switch the filter to “Pending”. The query becomes `?status=pending`, and “A-102” stays open.',
          }),
          text({
            ja: '「A-103」も開いてから、ブラウザの戻るを押します。絞り込みが「すべて」に戻り、開いている注文も「A-102」だけに戻ります。',
            en: 'Open “A-103” too, then press the browser’s back button. The filter returns to “All”, and only “A-102” is open again.',
          }),
          text({
            ja: 'ページを再読み込みしても、絞り込みと開いている注文はそのまま残ります。',
            en: 'Reload the page. The filter and the open orders are still there.',
          }),
        ]}
        title={text({ ja: '`url`と`entry`の比較', en: '`url` versus `entry`' })}
      >
        <OrdersDemo />
      </Playground>
    </DocPage>
  );
}
