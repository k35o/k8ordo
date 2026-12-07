import { text } from '@k8ordo/i18n';

import { CodeBlock } from '../../../components/code-block';
import { LandingClaim, LandingHero } from '../../../components/landing';

import styles from '../../../styles/pages/field.module.css';

const HERO_DECLARE = `import { field } from '@k8ordo/field';

export const filter = {
  q: field.string({ maxLength: 100 }),
  page: field.integer({ min: 1, default: 1 }),
  sort: field.enum(['new', 'price'], { default: 'new' }),
};`;

const HERO_TYPE = `type Filter = ValuesOf<typeof filter>;
// { q: string; page: number; sort: 'new' | 'price' }`;

const CLAIM_DATA = `field.integer({ min: 1, default: 1 });
// { '~kind': 'integer', min: 1, default: 1 }`;

const CLAIM_TYPES = `field.integer(); // number | undefined
field.integer({ default: 1 }); // number
field.enum(['new', 'price']); // 'new' | 'price' | undefined`;

const CLAIM_FLAGS = `read(field.integer({ min: 1 }), '0').issues;
// [{ path: [], flag: 'rangeUnderflow', … }]

explain(issues[0]);
// 'is below 1'`;

export default function FieldPage() {
  return (
    <div className={styles.root}>
      <LandingHero
        code={
          <>
            <CodeBlock
              code={HERO_DECLARE}
              lang="ts"
              title="src/lib/filter.ts"
            />
            <CodeBlock code={HERO_TYPE} lang="ts" />
          </>
        }
        directory="field"
        install="@k8ordo/field"
        name="@k8ordo/field"
        tagline={text({
          ja: '種類と制約を1回だけ書く、値の宣言',
          en: 'A value’s kind and constraints, declared once',
        })}
      />
      <LandingClaim
        body={[
          text({
            ja: "`field.integer({ min: 1, default: 1 })`が返すのは、`{ '~kind': 'integer', min: 1, default: 1 }`という凍結したオブジェクトです。関数もクラスも持ちません。",
            en: "`field.integer({ min: 1, default: 1 })` returns `{ '~kind': 'integer', min: 1, default: 1 }`, a frozen object. It holds no function and no class.",
          }),
          text({
            ja: 'どのパッケージも同じデータを読むので、1つの宣言を2つの場所で使えます。読み取りの変換やunionはありません。日付は`YYYY-MM-DD`の文字列のまま読みます。',
            en: 'Every package reads the same data, so one declaration can serve two places. There is no transform and no union. A date is read as its `YYYY-MM-DD` string.',
          }),
        ]}
        title={text({ ja: 'ただのデータ', en: 'Plain data' })}
      >
        <CodeBlock code={CLAIM_DATA} lang="ts" />
      </LandingClaim>
      <LandingClaim
        body={[
          text({
            ja: '`ValueOf`と`ValuesOf`が、宣言が読む値の型を返します。`default`か`required: true`があれば`undefined`が外れ、`enum`の値は`as const`なしでリテラルの型になります。',
            en: '`ValueOf` and `ValuesOf` give the type of what a declaration reads. A `default` or `required: true` drops `undefined`, and an `enum`’s values are literal types without `as const`.',
          }),
          text({
            ja: '種類が取らないオプションは型エラーです。`max`より大きい`min`のような矛盾は、宣言を作った時点でエラーになります。',
            en: 'An option the kind does not take is a type error. A contradiction such as `min` above `max` throws where the declaration is built.',
          }),
        ]}
        title={text({
          ja: '宣言から決まる値の型',
          en: 'Value types from the declaration',
        })}
      >
        <CodeBlock code={CLAIM_TYPES} lang="ts" />
      </LandingClaim>
      <LandingClaim
        body={[
          text({
            ja: '値を拒む理由は、HTMLの`ValidityState`と同じ`tooShort`や`rangeUnderflow`で表します。フォームでは、ブラウザとサーバーで同じ文言を出せます。',
            en: 'A refusal is named by the same flag HTML’s `ValidityState` uses, such as `tooShort` or `rangeUnderflow`. A form shows one message for it on both the browser and the server.',
          }),
          text({
            ja: '`read`はエラーを投げず、読めた値と拒んだ理由の一覧を返します。`explain`は拒んだ理由を英語で説明し、値そのものは書きません。',
            en: '`read` never throws: it returns what it read and the list of refusals. `explain` words a refusal in English without the value itself.',
          }),
        ]}
        title={text({
          ja: 'ブラウザと同じ理由の名前',
          en: 'Refusals named as the browser names them',
        })}
      >
        <CodeBlock code={CLAIM_FLAGS} lang="ts" />
      </LandingClaim>
    </div>
  );
}
