import { text } from '@k8ordo/i18n';

import { CodeBlock } from '../../../../components/code-block';
import { DocPage, DocSection } from '../../../../components/doc-page';
import { PageLink } from '../../../../components/page-link';
import { Rich } from '../../../../components/rich';

const SALVAGE = `{"layout":"list","pageSize":50}
{"view":"grid","pageSize":50}`;

const V1 = `export const prefs = defineLocalState('prefs', {
  fields: {
    view: field.enum(['grid', 'table'], { default: 'grid' }),
    pageSize: field.integer({ min: 1, default: 20 }),
  },
  version: 1,
  migrate: (old) => ({
    view: old['layout'] === 'list' ? 'table' : 'grid',
    pageSize: old['pageSize'],
  }),
});`;

const ROWS = `{"layout":"list","pageSize":50}
[1,{"view":"table","pageSize":50}]`;

const V2 = `export const prefs = defineLocalState('prefs', {
  fields: {
    view: field.enum(['grid', 'table'], { default: 'grid' }),
    perPage: field.integer({ min: 1, default: 20 }),
  },
  version: 2,
  migrate: (old, fromVersion) => {
    if (fromVersion === 0) {
      return {
        view: old['layout'] === 'list' ? 'table' : 'grid',
        perPage: old['pageSize'],
      };
    }
    return { view: old['view'], perPage: old['pageSize'] };
  },
});`;

export default function StateMigratePage() {
  return (
    <DocPage
      introduction={text({
        ja: 'フィールドの形を変えたあとも、前のコードが保存した値を読めるようになります。`version`と`migrate`で、古い値を今の形に変換します。',
        en: 'Keep reading the values older code saved after the fields change. `version` and `migrate` turn an old value into the current shape.',
      })}
      path="/:locale/state/migrate"
    >
      <DocSection
        id="salvage"
        title={text({ ja: '`version`が無いとき', en: 'Without `version`' })}
      >
        <CodeBlock
          callouts={{
            1: text({
              ja: '前のフィールド`{ layout, pageSize }`で保存した値',
              en: 'Saved with the previous fields `{ layout, pageSize }`',
            }),
            2: text({
              ja: '今のフィールド`{ view, pageSize }`で読んだ値。`layout`は読まれず、`view`は既定値になる。書き戻さない',
              en: 'Read by the current fields `{ view, pageSize }`: `layout` is never read, and `view` starts from its default. Not written back',
            }),
          }}
          code={SALVAGE}
          lang="json"
        />
        <p>
          <Rich>
            {text({
              ja: '`version`を渡さない定義は、値のオブジェクトをそのまま保存します。古いコードが保存した値も、ほかの入力と同じくフィールドごとに読みます。今の宣言が受け付けるフィールドは値を保ち、それ以外は既定値に戻ります。',
              en: 'Without `version`, the saved value is the bare values object. A value older code saved is read field by field, like any other input: every field the current declaration accepts keeps its value, and the rest fall back to their defaults.',
            })}
          </Rich>
        </p>
        <ul>
          {[
            text({
              ja: 'フィールドを足した：足したフィールドは既定値から始まり、ほかの値はそのまま残ります。',
              en: 'A field was added: it starts from its default, and the other values stay.',
            }),
            text({
              ja: '制約を厳しくした：新しい制約に合わない値だけが既定値に戻ります。',
              en: 'A constraint was tightened: only the values that no longer fit fall back to their defaults.',
            }),
            text({
              ja: 'フィールドの名前を変えた：古い名前の値は読まれず、新しいフィールドは既定値になります。上の`layout`と`view`がこの場合です。',
              en: 'A field was renamed: the value under the old name is never read, and the new field starts from its default. `layout` and `view` above are this case.',
            }),
            text({
              ja: '値の意味を変えた：古い値がそのまま新しい意味で読まれます。合わない値は既定値に戻ります。',
              en: 'A value changed meaning: the old value is read with the new meaning, or falls back to its default when it no longer fits.',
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
              ja: '前の2つは、そのままで正しく動きます。後の2つはエラーにならず、値が失われるか別の意味で読まれます。`version`と`migrate`で今の形に変換します。',
              en: 'The first two work as they are. The last two raise no error: the value is lost or read with another meaning. `version` and `migrate` convert them into the current shape.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="version"
        title={text({
          ja: '`version`と`migrate`',
          en: '`version` and `migrate`',
        })}
      >
        <CodeBlock
          code={V1}
          lang="ts"
          marks={{
            6: 'highlight',
            7: 'highlight',
            8: 'highlight',
            9: 'highlight',
            10: 'highlight',
          }}
          title="prefs.ts"
        />
        <p>
          <Rich>
            {text({
              ja: "`defineLocalState`と`defineCookieState`は、`fields`と並べて`version`と`migrate`を取ります。この例では、バージョンを宣言する前に保存した値が`{ layout: 'list' | 'cards' }`の形でした。`migrate`はその`layout`を今の`view`に変換します。",
              en: "`defineLocalState` and `defineCookieState` take `version` and `migrate` beside `fields`. Here the values saved before the version existed had the shape `{ layout: 'list' | 'cards' }`, and `migrate` turns that `layout` into the current `view`.",
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'バージョンを持つ値は、`[version, values]`の形で保存されます。バージョンの無い値は、バージョン`0`として読まれます。形が初めて変わったときに`version: 1`を宣言すると、今ある値は`0`から移行されます。',
              en: 'A versioned value is saved as `[version, values]`, and a value with no version reads as version `0`. Declaring `version: 1` when the shape first changes migrates the existing values from `0`.',
            })}
          </Rich>
        </p>
        <CodeBlock
          callouts={{
            1: text({
              ja: 'バージョンを宣言する前に保存した値',
              en: 'Saved before the version existed',
            }),
            2: text({
              ja: '移行して書き戻した値',
              en: 'Migrated and written back',
            }),
          }}
          code={ROWS}
          lang="json"
          title="localStorage: k8ordo-state:prefs"
        />
        <p>
          <Rich>
            {text({
              ja: '`version`は1以上の整数で、`migrate`と一緒に渡します。1以上の整数でなければ、定義の時点で`defineLocalState: "prefs" version must be a positive integer, got 0`のようなエラーになります。片方だけを渡したときも、`defineLocalState: "prefs" has a version but no migrate`のようなエラーになります。',
              en: '`version` is a positive integer, given together with `migrate`. Anything else fails as the definition is created, with an error like `defineLocalState: "prefs" version must be a positive integer, got 0`. Giving only one of the two fails too, with an error like `defineLocalState: "prefs" has a version but no migrate`.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="flow"
        title={text({ ja: '古い値を読む順', en: 'Reading an older value' })}
      >
        <p>
          <Rich>
            {text({
              ja: '`version`より古い値は、次の順に読まれます。',
              en: 'A value older than `version` is read in three steps.',
            })}
          </Rich>
        </p>
        <ol>
          {[
            text({
              ja: '`migrate(old, fromVersion)`が、古い値を今の形に変換します。`fromVersion`は、その値を保存したときのバージョンです。',
              en: '`migrate(old, fromVersion)` turns the old values into the current shape. `fromVersion` is the version the value was saved with.',
            }),
            text({
              ja: '返した値を、ほかの読み込みと同じくフィールドごとに読みます。',
              en: 'What it returns is read field by field, like any read.',
            }),
            text({
              ja: 'ブラウザのストアが、結果を今のバージョンで書き戻します。',
              en: 'The browser store writes the result back in the current version.',
            }),
          ].map((item) => (
            <li key={item}>
              <Rich>{item}</Rich>
            </li>
          ))}
        </ol>
        <p>
          <Rich>
            {text({
              ja: '`migrate`が返すオブジェクトのキーは、`fields`のキーです。ほかのキーを返すと型エラーになります。値は古いものをそのまま渡してかまいません。合わない値はフィールドが既定値に戻します。',
              en: '`migrate` returns an object with the keys of `fields`; another key is a type error. Hand old values over as they are, and the fields send what does not fit back to its default.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'サーバーの`parseCookies`も移行して読みますが、書き戻しません。ページは応答に`Set-Cookie`を書けないためです。ハイドレーションのあとにブラウザが書き戻します。サーバーとブラウザは同じ値を読み、ハイドレーションで表示は変わりません。',
              en: 'On the server, `parseCookies` migrates too, but never writes back: a page cannot answer with `Set-Cookie`. The browser writes back after hydration. Both read the same values, so the display does not change at hydration.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="second-change"
        title={text({ ja: '次に形を変えるとき', en: 'The next change' })}
      >
        <CodeBlock
          code={V2}
          lang="ts"
          marks={{ 4: 'highlight', 6: 'highlight', 8: 'highlight' }}
          title="prefs.ts"
        />
        <p>
          <Rich>
            {text({
              ja: '次に形を変えるときはバージョンを上げ、`migrate`の2つ目の引数`fromVersion`で分けます。この例では、バージョン`2`で`pageSize`を`perPage`に改めています。バージョン`0`の値もバージョン`1`の値も、1回の`migrate`で今の形になります。',
              en: 'On the next change, raise the version and branch on `migrate`’s second argument, `fromVersion`. Here version `2` renames `pageSize` to `perPage`. Values from version `0` and version `1` both reach the current shape in one `migrate`.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="edges"
        title={text({
          ja: 'バージョンの違いとエラー',
          en: 'Other versions and errors',
        })}
      >
        <p>
          <Rich>
            {text({
              ja: '`version`を使うときは、次の点があります。',
              en: 'A few more things come with `version`.',
            })}
          </Rich>
        </p>
        <ul>
          {[
            text({
              ja: '新しいバージョンの値：次のデプロイを先に読み込んだタブが保存した値です。`migrate`を通さずにフィールドごとに読み、書き戻しません。新しいタブの値はそのまま残ります。',
              en: 'A newer value: one saved by a tab that loaded the next deploy first. It is read field by field without `migrate` and never written back, so the newer tab’s value stays.',
            }),
            text({
              ja: '`migrate`の中でエラーが起きた：何も保存されていないものとして既定値で読み、エラーを知らせます。ブラウザでは、キーと保存した場所を書いた`useAppState: the migrate of …`のエラーで包んで`reportError`に渡すので、`window`の`error`イベントやエラー監視に届きます。`migrate`が投げたものは`cause`に入ります。サーバーの`parseCookies`は、キーを添えて`console.error`に出します。保存した値には触れず、`update()`も上書きしません。そのときの`update()`のハンドルは`update: the migrate of …`のエラーでrejectし、値は次の読み込みまでメモリに残ります。サーバーで同じCookieを書く`cookie()`も、上書きせずにエラーになります。`migrate`を直せば、次の読み込みで移行されます。',
              en: 'An error inside `migrate`: it reads as nothing saved, with the defaults, and the error is reported. In the browser it goes to `reportError` inside a `useAppState: the migrate of …` error that names the key and where the value is saved, with what `migrate` threw as its `cause`, so it reaches `window`’s `error` event and error monitoring; on the server, `parseCookies` logs it to `console.error` with the key. The saved value is left as it was, and no `update()` overwrites it: the update’s handle rejects with an `update: the migrate of …` error, and the value stays in memory until the next load. A server writing the same cookie with `cookie()` gets an error instead of a value to write. Fix `migrate`, and the next load migrates it.',
            }),
            text({
              ja: 'バージョンを宣言したばかり：保存の形が`[version, values]`に変わります。宣言する前のコードで動いているタブは、再読み込みするまでその値を何も保存されていないものとして読みます。',
              en: 'Just after adopting a version: the saved shape changes to `[version, values]`. A tab still running the code from before reads it as nothing saved until it reloads.',
            }),
          ].map((item) => (
            <li key={item}>
              <Rich>{item}</Rich>
            </li>
          ))}
          <li>
            <Rich>
              {text({
                ja: '`inlineRead()`：今のバージョンの値しか返しません。ほかのバージョンの値は、ストアが移行するまで`null`です。詳しくは',
                en: '`inlineRead()`: it returns only the current version. A value of any other version is `null` until a store has migrated it. See ',
              })}
            </Rich>
            <PageLink path="/:locale/state/before-hydration" />
            <Rich>{text({ ja: 'を見てください。', en: '.' })}</Rich>
          </li>
          <li>
            <Rich>
              {text({
                ja: '`defineSessionState`：`version`を取りません。保存した値はタブと一緒に消えます。古い形の値を持つのはデプロイをまたいで開いていたタブだけなので、フィールドごとに読むだけで足ります。',
                en: '`defineSessionState`: it takes no `version`. Its saved values are discarded with the tab. Only a tab kept open across a deploy holds an older shape, so reading field by field is enough.',
              })}
            </Rich>
          </li>
        </ul>
      </DocSection>
    </DocPage>
  );
}
