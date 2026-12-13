---
'@k8ordo/i18n': major
---

`defineLocales`のロケールの設定から`dir`を消しました。文字の向きはタグから`Intl.Locale#getTextInfo`で決まり、これまでどおり`locales.definitions[locale].dir`で読めます。`getTextInfo`がFirefox 153で4つのブラウザにそろい、Baseline newly availableになったので、宣言させる理由がなくなりました。

移行: 各ロケールの`dir`を消してください。残っていると型エラーになり、実行時は`defineLocales: the settings of "ja" have dir, which a locale does not take — it takes timeZone`のTypeErrorになります。`LocaleSettings`は`{ timeZone }`だけになり、`definitions`の型は`LocaleSettings & { dir }`になりました。
