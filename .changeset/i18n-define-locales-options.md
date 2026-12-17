---
"@k8ordo/i18n": major
---

`defineLocales`は、ロケールの一覧と既定のロケールを1つのオブジェクトで受け取るようにしました。ほかのパッケージの`defineX({ … })`と同じ形です。あわせて、ロケールの設定から`dir`を消しました。文字の向きはタグから`Intl.Locale#getTextInfo`で決まり、これまでどおり`locales.definitions[locale].dir`で読めます。`getTextInfo`がFirefox 153で4つのブラウザにそろい、Baseline newly availableになったので、宣言させる理由がなくなりました。

- 1つのロケールの設定の型は、`LocaleDefinition`から`LocaleSettings`に名前を変えました。`LocaleSettings`は`{ timeZone }`だけで、`definitions`の型は`LocaleSettings & { dir }`です。
- 型の`LocalesOptions`は、`defineLocales`が受け取るオブジェクト全体（`{ locales, default }`）の型になりました。
- 前の形で呼ぶと、`defineLocales: no locales — list them as { locales: { ja: { timeZone }, … } }`のTypeErrorになります。
- 設定に`dir`が残っていると型エラーになり、実行時は`defineLocales: the settings of "ja" have dir, which a locale does not take — it takes timeZone`のTypeErrorになります。

移行: ロケールの一覧を`locales`の下に移し、既定のロケールを同じオブジェクトの`default`に書きます。各ロケールの`dir`は消します。

```ts
// 前
export const locales = defineLocales(
  {
    ja: { timeZone: 'Asia/Tokyo', dir: 'ltr' },
    en: { timeZone: 'UTC', dir: 'ltr' },
  },
  { default: 'en' },
);

// 後
export const locales = defineLocales({
  locales: {
    ja: { timeZone: 'Asia/Tokyo' },
    en: { timeZone: 'UTC' },
  },
  default: 'en',
});
```
