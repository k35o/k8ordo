import { text } from '@k8ordo/i18n';

import { Pitfall } from '../../../../components/callout';
import { CodeBlock } from '../../../../components/code-block';
import { DocPage, DocSection } from '../../../../components/doc-page';
import { PageLink } from '../../../../components/page-link';
import { Rich } from '../../../../components/rich';

const DEFINE = `import { defineLocales } from '@k8ordo/i18n';
import type { LocaleOf } from '@k8ordo/i18n';

export const locales = defineLocales({
  locales: {
    ja: { timeZone: 'Asia/Tokyo', dir: 'ltr' },
    'en-US': { timeZone: 'America/New_York', dir: 'ltr' },
    ar: { timeZone: 'Africa/Cairo', dir: 'rtl' },
  },
  default: 'en-US',
});

export type Locale = LocaleOf<typeof locales>;

declare module '@k8ordo/i18n' {
  interface Register {
    locale: Locale;
  }
}`;

const DEFAULT = `locales.default; // 'en-US'`;

const DIR = `locales.definitions.ar;
// { timeZone: 'Africa/Cairo', dir: 'rtl' }`;

const ADD = `import { defineLocales } from '@k8ordo/i18n';
import { en, registerMessages } from '@k8ordo/ui/i18n';
import type { Messages } from '@k8ordo/ui/i18n';

export const locales = defineLocales({
  locales: {
    ja: { timeZone: 'Asia/Tokyo', dir: 'ltr' },
    en: { timeZone: 'UTC', dir: 'ltr' },
    ar: { timeZone: 'Africa/Cairo', dir: 'rtl' },
  },
});

const ar: Messages = { ...en, close: 'إغلاق' };
registerMessages('ar', ar);`;

const ERROR = `defineLocales({ locales: { ja: { timeZone: 'Asia/Tokio', dir: 'ltr' } } });
// TypeError: defineLocales: the timeZone of "ja", "Asia/Tokio", is not a time zone`;

export default function I18nLocalesPage() {
  const see = text({ ja: 'を見てください。', en: '.' });

  return (
    <DocPage
      introduction={text({
        ja: 'アプリが扱うロケールを、`defineLocales`で1か所に定義できるようになります。ロケールごとに`timeZone`と`dir`を書き、既定のロケールを1つ選びます。',
        en: 'You will be able to define the locales an app supports in one place, with `defineLocales`. Each locale states a `timeZone` and a `dir`, and one of them is the default.',
      })}
      path="/:locale/i18n/locales"
    >
      <DocSection
        id="define"
        title={text({ ja: 'ロケールの一覧', en: 'Locale list' })}
      >
        <CodeBlock
          callouts={{
            10: text({ ja: '既定のロケール', en: 'The default locale' }),
            17: text({
              ja: 'タグの和集合を`Register`に登録する',
              en: 'Registers the tag union',
            }),
          }}
          code={DEFINE}
          lang="ts"
          marks={{ 6: 'highlight', 7: 'highlight', 8: 'highlight' }}
          title="src/i18n.ts"
        />
        <p>
          <Rich>
            {text({
              ja: '`defineLocales`には、ロケールのタグをキーにしたオブジェクトを渡します。タグはBCP 47で書きます。書いた綴りがそのままURLの区間になり、`en-US`なら`/en-US/…`です。',
              en: 'Pass `defineLocales` an object keyed by locale tag. Tags are BCP 47, and the spelling you write is the URL segment: `en-US` gives `/en-US/…`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'キーはリテラル型のまま推論されるので、`as const`は要りません。`LocaleOf<typeof locales>`はタグの和集合の型です。',
              en: 'Keys are inferred as literal types, so no `as const` is needed. `LocaleOf<typeof locales>` is the union of the tags.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`@k8ordo/framework`のアプリでは、この`locales`のexportからフレームワークが`Register`を生成するので、宣言は書きません。詳しくは`@k8ordo/framework`の',
              en: 'An `@k8ordo/framework` app leaves the declaration out: the framework generates `Register` from this `locales` export. See `@k8ordo/framework`’s ',
            })}
          </Rich>
          <PageLink path="/:locale/framework/routing" />
          <Rich>{see}</Rich>
        </p>
        <Pitfall>
          <p>
            <Rich>
              {text({
                ja: '`defineLocales`はアプリで1回だけ呼びます。2回呼ぶと、後から定義した一覧で前の一覧が置き換わります。1つのモジュールで定義してexportし、ほかの場所ではimportしてください。',
                en: 'Call `defineLocales` once per app. A second call replaces the list defined before it. Define it in one module, export it, and import it everywhere else.',
              })}
            </Rich>
          </p>
        </Pitfall>
      </DocSection>

      <DocSection
        id="default"
        title={text({ ja: '既定のロケール', en: 'Default locale' })}
      >
        <CodeBlock code={DEFAULT} lang="ts" />
        <p>
          <Rich>
            {text({
              ja: '既定のロケールは、第2引数の`default`で選びます。省くと先頭に書いたロケールになり、`locales.default`の型はタグの和集合になります。',
              en: 'The default locale is chosen with `default` in the second argument. Without it, the locale written first is the default, and `locales.default` is typed as the whole union.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '既定のロケールは、次のときに使われます。',
              en: 'The default is used when:',
            })}
          </Rich>
        </p>
        <ul>
          {[
            text({
              ja: 'ブラウザで、URLの先頭の区間がロケールでないとき',
              en: 'in the browser, the first segment of the URL is not a locale',
            }),
            text({
              ja: '言語の選択でどのロケールも一致しなかったとき',
              en: 'negotiation matches no locale',
            }),
            text({
              ja: 'サーバーで、`run`も`[locale]`のルートもロケールを設定していないとき',
              en: 'on the server, neither `run` nor a `[locale]` route has set a locale',
            }),
          ].map((item) => (
            <li key={item}>
              <Rich>{item}</Rich>
            </li>
          ))}
        </ul>
      </DocSection>

      <DocSection
        id="time-zone"
        title={text({ ja: 'タイムゾーン', en: 'Time zone' })}
      >
        <p>
          <Rich>
            {text({
              ja: '`timeZone`は、そのロケールの日付を表示するIANAのタイムゾーンです。日付の書き方は',
              en: '`timeZone` is the IANA time zone the locale’s dates are shown in. How dates are written is covered in ',
            })}
          </Rich>
          <PageLink path="/:locale/i18n/formatting" />
          <Rich>{see}</Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '実行環境のタイムゾーンは、サーバーではサーバーの設定、ブラウザでは訪問者の設定に従います。これに任せると、サーバーが書いたHTMLとハイドレーション時の描画とで時刻が食い違います。ロケールごとに書いておけば、サーバーとブラウザが同じタイムゾーンで日付を書きます。',
              en: 'The runtime’s zone is the server’s on the server and the visitor’s in the browser. Using it, the server’s HTML and the hydrating render can show different times. With a zone per locale, the server and the browser write dates in the same zone.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'タイムゾーンは、サイトの内容に合わせて選びます。東京のイベントのサイトなら、英語のページでも`Asia/Tokyo`でかまいません。',
              en: 'Pick the zone that fits what the site is about. A site about events in Tokyo may show its English pages in `Asia/Tokyo` too.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="dir"
        title={text({ ja: '文字の向き', en: 'Text direction' })}
      >
        <CodeBlock code={DIR} lang="ts" />
        <p>
          <Rich>
            {text({
              ja: '`dir`は、そのロケールの文字の向きで、`ltr`か`rtl`を書きます。`Intl.Locale`の`getTextInfo()`はまだすべてのブラウザでは使えないので、タグから自動では求めません。',
              en: '`dir` is the direction the locale’s text runs in: `ltr` or `rtl`. `Intl.Locale`’s `getTextInfo()` has not reached every browser, so the direction is not derived from the tag.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`<html>`には、今のロケールの`dir`を書きます。書き方は',
              en: 'Write the current locale’s `dir` onto `<html>`. See ',
            })}
          </Rich>
          <PageLink path="/:locale/i18n/routing" />
          <Rich>{see}</Rich>
        </p>
      </DocSection>

      <DocSection
        id="add"
        title={text({ ja: 'ロケールを足す', en: 'Adding a locale' })}
      >
        <CodeBlock
          code={ADD}
          lang="ts"
          marks={{ 9: 'add', 13: 'add', 14: 'add' }}
          title="src/i18n.ts"
        />
        <p>
          <Rich>
            {text({
              ja: 'ロケールを足すときに書き足す場所は、書き忘れると型エラーかエラー文で分かります。',
              en: 'Each place a new locale has to be added to says so when it is left out, with a type error or an error message.',
            })}
          </Rich>
        </p>
        <ol>
          {[
            text({
              ja: '`src/i18n.ts`の集合に、タイムゾーンと文字の向きを付けて足します。`RegisteredLocale`にも加わります。',
              en: 'Add it to the set in `src/i18n.ts`, with its time zone and direction. `RegisteredLocale` gains it too.',
            }),
            text({
              ja: 'そのロケールの文を持たない`text()`の呼び出しが、すべて型エラーになります。',
              en: 'Every `text()` call without text for it becomes a type error.',
            }),
            text({
              ja: '`@k8ordo/ui`が同梱する文は`ja`と`en`だけです。ほかのロケールでは、集合の隣で`registerMessages`に辞書を渡します。辞書を`Messages`型にすると、足りないキーが型エラーになります。`en`を展開すると、まだ訳していないキーは英語のまま残ります。',
              en: '`@k8ordo/ui` ships text for `ja` and `en` only. For another locale, hand a dictionary to `registerMessages` next to the set. Typed as `Messages`, a missing key is a type error. Spreading `en` keeps English for the keys not translated yet.',
            }),
            text({
              ja: '`@k8ordo/form`が組み込みで持つ文言も、`ja`と`en`だけです。ほかのロケールで文言が要ると、`registerMessages`を名指すエラーになります。集合の隣で、`@k8ordo/form/i18n`の`registerMessages`に辞書を渡します。',
              en: '`@k8ordo/form` ships words for `ja` and `en` only too, and fails the first time it needs one in another locale, naming `registerMessages`. Hand a dictionary to `registerMessages` from `@k8ordo/form/i18n` next to the set.',
            }),
          ].map((step) => (
            <li key={step}>
              <Rich>{step}</Rich>
            </li>
          ))}
        </ol>
        <p>
          <Rich>
            {text({
              ja: '`[locale]`の宣言、言語の選択、`localize`、静的ビルドの`paths.ts`、`<html lang dir>`は集合から読むので、書き足すものはありません。',
              en: 'The `[locale]` declaration, negotiation, `localize`, the static build’s `paths.ts` and `<html lang dir>` read the set, so nothing is added there.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="errors"
        title={text({ ja: '拒まれる定義', en: 'Rejected definitions' })}
      >
        <CodeBlock code={ERROR} lang="ts" />
        <p>
          <Rich>
            {text({
              ja: '定義に誤りがあると、`defineLocales`を呼んだ時点で`TypeError`になります。エラー文はどれも`defineLocales:`で始まります。',
              en: 'A wrong definition throws a `TypeError` as soon as `defineLocales` is called. Every message starts with `defineLocales:`.',
            })}
          </Rich>
        </p>
        <ul>
          {[
            text({
              ja: 'ロケールが1つも無い：`no locale is defined`',
              en: 'No locale at all: `no locale is defined`',
            }),
            text({
              ja: '一覧に無い`default`：`the default "fr" is not in ["ja","en"]`',
              en: 'A `default` outside the list: `the default "fr" is not in ["ja","en"]`',
            }),
            text({
              ja: 'BCP 47ではないタグ：`"en_US" is not a BCP 47 language tag`',
              en: 'A tag that is not BCP 47: `"en_US" is not a BCP 47 language tag`',
            }),
            text({
              ja: '実行環境が知らないタイムゾーン：`the timeZone of "ja", "Asia/Tokio", is not a time zone`',
              en: 'A time zone the runtime does not know: `the timeZone of "ja", "Asia/Tokio", is not a time zone`',
            }),
            text({
              ja: '`ltr`と`rtl`以外の`dir`：`the dir of "ja", "auto", is neither "ltr" nor "rtl"`',
              en: 'A `dir` other than `ltr` and `rtl`: `the dir of "ja", "auto", is neither "ltr" nor "rtl"`',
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
              ja: '一覧に無い`default`、欠けた`timeZone`、`ltr`と`rtl`以外の`dir`は型エラーにもなります。BCP 47ではないタグと実行環境が知らないタイムゾーンは型では見つからず、この検査だけが見つけます。',
              en: 'A `default` outside the list, a missing `timeZone` and a `dir` other than `ltr` and `rtl` are type errors as well. A tag that is not BCP 47 and a time zone the runtime does not know pass the types; only this check catches them.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="members"
        title={text({
          ja: '定義が返すもの',
          en: 'What the definition returns',
        })}
      >
        <p>
          <Rich>
            {text({
              ja: '`defineLocales`が返す値には、一覧と、一覧から作った関数がまとまっています。使う場所では、この`locales`をimportします。',
              en: 'The value `defineLocales` returns holds the list and the functions made from it. Wherever one is needed, import `locales`.',
            })}
          </Rich>
        </p>
        <ul>
          {[
            text({
              ja: '`all`：書いた順に並んだタグの配列',
              en: '`all`: the tags, in the order written',
            }),
            text({
              ja: '`definitions`：ロケールごとの`{ timeZone, dir }`を持つ、渡したオブジェクトそのもの',
              en: '`definitions`: each locale’s `{ timeZone, dir }`, the object as given',
            }),
            text({
              ja: '`default`：既定のロケール',
              en: '`default`: the default locale',
            }),
            text({
              ja: '`is(value)`：一覧に含まれるかを確かめる型ガード（大文字と小文字を区別）',
              en: '`is(value)`: membership as a type guard; case-sensitive',
            }),
          ].map((item) => (
            <li key={item}>
              <Rich>{item}</Rich>
            </li>
          ))}
          <li>
            <Rich>
              {text({
                ja: '`negotiate`と`negotiateRequest`：訪問者の希望からロケールを選ぶ関数。詳しくは',
                en: '`negotiate` and `negotiateRequest`: functions that pick a locale from the visitor’s preferences. See ',
              })}
            </Rich>
            <PageLink path="/:locale/i18n/negotiate" />
            <Rich>{see}</Rich>
          </li>
          <li>
            <Rich>
              {text({
                ja: '`localize`と`delocalize`：pathnameにロケールの区間を付け外しする関数。詳しくは',
                en: '`localize` and `delocalize`: functions that put the locale segment on a pathname and take it off. See ',
              })}
            </Rich>
            <PageLink path="/:locale/i18n/switch" />
            <Rich>{see}</Rich>
          </li>
          <li>
            <Rich>
              {text({
                ja: '`params`と`run`、`getLocale`：`[locale]`の宣言と、今のロケールを設定して読むためのもの。詳しくは',
                en: '`params`, `run` and `getLocale`: the `[locale]` declaration, and setting and reading the current locale. See ',
              })}
            </Rich>
            <PageLink path="/:locale/i18n/routing" />
            <Rich>{see}</Rich>
          </li>
          <li>
            <Rich>
              {text({
                ja: '`@k8ordo/framework`のstaticモードでは、`src/routes/[locale]/paths.ts`で`all`を返します。書き方は',
                en: 'Under static mode of `@k8ordo/framework`, `src/routes/[locale]/paths.ts` returns `all`. Writing it is covered in ',
              })}
            </Rich>
            <PageLink path="/:locale/framework/params" />
            <Rich>{see}</Rich>
          </li>
          <li>
            <Rich>
              {text({
                ja: '`dateTimeFormat`など5つ：今のロケールで作った`Intl`のフォーマッタ。詳しくは',
                en: '`dateTimeFormat` and four more: `Intl` formatters for the current locale. See ',
              })}
            </Rich>
            <PageLink path="/:locale/i18n/formatting" />
            <Rich>{see}</Rich>
          </li>
        </ul>
        <p>
          <Rich>
            {text({
              ja: '引数と戻り値の型は',
              en: 'The argument and return types are listed under ',
            })}
          </Rich>
          <PageLink path="/:locale/i18n/reference" />
          <Rich>{see}</Rich>
        </p>
      </DocSection>
    </DocPage>
  );
}
