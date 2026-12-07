import { text } from '@k8ordo/i18n';

import { ApiEntry } from '../../../../components/api-entry';
import { CodeBlock } from '../../../../components/code-block';
import { DocPage } from '../../../../components/doc-page';
import { PageLink } from '../../../../components/page-link';
import { Rich } from '../../../../components/rich';

import styles from '../../../../styles/pages/i18n/reference.module.css';
const FROM = '@k8ordo/i18n';
const FROM_NEXT = '@k8ordo/i18n/next';
const FROM_TESTING = '@k8ordo/i18n/testing';

const DEFINE_EXAMPLE = `export const locales = defineLocales({
  locales: {
    ja: { timeZone: 'Asia/Tokyo', dir: 'ltr' },
    en: { timeZone: 'America/New_York', dir: 'ltr' },
  },
  default: 'en',
});`;

const TEXT_EXAMPLE = `import { text } from '@k8ordo/i18n';

export function Header({ name }: { name: string }) {
  return (
    <header>
      <h1>{text({ ja: 'ホーム', en: 'Home' })}</h1>
      <p>
        {text({
          ja: \`こんにちは、\${name}さん\`,
          en: \`Hello, \${name}\`,
        })}
      </p>
    </header>
  );
}`;

const ACCEPT_EXAMPLE = `export default async function NewsPage() {
  await accept();
  const news = await loadNews();
  return <h1>{text({ ja: 'お知らせ', en: 'News' })}</h1>;
}`;

const PROVIDER_EXAMPLE = `<html dir={locales.definitions[locale].dir} lang={locale}>
  <body>
    <LocaleProvider>{children}</LocaleProvider>
  </body>
</html>`;

export default function I18nReferencePage() {
  return (
    <DocPage
      introduction={text({
        ja: '`@k8ordo/i18n`がexportする関数と型の一覧です。`@k8ordo/i18n`はServer ComponentとClient Componentのどちらからもimportできます。Next.js向けの部品は`@k8ordo/i18n/next`からimportします。',
        en: 'The functions and types `@k8ordo/i18n` exports. `@k8ordo/i18n` itself is imported from Server Components and Client Components alike; the parts for Next.js come from `@k8ordo/i18n/next`.',
      })}
      path="/:locale/i18n/reference"
    >
      <ApiEntry
        caveats={[
          text({
            ja: 'ロケールが1つも無い定義は、呼んだ時点で`defineLocales: no locale is defined`の`TypeError`になります。一覧に無い`default`と、BCP 47ではないタグも`TypeError`になります。欠けた`timeZone`や実行環境が知らない`timeZone`、`ltr`でも`rtl`でもない`dir`も`TypeError`です。エラー文は種類ごとに違います。',
            en: 'A definition with no locale throws a `TypeError`, `defineLocales: no locale is defined`, where it is called. A `default` outside the list and a tag that is not BCP 47 also throw a `TypeError`. So do a missing `timeZone`, a `timeZone` the runtime does not know, and a `dir` other than `ltr` or `rtl`. Each has its own message.',
          }),
          text({
            ja: '定義した集合は`globalThis`に登録されます。`text`はそこから既定のロケールを読みます。後から定義した集合が優先されるので、アプリで1回だけ呼びます。',
            en: 'The set is registered on `globalThis`, and `text` reads the default locale from there. The set defined last wins, so call it once per app.',
          }),
          text({
            ja: '`locales`のキーはリテラル型のまま推論されます。`as const`は要りません。',
            en: 'The keys of `locales` are inferred as literal types. No `as const` is needed.',
          }),
        ]}
        from={FROM}
        id="define-locales"
        name="defineLocales"
        params={[
          {
            name: 'options',
            type: 'LocalesOptions<S, D>',
            description: text({
              ja: 'ロケールの一覧`locales`と、既定のロケール`default`を持つオブジェクト。`LocalesOptions`を見てください。',
              en: 'An object with the list of locales, `locales`, and the default locale, `default`. See `LocalesOptions`.',
            }),
          },
        ]}
        returns={{
          type: 'Locales<L, D>',
          description: text({
            ja: 'ロケールの一覧と、一覧から作った関数や宣言をまとめた集合。',
            en: 'The set: the list of locales and the functions and declaration built from it.',
          }),
        }}
        signature={`defineLocales(
  options: LocalesOptions<S, D>,
): Locales<keyof S & string, D>`}
        summary={text({
          ja: 'アプリのロケールの集合を定義します。ロケールの一覧を使うものは、すべてこの戻り値から読みます。',
          en: 'Defines the app’s locale set. Everything that needs the list of locales reads it from this value.',
        })}
      >
        <CodeBlock code={DEFINE_EXAMPLE} lang="ts" title="src/i18n.ts" />
      </ApiEntry>

      <ApiEntry
        caveats={[
          text({
            ja: 'どのメンバーも`this`を使いません。`export const { getLocale } = locales`のように取り出して使えます。',
            en: 'No member uses `this`, so any of them can be taken out of the set, as in `export const { getLocale } = locales`.',
          }),
          text({
            ja: '`run`をブラウザで呼ぶと、`locales.run: in the browser the URL is the locale — navigate instead`のエラーになります。',
            en: 'Called in a browser, `run` throws `locales.run: in the browser the URL is the locale — navigate instead`.',
          }),
          text({
            ja: '`AsyncLocalStorage`を取り出せない（`process.getBuiltinModule`が無い）サーバーのランタイムでは、`run`がエラーになります。`@k8ordo/framework`がロケールを受け付けるときも同じです。エラー文は`this runtime has no AsyncLocalStorage to scope a locale to`を含みます。',
            en: 'On a server runtime that cannot reach `AsyncLocalStorage` (through `process.getBuiltinModule`), `run` throws, and so does `@k8ordo/framework` as it accepts a locale. The message includes `this runtime has no AsyncLocalStorage to scope a locale to`.',
          }),
        ]}
        fields={[
          {
            name: 'all',
            type: 'readonly L[]',
            description: text({
              ja: '書いた順に並んだタグ。',
              en: 'The tags, in the order written.',
            }),
          },
          {
            name: 'definitions',
            type: 'Readonly<Record<L, LocaleSettings>>',
            description: text({
              ja: 'ロケールごとの`{ timeZone, dir }`。`defineLocales`に渡したオブジェクトです。',
              en: 'Each locale’s `{ timeZone, dir }`: the object passed to `defineLocales`.',
            }),
          },
          {
            name: 'default',
            type: 'D',
            description: text({
              ja: '既定のロケール。どこにもロケールが指定されていないときと、言語の選択でどれも一致しなかったときに使います。',
              en: 'The default locale. It is used when nothing names a locale, and when negotiation matches none.',
            }),
          },
          {
            name: 'is',
            type: '(value: unknown) => value is L',
            description: text({
              ja: "一覧に含まれるかを確かめる型ガード。大文字と小文字を区別するので、`is('EN')`は`false`です。",
              en: "A type guard for membership in the list. It is case-sensitive: `is('EN')` is `false`.",
            }),
          },
          {
            name: 'negotiate',
            type: '(requested) => L',
            description: text({
              ja: '希望のタグの並びから、集合のロケールを1つ選びます。タグごとに同じタグ、次に同じ言語のロケールを探します。最後まで無ければ既定のロケールを返します。BCP 47ではないタグと`null`、`undefined`は読み飛ばします。',
              en: 'Picks one locale of the set from a list of preferred tags. Each tag is tried as an exact match, then by language. When nothing matches, the default is returned. A tag that is not BCP 47, `null` and `undefined` are skipped.',
            }),
          },
          {
            name: 'negotiateRequest',
            type: '(request, options?) => L',
            description: text({
              ja: 'リクエストのヘッダーからロケールを選びます。`options.chosen`の値を先に使い、次に`Accept-Language`のタグを重みの大きい順に読みます。`Request`のほか、`headers`を持つオブジェクトを渡せます。',
              en: 'Picks a locale from a request’s headers: the value of `options.chosen` first, then the tags of `Accept-Language`, highest weight first. It takes a `Request`, or any object with `headers`.',
            }),
          },
          {
            name: 'localize',
            type: '(pathname, locale) => string',
            description: text({
              ja: "pathnameのロケールの区間を置き換えます。先頭の区間がロケールでなければ、区間を付けます。`'/ja/ui'`と`'/ui'`は`'/en/ui'`に、`'/'`は`'/en'`になります。",
              en: "Replaces a pathname’s locale segment, or puts one in front when the first segment is not a locale. `'/ja/ui'` and `'/ui'` become `'/en/ui'`, and `'/'` becomes `'/en'`.",
            }),
          },
          {
            name: 'delocalize',
            type: '(pathname) => Delocalized<L>',
            description: text({
              ja: '先頭のロケールの区間を外し、`Delocalized`を返します。',
              en: 'Takes the leading locale segment off and returns a `Delocalized`.',
            }),
          },
          {
            name: 'params',
            type: 'Field<{ locale: L }, ObjectData>',
            description: text({
              ja: '`[locale]`の区間の宣言。`field.object({ locale: field.enum(all, { required: true }) })`で、集合に無いロケールを拒みます。データなので、それ自体はロケールを設定しません。',
              en: 'The `[locale]` segment’s declaration, `field.object({ locale: field.enum(all, { required: true }) })`, which refuses a locale outside the set. It is data, and sets no locale itself.',
            }),
          },
          {
            name: 'getLocale',
            type: '() => L',
            description: text({
              ja: '今のロケール。ブラウザではURLの先頭の区間、サーバーでは`[locale]`のルートが受け付けたか`run`に渡したロケールです。Next.jsでは最上位のレイアウトの`[locale]`です。どれも無ければ既定のロケールです。',
              en: 'The current locale: in the browser, the first segment of the URL; on the server, the locale a `[locale]` route accepted or `run` was given. Under Next.js, the root layout’s `[locale]`. When none names one, the default.',
            }),
          },
          {
            name: 'run',
            type: '(locale, fn) => T',
            description: text({
              ja: '`fn`をロケールが`locale`の状態で実行し、`fn`の戻り値を返します。`fn`から始まる非同期の処理にも及びます。サーバーでだけ使えます。',
              en: 'Runs `fn` with `locale` as the current locale and returns what `fn` returns. The async work `fn` starts is covered too. Server only.',
            }),
          },
          {
            name: 'dateTimeFormat …',
            type: 'IntlFormats',
            description: text({
              ja: '今のロケールの`Intl`のオブジェクトを返すメンバー。下の`IntlFormats`を見てください。',
              en: 'The members that return `Intl` objects for the current locale. See `IntlFormats` below.',
            }),
          },
        ]}
        from={FROM}
        id="locales"
        name="Locales"
        signature={`type Locales<L extends string, D extends L> =
  IntlFormats & {
    all: readonly L[];
    definitions: Readonly<Record<L, LocaleSettings>>;
    default: D;
    is: (value: unknown) => value is L;
    negotiate: (
      requested: Iterable<string | null | undefined>,
    ) => L;
    negotiateRequest: (
      request: { headers: Headers },
      options?: NegotiateRequestOptions,
    ) => L;
    localize: (pathname: string, locale: L) => string;
    delocalize: (pathname: string) => Delocalized<L>;
    params: Field<{ locale: L }, ObjectData>;
    getLocale: () => L;
    run: <T>(locale: L, fn: () => T) => T;
  };`}
        summary={text({
          ja: '`defineLocales`が返す集合の型です。`L`はタグの和集合、`D`は既定のロケールのタグです。',
          en: 'The type of the set `defineLocales` returns. `L` is the union of its tags, and `D` is the default locale’s tag.',
        })}
      />

      <ApiEntry
        caveats={[
          text({
            ja: 'ロケールとオプションの組ごとに1つだけ作り、2回目からは同じものを返します。オプションはJSONにして比べます。',
            en: 'One object is made per locale and options, and returned again after that. Options are compared by their JSON.',
          }),
          text({
            ja: 'どれもフックではありません。`text`と同じように今のロケールを読むので、Server ComponentでもClient Componentでも呼べます。',
            en: 'None of them is a hook. Each reads the current locale the way `text` does, so it can be called in a Server Component or a Client Component.',
          }),
        ]}
        fields={[
          {
            name: 'dateTimeFormat',
            type: '(options?) => Intl.DateTimeFormat',
            description: text({
              ja: '今のロケールと、そのロケールの`timeZone`で日時を表示する`Intl.DateTimeFormat`。',
              en: '`Intl.DateTimeFormat` in the current locale and that locale’s `timeZone`.',
            }),
          },
          {
            name: 'numberFormat',
            type: '(options?) => Intl.NumberFormat',
            description: text({
              ja: '今のロケールの`Intl.NumberFormat`。',
              en: '`Intl.NumberFormat` in the current locale.',
            }),
          },
          {
            name: 'relativeTimeFormat',
            type: '(options?) => Intl.RelativeTimeFormat',
            description: text({
              ja: '今のロケールの`Intl.RelativeTimeFormat`。',
              en: '`Intl.RelativeTimeFormat` in the current locale.',
            }),
          },
          {
            name: 'pluralRules',
            type: '(options?) => Intl.PluralRules',
            description: text({
              ja: '今のロケールの`Intl.PluralRules`。',
              en: '`Intl.PluralRules` in the current locale.',
            }),
          },
          {
            name: 'listFormat',
            type: '(options?) => Intl.ListFormat',
            description: text({
              ja: '今のロケールの`Intl.ListFormat`。',
              en: '`Intl.ListFormat` in the current locale.',
            }),
          },
        ]}
        from={FROM}
        id="intl-formats"
        name="IntlFormats"
        signature={`type IntlFormats = {
  dateTimeFormat: (
    options?: LocaleDateTimeFormatOptions,
  ) => Intl.DateTimeFormat;
  numberFormat: (
    options?: Intl.NumberFormatOptions,
  ) => Intl.NumberFormat;
  relativeTimeFormat: (
    options?: Intl.RelativeTimeFormatOptions,
  ) => Intl.RelativeTimeFormat;
  pluralRules: (
    options?: Intl.PluralRulesOptions,
  ) => Intl.PluralRules;
  listFormat: (options?: Intl.ListFormatOptions) => Intl.ListFormat;
};`}
        summary={text({
          ja: '集合のうち、今のロケールの`Intl`のオブジェクトを返すメンバーの型です。戻り値の`format`や`select`など、`Intl`のメソッドをそのまま呼べます。',
          en: 'The members of the set that return `Intl` objects for the current locale. What comes back is the `Intl` object itself, so `format`, `select` and the rest are called directly.',
        })}
      />

      <ApiEntry
        caveats={[
          text({
            ja: 'ロケールの型が`Register`に登録されていれば、ロケールが欠けた呼び出しは型エラーになります。一覧に無いロケールを書いた呼び出しも同じです。型で検出できなかった欠けは、呼んだ時点で`text: no text for "en" in ["ja"]`のような`TypeError`になります。',
            en: 'Once `Register` carries the locale type, a call missing a locale is a type error, and so is one naming a locale outside the list. A missing locale the types did not catch throws a `TypeError` such as `text: no text for "en" in ["ja"]` where `text` is called.',
          }),
          text({
            ja: 'どこにもロケールが指定されていないときは、既定のロケールの文を返します。集合が定義されていないところで呼ぶと、`text: no locale set is defined in this browser`（サーバーでは`on this server`）のエラーになります。エラー文は、集合を定義するモジュールをどこでimportするかを案内します。',
            en: 'When nothing names a locale, it returns the default locale’s text. Called where no set is defined, it throws `text: no locale set is defined in this browser` (`on this server` on a server), naming where to import the module that defines the set.',
          }),
          text({
            ja: '値は、コンポーネントの変数をテンプレートリテラルに書き込みます。ロケールに関数やオブジェクトを書くと型エラーになります。',
            en: 'A value is the component’s own variable, written into a template literal. A function or an object in a locale is a type error.',
          }),
          text({
            ja: 'モジュールのトップレベルで呼ぶと、読み込んだときのロケールの文で固定されます。トップレベルの呼び出しは、実行時にはエラーになりません。コンポーネントか、表示するときに呼ばれる関数の中で呼びます。',
            en: 'Called at the top level of a module, it keeps the text of the locale current as the module loaded, and nothing refuses that at run time. Call it in a component, or in a function called as the text is shown.',
          }),
          text({
            ja: '文字列か要素を返すので、Server ComponentからClient Componentへpropsとして渡せます。',
            en: 'It returns a string or an element, so a Server Component can pass the result to a Client Component as a prop.',
          }),
        ]}
        from={FROM}
        id="text"
        name="text"
        params={[
          {
            name: 'variants',
            type: 'Readonly<Record<RegisteredLocale, V>>',
            description: text({
              ja: 'ロケールごとの文。どのロケールも、文字列かReactの要素1つで書きます。',
              en: 'The text per locale: a string, or one React element, in every locale.',
            }),
          },
        ]}
        returns={{
          type: 'V',
          description: text({
            ja: '呼んだ時点のロケールの文。',
            en: 'The text for the locale current where it is called.',
          }),
        }}
        signature={`function text<V extends string | ReactElement>(
  variants: Readonly<Record<RegisteredLocale, V>>,
): V;`}
        summary={text({
          ja: '1つの文言を、すべてのロケールの文とともに書きます。呼んだ時点のロケールの文を返します。サーバーではリクエストのロケール、ブラウザではURLのロケールです。',
          en: 'Writes one piece of text with its version in every locale, and returns the one for the locale current where it is called: the request’s on a server, the URL’s in the browser.',
        })}
      >
        <CodeBlock
          code={TEXT_EXAMPLE}
          lang="tsx"
          title="src/components/header.tsx"
        />
        <p className={styles.example}>
          <Rich>
            {text({
              ja: 'テストとStorybookで集合を読み込む書き方は',
              en: 'Loading the set in tests and in Storybook is covered in ',
            })}
          </Rich>
          <PageLink path="/:locale/i18n/testing" />
          <Rich>{text({ ja: 'を見てください。', en: '.' })}</Rich>
        </p>
      </ApiEntry>

      <ApiEntry
        caveats={[
          text({
            ja: 'マージするための型なので、`type`でなく`interface`で書きます。',
            en: 'It exists to be merged, so it is an `interface`, not a `type`.',
          }),
          text({
            ja: 'ロケールの型が`Register`に登録されるまでは、`RegisteredLocale`がどのロケールも受け付けない型になり、すべての`text`の呼び出しが型エラーになります。`string`を登録したときも同じです。',
            en: 'Until `Register` carries the locale type, `RegisteredLocale` accepts no locale, and every `text` call is a type error. Registering `string` is refused the same way.',
          }),
        ]}
        from={FROM}
        id="register"
        name="Register"
        signature={`declare module '@k8ordo/i18n' {
  interface Register {
    locale: LocaleOf<typeof locales>;
  }
}`}
        summary={text({
          ja: 'アプリのロケールの型をパッケージに伝える宣言です。アプリで1回だけ手で書きます。`@k8ordo/framework`のアプリでは、`src/i18n.ts`がexportする`locales`から生成されます。',
          en: 'The declaration that tells the package the app’s locale type. Write it once per app by hand; in an `@k8ordo/framework` app it is generated from the `locales` that `src/i18n.ts` exports.',
        })}
      />

      <ApiEntry
        from={FROM}
        id="registered-locale"
        name="RegisteredLocale"
        signature={`type RegisteredLocale = Register extends {
  locale: infer L extends string;
}
  ? L
  : string;`}
        summary={text({
          ja: '`Register`に登録されたロケールの和集合です。',
          en: 'The union of the locales in `Register`.',
        })}
      />

      <ApiEntry
        from={FROM}
        id="locale-of"
        name="LocaleOf"
        signature={`type LocaleOf<Ls> =
  Ls extends Locales<infer L, infer _D> ? L : never;`}
        summary={text({
          ja: '集合のタグの和集合を取り出します。`Register`の`locale`もこの型です。',
          en: 'The union of a set’s tags. It is also what `Register`’s `locale` is set to.',
        })}
      />

      <ApiEntry
        fields={[
          {
            name: 'timeZone',
            type: 'string',
            description: text({
              ja: 'そのロケールの日付を表示するIANAのタイムゾーン。サーバーでもブラウザでも同じタイムゾーンで表示するので、日付がずれません。',
              en: 'The IANA time zone the locale’s dates are shown in. The server and every browser use the same one, so a date reads the same on both.',
            }),
          },
          {
            name: 'dir',
            type: "'ltr' | 'rtl'",
            description: text({
              ja: 'そのロケールの文字の向き。`<html dir>`に使います。',
              en: 'The direction the locale’s text runs in, for `<html dir>`.',
            }),
          },
        ]}
        from={FROM}
        id="locale-settings"
        name="LocaleSettings"
        signature={`type LocaleSettings = {
  timeZone: string;
  dir: 'ltr' | 'rtl';
};`}
        summary={text({
          ja: 'ロケールごとに書く情報の型です。どちらも実行環境からは導かず、アプリが書きます。',
          en: 'What the app states for each locale. Neither value is derived from the runtime.',
        })}
      />

      <ApiEntry
        fields={[
          {
            name: 'locales',
            type: 'S',
            description: text({
              ja: 'ロケールのタグをキーに、そのロケールの`timeZone`と`dir`を値にしたオブジェクト。タグはBCP 47で書きます。書いた順が`all`の順になります。',
              en: 'An object keyed by locale tag. Each value holds that locale’s `timeZone` and `dir`. Tags are BCP 47, and the order written is the order of `all`.',
            }),
          },
          {
            name: 'default',
            type: 'D',
            description: text({
              ja: '既定のロケール。一覧のタグから選びます。省くと先頭に書いたロケールです。',
              en: 'The default locale. It must be one of the list. Without it, the first locale written.',
            }),
          },
        ]}
        from={FROM}
        id="locales-options"
        name="LocalesOptions"
        signature={`type LocalesOptions<
  S extends Readonly<Record<string, LocaleSettings>>,
  D extends keyof S & string,
> = { locales: S; default?: D };`}
        summary={text({
          ja: '`defineLocales`に渡すオブジェクトの型です。',
          en: 'The type of the object `defineLocales` takes.',
        })}
      />

      <ApiEntry
        fields={[
          {
            name: 'chosen',
            type: 'string | null | undefined',
            description: text({
              ja: "訪問者が前に選んだ言語。アプリが読んだ値を渡します（`cookies().get('locale')`など）。`null`か`undefined`なら、`Accept-Language`だけを読みます。",
              en: "The language the visitor chose before, as the app read it (`cookies().get('locale')`, say). With `null` or `undefined`, only `Accept-Language` is read.",
            }),
          },
        ]}
        from={FROM}
        id="negotiate-request-options"
        name="NegotiateRequestOptions"
        signature={`type NegotiateRequestOptions = {
  chosen?: string | null | undefined;
};`}
        summary={text({
          ja: '`negotiateRequest`の2つ目の引数の型です。',
          en: 'The type of `negotiateRequest`’s second argument.',
        })}
      />

      <ApiEntry
        fields={[
          {
            name: 'locale',
            type: 'L | null',
            description: text({
              ja: '先頭の区間が示すロケール。先頭の区間がロケールでなければ`null`。',
              en: 'The locale the first segment names, or `null` when it names none.',
            }),
          },
          {
            name: 'pathname',
            type: 'string',
            description: text({
              ja: '区間を外した残りのpathname。ロケールの区間しか無いときは`/`です。',
              en: 'The pathname with the segment taken off. `/` when there was nothing else.',
            }),
          },
        ]}
        from={FROM}
        id="delocalized"
        name="Delocalized"
        signature={`type Delocalized<L extends string> = {
  locale: L | null;
  pathname: string;
};`}
        summary={text({
          ja: '`delocalize`が返す値の型です。',
          en: 'The type of what `delocalize` returns.',
        })}
      />

      <ApiEntry
        caveats={[
          text({
            ja: '`as`で`timeZone`を通しても、ロケールの`timeZone`で上書きします。',
            en: 'A `timeZone` forced through with `as` is overridden by the locale’s.',
          }),
        ]}
        from={FROM}
        id="locale-date-time-format-options"
        name="LocaleDateTimeFormatOptions"
        signature={`type LocaleDateTimeFormatOptions = Intl.DateTimeFormatOptions & {
  timeZone?: never;
};`}
        summary={text({
          ja: '`dateTimeFormat`のオプションの型です。`Intl.DateTimeFormatOptions`から`timeZone`だけを除いた型です。',
          en: 'The options of `dateTimeFormat`: `Intl.DateTimeFormatOptions` without `timeZone`.',
        })}
      />

      <ApiEntry
        caveats={[
          text({
            ja: '待たずに`await`の後で`text`を呼ぶと、`@k8ordo/i18n/next: text was read after an await`で始まるエラーになります。',
            en: '`text` called after an `await` without it throws an error starting `@k8ordo/i18n/next: text was read after an await`.',
          }),
          text({
            ja: 'Server ActionとRoute Handlerの中で呼ぶと、`accept: not inside a Server Component render`で始まるエラーになります。そこでは`locales.run`を使います。',
            en: 'Called in a Server Action or a Route Handler, it throws an error starting `accept: not inside a Server Component render`. Use `locales.run` there.',
          }),
          text({
            ja: '集合に無い`[locale]`は`notFound()`になります。',
            en: 'A `[locale]` outside the set is `notFound()`.',
          }),
        ]}
        from={FROM_NEXT}
        id="accept"
        name="accept"
        signature="accept(): Promise<void>"
        summary={text({
          ja: '最上位のレイアウトの`[locale]`を、このリクエストの残りのために読みます。asyncのServer Componentと`generateMetadata`は、最初にこれを待ちます。',
          en: 'Reads the root layout’s `[locale]` for the rest of the request. An async Server Component and `generateMetadata` await it first.',
        })}
      >
        <CodeBlock
          code={ACCEPT_EXAMPLE}
          lang="tsx"
          title="src/app/[locale]/news/page.tsx"
        />
      </ApiEntry>

      <ApiEntry
        caveats={[
          text({
            ja: 'ブラウザのClient Componentは、URLではなく`LocaleProvider`が最後に描いたロケールを読みます。Next.jsはソフトナビゲーションで次のページを描く間も、URLを前のページのままにするからです。',
            en: 'A Client Component in the browser reads the locale `LocaleProvider` last rendered, not the URL: Next.js keeps the URL on the page being left while it renders the next one in a soft navigation.',
          }),
        ]}
        from={FROM_NEXT}
        id="locale-provider"
        name="LocaleProvider"
        signature="function LocaleProvider(props: { children: ReactNode }): Promise<ReactNode>"
        summary={text({
          ja: '最上位のレイアウトの`[locale]`を、その下のClient Componentに渡します。`app/[locale]/layout.tsx`で、`<body>`の中を1回だけ包みます。',
          en: 'Hands the root layout’s `[locale]` to the Client Components below it. Placed once, around `<body>`’s children in `app/[locale]/layout.tsx`.',
        })}
      >
        <CodeBlock
          code={PROVIDER_EXAMPLE}
          lang="tsx"
          title="src/app/[locale]/layout.tsx"
        />
      </ApiEntry>

      <ApiEntry
        from={FROM_TESTING}
        id="reset-locales"
        name="resetLocales"
        signature="resetLocales(): void"
        summary={text({
          ja: '`defineLocales`が`globalThis`に登録した集合と、サーバーでロケールを持つストレージを消します。後に動くものは、集合を定義していないアプリとして読みます。',
          en: 'Forgets the set `defineLocales` registered on `globalThis` and the server’s storage of the locale, so what runs next reads as an app that defines no set.',
        })}
      />
    </DocPage>
  );
}
