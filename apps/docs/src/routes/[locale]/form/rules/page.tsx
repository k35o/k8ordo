import { prepareForm } from '@k8ordo/form/server';
import { text } from '@k8ordo/i18n';

import { Pitfall } from '../../../../components/callout';
import { CodeBlock } from '../../../../components/code-block';
import { DocPage, DocSection } from '../../../../components/doc-page';
import { PageLink } from '../../../../components/page-link';
import { Playground } from '../../../../components/playground';
import { Rich } from '../../../../components/rich';
import { reviewForm } from '../../../../demos/form/rules/review-definition';
import { ReviewDemo } from '../../../../demos/form/rules/review-demo';

const DECLARE = `export const signup = defineForm({
  fields: {
    password: field.password({ required: true, minLength: 8 }),
    confirm: field.password({ required: true }),
  },
  rules: [sameAs('confirm', 'password', 'The passwords do not match')],
});

prepareForm(signup);
parseForm(signup, formData);`;

const KINDS = `defineForm({
  fields: { … },
  rules: [
    sameAs('confirm', 'password', 'The passwords do not match'),
    requiredWhen('reason', 'status', 'rejected', 'Give a reason'),
  ],
});`;

const GROUP_COUNT = `topics: field.list(field.enum(['css', 'react', 'a11y']), {
  min: 2,
  messages: { tooFew: 'Pick at least two' },
}),`;

const LOCALE = `import { text } from '@k8ordo/i18n';

export const signup = defineForm({
  fields: { … },
  rules: [
    sameAs('confirm', 'password', () =>
      text({
        ja: 'パスワードが一致しません',
        en: 'The passwords do not match',
      }),
    ),
    requiredWhen('company', 'plan', 'business', () =>
      text({
        ja: '会社名を入力してください',
        en: 'Enter the company name',
      }),
    ),
  ],
});`;

const REFINE = `const parsed = parseForm(eventForm, formData);
if (!parsed.success) return parsed.state;

const { start, end } = parsed.data;
if (end < start) {
  return {
    ...parsed.state,
    errors: { end: 'The end comes before the start' },
  };
}`;

export default function FormRulesPage() {
  // 文言はロケールに従うので、描画のたびに導く
  const reviewFields = prepareForm(reviewForm);

  return (
    <DocPage
      introduction={text({
        ja: 'パスワードの確認や「却下のときだけ理由を求める」のように、複数の入力欄にまたがる検証をルールとして宣言します。ルールはブラウザとサーバーで同じ判定になります。',
        en: 'Declare checks that span several fields, such as a password confirmation or “a reason only when rejecting”, as rules. A rule gives the same verdict in the browser and on the server.',
      })}
      path="/:locale/form/rules"
    >
      <DocSection
        id="declare"
        title={text({ ja: 'ルールの宣言', en: 'Declaring a rule' })}
      >
        <CodeBlock
          callouts={{
            6: text({
              ja: '入力欄の横にルールを並べる',
              en: 'Rules next to the fields',
            }),
            9: text({
              ja: 'ルールも定義と一緒に渡る',
              en: 'The rules travel with the definition',
            }),
          }}
          code={DECLARE}
          lang="ts"
          marks={{ 6: 'highlight' }}
        />
        <p>
          <Rich>
            {text({
              ja: 'ルールの配列は、`defineForm`の`fields`の横に`rules`として書きます。ページの描画の中の`prepareForm`も、Server Actionの`parseForm`も、入力欄と一緒にルールを読みます。',
              en: 'Write the array of rules as `rules`, next to `defineForm`’s `fields`. `prepareForm` in the page’s render and `parseForm` in the Server Action read the rules along with the fields.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'ルールはデータなので、入力欄の情報と一緒にブラウザへ送られます。',
              en: 'Rules are plain data, so they are sent to the browser with the fields.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'ルールに書くフィールド名は、`fields`のパスの型で確かめられます。無い名前を書くと型エラーになります。',
              en: 'The field names in a rule are checked against the paths of `fields`. A name the form does not have is a type error.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="kinds"
        title={text({ ja: '用意されているルール', en: 'Available rules' })}
      >
        <CodeBlock code={KINDS} lang="ts" />
        <ul>
          <li>
            <Rich>
              {text({
                ja: '`sameAs(field, other, message)`：`field`の値が`other`の値と同じであることを求めます。パスワードの確認に使います。',
                en: '`sameAs(field, other, message)`: `field` must equal `other`. Use it to confirm a password.',
              })}
            </Rich>
          </li>
          <li>
            <Rich>
              {text({
                ja: '`requiredWhen(field, when, equals, message)`：`when`の値が`equals`のときだけ、`field`を必須にします。',
                en: '`requiredWhen(field, when, equals, message)`: `field` is required only when `when` is `equals`.',
              })}
            </Rich>
          </li>
        </ul>
        <CodeBlock code={GROUP_COUNT} lang="ts" marks={{ 2: 'highlight' }} />
        <p>
          <Rich>
            {text({
              ja: 'チェックボックスの集まりで選べる個数は、ルールではなく`field.list()`の`min`と`max`で書きます。HTMLの属性にはならないので、`prepareForm`がブラウザで確かめるルールとして導きます。文言は`tooFew`と`tooMany`のものです。',
              en: 'How many boxes of a checkbox group may be checked is the `min` and `max` of its `field.list()`, not a rule. No HTML attribute carries it, so `prepareForm` derives it as a rule the browser runs, worded as `tooFew` and `tooMany`.',
            })}
          </Rich>
        </p>
      </DocSection>

      <Playground
        description={text({
          ja: '「却下」のときだけ理由が必須になり、観点を2つ以上選ぶ必要がある審査フォームです。',
          en: 'A review form where the reason is required only for “Reject”, and at least two aspects must be checked.',
        })}
        id="demo"
        steps={[
          text({
            ja: '観点を2つ選び、判定で「却下」を選びます。理由を空のまま「送信」を押すと、理由の入力欄にエラーが出ます。',
            en: 'Check two aspects and choose “Reject”. Leave the reason empty and press “Submit”: the reason field shows an error.',
          }),
          text({
            ja: '判定を「承認」に戻すと、理由のエラーは消えます。',
            en: 'Switch back to “Accept”. The error on the reason goes away.',
          }),
          text({
            ja: '観点を1つだけにして送信すると、2つ以上選ぶよう求めるエラーが出ます。',
            en: 'Leave only one aspect checked and submit. The error asks for at least two.',
          }),
        ]}
        title={text({ ja: '審査フォームのデモ', en: 'Review form demo' })}
      >
        <ReviewDemo fields={reviewFields} />
      </Playground>

      <DocSection
        id="same"
        title={text({
          ja: 'ブラウザとサーバーの判定',
          en: 'Browser and server',
        })}
      >
        <p>
          <Rich>
            {text({
              ja: 'ブラウザは入力中のフォームを、サーバーは送信された値を同じ処理で確かめます。',
              en: 'The browser checks the live form and the server checks the submission, with the same evaluator.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'ブラウザでは、ルールを満たさない入力欄に`setCustomValidity`でエラーを付けます。組み込みの検証と同じ扱いなので、`:user-invalid`に一致します。文言はほかのエラーと同じく入力欄の`error`で受け取ります。',
              en: 'In the browser, a field that fails a rule gets its error through `setCustomValidity`. It behaves like a built-in check: `:user-invalid` matches, and the message comes through the field’s `error` like any other.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '1つの入力欄が複数のルールを満たさないときは、先に宣言したルールの文言を表示します。',
              en: 'When one field fails several rules, the message of the rule declared first is shown.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="locale"
        title={text({ ja: '文言の翻訳', en: 'Translated wording' })}
      >
        <CodeBlock
          code={LOCALE}
          lang="ts"
          marks={{ 6: 'highlight', 12: 'highlight' }}
          title="src/lib/signup-definition.ts"
        />
        <p>
          <Rich>
            {text({
              ja: 'ルールの文言には、`text`を呼ぶ関数を渡します。ブラウザで出す文言は、`prepareForm`を呼んだときのロケールで決まります。',
              en: 'Give a rule a function that calls `text` as its message. The wording the browser shows is fixed in the locale current when `prepareForm` runs.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '入力欄の`messages`と同じ仕組みです。関数で渡す理由と、`prepareForm`を呼ぶ場所は',
              en: 'It works the same way as a field’s `messages`. Why it is a function, and where to call `prepareForm`, are covered in ',
            })}
          </Rich>
          <PageLink path="/:locale/form/errors" />
          <Rich>{text({ ja: 'を見てください。', en: '.' })}</Rich>
        </p>
      </DocSection>

      <DocSection
        id="refine"
        title={text({
          ja: 'ルールで書けない検証',
          en: 'Checks outside the rules',
        })}
      >
        <CodeBlock code={REFINE} lang="ts" marks={{ 8: 'highlight' }} />
        <p>
          <Rich>
            {text({
              ja: '宣言にもルールにも、関数で値を確かめる書き方はありません。2つのルールで書けない検証は、`parseForm`が通ったあとにServer Actionの中で書きます。',
              en: 'Neither a declaration nor a rule takes a function that checks a value. Write any check the two rules cannot express in the Server Action, after `parseForm` succeeds.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'エラーを入力欄に付けるときは、`parsed.state`に`errors`を足して返します。送信された値と新しい`token`が残るので、入力した値が戻り、フォーカスがその入力欄に移ります。どの入力欄のものでもないエラーは`formError`で返すと、`form.formError`に入ります。',
              en: 'To put the error on a field, return `parsed.state` with `errors` added. The submitted values and the fresh `token` stay, so the form keeps what was typed and focus moves to that field. An error no field owns goes back as `formError`, and arrives in `form.formError`.',
            })}
          </Rich>
        </p>
        <Pitfall>
          <p>
            <Rich>
              {text({
                ja: 'Server Actionの中の検証は、ブラウザでは動きません。入力欄から離れても何も表示されず、送信したあとにサーバーが返したときに初めてエラーになります。',
                en: 'A check in the Server Action does not run in the browser. Leaving the field shows nothing, and the error appears only once the server answers the submission.',
              })}
            </Rich>
          </p>
        </Pitfall>
      </DocSection>
    </DocPage>
  );
}
