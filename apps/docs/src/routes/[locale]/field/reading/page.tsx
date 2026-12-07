import { text } from '@k8ordo/i18n';

import { CodeBlock } from '../../../../components/code-block';
import { DocPage, DocSection } from '../../../../components/doc-page';
import { Rich } from '../../../../components/rich';

const READ = `import { field, read } from '@k8ordo/field';

const body = field.object({
  title: field.string({ required: true, maxLength: 80 }),
  tags: field.list(field.string()),
});

const { value, issues } = read(body, await request.json());`;

const WRITE = `import { field, write } from '@k8ordo/field';

const page = field.integer({ min: 1, default: 1 });

write(page, 2); // ['2']
write(page, 1); // []
write(field.list(field.string()), ['a', 'b']); // ['a', 'b']
write(page, '2'); // null`;

const EXPLAIN = `import { explain } from '@k8ordo/field';

for (const issue of issues) {
  console.error(\`\${issue.path.join('.')}: \${explain(issue)}\`);
}
// title: is missing`;

export default function FieldReadingPage() {
  return (
    <DocPage
      introduction={text({
        ja: '宣言を受け取るパッケージが無い場所で、届いた値を宣言で読みます。URLに書く文字列を作り、拒んだ理由をログに書きます。',
        en: 'Read a value with a declaration where no package takes it. Spell a value as a URL holds it, and log why a value was refused.',
      })}
      path="/:locale/field/reading"
    >
      <DocSection
        id="read"
        title={text({ ja: '値の読み取り', en: 'Reading a value' })}
      >
        <CodeBlock code={READ} lang="ts" marks={{ 8: 'highlight' }} />
        <p>
          <Rich>
            {text({
              ja: '`read`は、置き場所が持つものをそのまま受け取ります。受け取るのは、文字列か、URLで繰り返したパラメータの文字列の配列か、JSONや`File`のような値そのものです。文字列の配列を受け取った種類は、先頭の文字列を読みます。',
              en: '`read` takes what a place holds as it is: a string, the strings of a repeated URL parameter, or the value itself, such as JSON or a `File`. A kind handed several strings reads the first.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '戻り値の`value`は、宣言に合わない部分を既定値に置き換えた値です。リストは読めた要素だけを残します。`issues`は拒んだ理由の一覧で、値までのキーとリストの位置、理由、拒んだ宣言を持ちます。',
              en: 'The `value` it returns has every refused part replaced by its default, and a list keeps only the items it read. `issues` lists the refusals, each with the keys and list indexes down to the value, the flag, and the declaration that refused it.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`value`の型は`unknown`です。拒んだ理由があるときは、`required`で`default`の無い値が`undefined`になるからです。`issues`が空のときに、宣言の型として扱います。',
              en: '`value` is typed `unknown`, because with an issue a `required` value with no default is `undefined`. Treat it as the declaration’s type once `issues` is empty.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`read`はエラーを投げません。値を既定値で補って使うか、`issues`を見て拒むかは、呼ぶ側が決めます。',
              en: '`read` never throws. Whether to use the value with defaults filled in, or to refuse it on its `issues`, is the caller’s choice.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="write"
        title={text({
          ja: 'URLに書く文字列',
          en: 'Spelling a value for a URL',
        })}
      >
        <CodeBlock code={WRITE} lang="ts" />
        <p>
          <Rich>
            {text({
              ja: '`write`は、値をURLのパラメータに書く文字列の配列にします。既定値なら空の配列、リストなら要素ごとに1つ、真偽値は`true`か`false`です。',
              en: '`write` turns a value into the strings a URL parameter holds: none at the default, one per item of a list, and `true` or `false` for a boolean.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '宣言で書けない値には`null`を返します。種類の違う値と、ファイルやオブジェクトのように文字列で書けない種類がそうです。`write`の結果を`read`で読むと、元の値に戻ります。',
              en: 'It returns `null` for a value the declaration cannot spell: a value of another kind, or a kind no string holds, such as a file or an object. `read` of what `write` returned gives the value back.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="explain"
        title={text({ ja: '拒んだ理由の説明', en: 'Explaining a refusal' })}
      >
        <CodeBlock code={EXPLAIN} lang="ts" />
        <p>
          <Rich>
            {text({
              ja: '`explain`は、拒んだ理由を開発者向けに英語で説明します。拒んだ値そのものは書かないので、秘密の値がログに残りません。',
              en: '`explain` words a refusal in English for the developer. It never writes the refused value, so a secret never lands in a log.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '訪問者に見せる文言ではありません。フォームでは、宣言の`messages`か組み込みの文言を出します。',
              en: 'It is not wording for a visitor: a form shows the declaration’s `messages` or its built-in words.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection id="flags" title={text({ ja: '拒む理由', en: 'Flags' })}>
        <p>
          <Rich>
            {text({
              ja: '拒む理由は、HTMLが同じ間違いに付ける`ValidityState`の名前です。リストの数には、`tooFew`と`tooMany`を足しています。',
              en: 'A refusal is named after the `ValidityState` flag HTML sets for the same mistake, plus `tooFew` and `tooMany` for a list’s count.',
            })}
          </Rich>
        </p>
        <ul>
          {[
            text({
              ja: '`valueMissing`：`required`で、値が無い。`false`の真偽値も含みます。',
              en: '`valueMissing`: `required`, and the value is absent, a `false` boolean included.',
            }),
            text({
              ja: '`typeMismatch`：種類が違う。メールアドレスでない、URLでない、`enum`の値でない、などです。',
              en: '`typeMismatch`: not the kind, such as not an email address, not a URL, or not one of an `enum`’s values.',
            }),
            text({
              ja: '`badInput`：数や日付、時刻として綴られていない。',
              en: '`badInput`: a number, a date or a time that is not spelled as one.',
            }),
            text({
              ja: '`tooShort`と`tooLong`：文字列が`minLength`より短い、`maxLength`より長い。',
              en: '`tooShort` and `tooLong`: text shorter than `minLength`, or longer than `maxLength`.',
            }),
            text({
              ja: '`patternMismatch`：文字列が`pattern`に合わない。',
              en: '`patternMismatch`: text the `pattern` does not match.',
            }),
            text({
              ja: '`rangeUnderflow`と`rangeOverflow`：`min`を下回る、`max`を上回る。',
              en: '`rangeUnderflow` and `rangeOverflow`: below `min`, or above `max`.',
            }),
            text({
              ja: '`stepMismatch`：`step`に乗らない。`integer`の小数も含みます。',
              en: '`stepMismatch`: not on `step`, a fraction for an `integer` included.',
            }),
            text({
              ja: '`tooFew`と`tooMany`：リストの要素が`min`より少ない、`max`より多い。',
              en: '`tooFew` and `tooMany`: a list with fewer items than its `min`, or more than its `max`.',
            }),
          ].map((flag) => (
            <li key={flag}>
              <Rich>{flag}</Rich>
            </li>
          ))}
        </ul>
      </DocSection>
    </DocPage>
  );
}
