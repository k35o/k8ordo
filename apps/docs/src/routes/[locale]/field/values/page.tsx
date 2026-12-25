import { text } from '@k8ordo/i18n';

import { Remark } from '../../../../components/aside';
import { CodeCard } from '../../../../components/code-card';
import { LearnPage, LearnSection } from '../../../../components/learn-page';
import { Rich } from '../../../../components/rich';

const KINDS = `field.string({ maxLength: 100 });
field.email({ required: true });
field.integer({ min: 1, default: 1 });
field.boolean();
field.enum(['new', 'old'], { default: 'new' });
field.date({ min: '2026-01-01' });
field.list(field.enum(['sale', 'new']), { max: 2 });
field.object({ min: field.integer(), max: field.integer() });`;

const DEFAULTS = `const booking = {
  name: field.string(),
  guests: field.integer({ min: 1, default: 1 }),
  date: field.date({ required: true }),
  time: field.time(),
};

type Booking = ValuesOf<typeof booking>;`;

const MISTAKE = `field.integer({ min: 1, default: 0 });`;

export default function FieldValuesPage() {
  const kindsTitle = text({ ja: '種類', en: 'Kinds' });
  const defaultsAndRequired = text({
    ja: 'デフォルト値と必須',
    en: 'Defaults and required',
  });
  const mistakesInADeclaration = text({
    ja: '宣言の間違い',
    en: 'Mistakes in a declaration',
  });
  return (
    <LearnPage
      introduction={text({
        ja: '値の種類ごとに宣言を書き、値が無いときに何を読むかを決めます。',
        en: 'Declare each kind of value, and decide what an absent value reads as.',
      })}
      path="/:locale/field/values"
    >
      <LearnSection id="kinds" title={kindsTitle}>
        <CodeCard code={KINDS} lang="ts" />
        <p>
          <Rich>
            {text({
              ja: "`field`は、値の種類ごとに関数を持ちます。読み方は、ブラウザの`<input>`に合わせてあります。たとえば数は、`'2e1'`を`20`と読み、`'0x10'`を`badInput`のエラーにします。",
              en: "`field` has a builder for each kind of value, and reads values as the browser’s `<input>` does. A number reads `'2e1'` as `20`, and refuses `'0x10'` as `badInput`.",
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: "日付と時刻は、`'2026-01-31'`のような文字列のまま読みます。`Date`にはしません。",
              en: "Dates and times stay strings such as `'2026-01-31'`, never a `Date`.",
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`field.list`は項目を、`field.object`はキーごとの値を、中に書いた宣言で読みます。',
              en: '`field.list` reads each item, and `field.object` each key, through the declarations inside.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="default" title={defaultsAndRequired}>
        <CodeCard code={DEFAULTS} lang="ts" marks={[3, 4]} />
        <p>
          <Rich>
            {text({
              ja: "フォームとURLで値が無いとは、キーが無いことと、テキスト以外の`''`です。値が無いときは`default`を読み、`default`が無ければ種類ごとの空の値を読みます。例の`guests`は`1`、`name`は`''`です。",
              en: "In a form and a URL, a value is absent when its key is, or when it is `''` for any kind but text. It reads as `default`, else as the kind’s empty value. Here `guests` reads as `1` and `name` as `''`.",
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: "`string`や`email`のようなテキストの空の値は`''`、真偽値は`false`、リストは`[]`です。ほかの種類には空の値が無く、`time`のように`undefined`になります。",
              en: "The empty value is `''` for text, `false` for a boolean and `[]` for a list. The other kinds have none, so `time` reads as `undefined`.",
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`required: true`は、無い値を`valueMissing`のエラーにします。`default`か`required: true`があると、値の型から`undefined`が消えます。`Booking`の`date`は`string`、`time`は`string | undefined`です。',
              en: '`required: true` refuses an absent value as `valueMissing`. With a `default` or `required: true`, the value’s type has no `undefined`: in `Booking`, `date` is `string` and `time` is `string | undefined`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`read`と`toStandardSchema`でJSONの値を読むときは、`default`の無いキーが欠けていればエラーです。省けるキーは`field.optional`で包みます。',
              en: 'Read as JSON, by `read` or `toStandardSchema`, an absent key without a `default` is refused. Wrap one that may be left out in `field.optional`.',
            })}
          </Rich>
        </p>
        <Remark>
          <p>
            <Rich>
              {text({
                ja: "テキストの`''`は値なので、`default`があっても`''`と読みます。",
                en: "For text, `''` is a value, and reads as `''` even with a `default`.",
              })}
            </Rich>
          </p>
        </Remark>
      </LearnSection>
      <LearnSection id="mistake" title={mistakesInADeclaration}>
        <CodeCard code={MISTAKE} lang="ts" />
        <p>
          <Rich>
            {text({
              ja: '宣言の間違いは、`field`の関数を呼んだ時点で`TypeError`になります。メッセージは、`field.integer:`のように関数の名前で始まります。',
              en: 'A mistake in a declaration throws a `TypeError` where the builder is called. The message starts with the builder’s name, such as `field.integer:`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'デフォルト値も、宣言の制約で確かめます。例のデフォルト値`0`は`min: 1`より小さいので、`rangeUnderflow`を含むメッセージのエラーになります。',
              en: 'The default is checked by the declaration’s own constraints. The `0` here is below `min: 1`, so the message names `rangeUnderflow`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'その種類に無いオプションや、`field.enum`の値に無いデフォルト値は、型エラーにもなります。',
              en: 'An unknown option, or an enum default outside its values, is a type error as well.',
            })}
          </Rich>
        </p>
      </LearnSection>
    </LearnPage>
  );
}
