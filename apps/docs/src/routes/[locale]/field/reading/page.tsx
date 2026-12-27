import { text } from '@k8ordo/i18n';

import { CodeCard } from '../../../../components/code-card';
import { LearnPage, LearnSection } from '../../../../components/learn-page';
import { Rich } from '../../../../components/rich';

const READ = `import { field, read } from '@k8ordo/field';

const order = field.object({
  id: field.integer({ min: 1 }),
  note: field.optional(field.string({ maxLength: 200 })),
});

const channel = new BroadcastChannel('orders');

channel.addEventListener('message', (event) => {
  const { value, issues } = read(order, event.data);
  if (issues.length > 0) return;
  show(value);
});`;

const WRITE = `import { field, write } from '@k8ordo/field';

const page = field.integer({ min: 1, default: 1 });
const tags = field.list(field.string());

write(page, 1);
write(tags, []);`;

const EXPLAIN = `import { explain, field, readText } from '@k8ordo/field';

const config = field.object({
  PORT: field.integer({ min: 1, default: 3000 }),
});

for (const issue of readText(config, process.env).issues) {
  console.warn(\`\${issue.path.join('.')}: \${explain(issue)}\`);
}`;

export default function FieldReadingPage() {
  const readingTitle = text({ ja: '値の読み取り', en: 'Reading a value' });
  const writingToAUrl = text({ ja: 'URLへの書き込み', en: 'Writing to a URL' });
  const writingToALog = text({ ja: 'ログへの出力', en: 'Writing to a log' });
  return (
    <LearnPage
      introduction={text({
        ja: '`BroadcastChannel`のメッセージのように、stateやフォームを通らない値を宣言で読みます。',
        en: 'Read a value that passes through no state or form, such as a `BroadcastChannel` message, through a declaration.',
      })}
      path="/:locale/field/reading"
    >
      <LearnSection id="read" title={readingTitle}>
        <CodeCard code={READ} lang="ts" marks={[11, 12]} />
        <p>
          <Rich>
            {text({
              ja: '`read`は宣言で値を読み、`value`と`issues`を返します。`value`は、エラーになった部分をデフォルト値か空の値に直したものです。`issues`は、エラーの理由の一覧です。',
              en: '`read` reads a value through a declaration and returns `value` and `issues`. `value` has each refused part replaced by what an absent value reads as, and `issues` lists the refusals.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: "`read`は、JSONの値を型どおりに読みます。整数の宣言に`'2'`を渡すと、数ではないので`typeMismatch`です。",
              en: "`read` takes a value as JSON holds it, by type. An integer declaration handed `'2'` refuses it as `typeMismatch`, since it is not a number.",
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '値が無いキーは、`valueMissing`のエラーです。例の`note`のように省けるキーは`field.optional`で包み、`default`があるキーはその値を読みます。`null`は、`field.nullable`で包んだときだけ値になります。',
              en: 'An absent key is refused as `valueMissing`. Wrap one that may be left out in `field.optional`, as `note` is here; one with a `default` reads as it. `null` is a value only inside a `field.nullable`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'URLや環境変数の文字列は、`readText`で読みます。`readText`は文字列を宣言の種類に読んでから、`read`と同じ検査をします。',
              en: 'The strings of a URL or an environment variable go through `readText`. It reads each string as its kind, then checks it as `read` does.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '例では、`issues`が空でないメッセージを捨てます。`read`はエラーを投げません。',
              en: 'Here, a message with any issue is dropped. `read` never throws.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '値を使うか断るかだけを決めるときは、`@k8ordo/field/standard`の`parse`を使います。宣言から型の付いた値か、断った理由の一覧のどちらかを返します。',
              en: 'To only take a value or refuse it, use `parse` of `@k8ordo/field/standard`. It returns either the value, typed from the declaration, or the list of refusals.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '前に保存した値は、`salvage`で読みます。無い値と読めない値をデフォルト値か空の値に直し、値だけを返します。',
              en: 'A value stored earlier goes through `salvage`. It replaces what is absent or refused with the default or the empty value, and returns the value alone.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: "`issues`の`path`は、エラーになった場所をキーと添え字で示します。`id`が`'x'`なら、`path`は`['id']`、理由の名前の`flag`は`typeMismatch`です。",
              en: "Each issue’s `path` says where the refusal is, as keys and indexes. With `id` set to `'x'`, `path` is `['id']` and `flag` is `typeMismatch`.",
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="write" title={writingToAUrl}>
        <CodeCard code={WRITE} lang="ts" marks={[6, 7]} />
        <p>
          <Rich>
            {text({
              ja: "`write`は、値をURLのクエリに書く文字列の配列にします。`write(page, 1)`は`['1']`を返します。デフォルト値と同じ値も書くので、URLから省くかどうかは呼ぶ側が決めます。",
              en: "`write` spells a value as the strings a URL’s query holds. `write(page, 1)` returns `['1']`: a value equal to the default is written too, and leaving it out of the URL is up to the caller.",
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`write(tags, [])`は`[]`を返します。空の文字列、`false`、`[]`は何も書きません。デフォルト値が無ければ、パラメータが無いときにその値として読むからです。',
              en: '`write(tags, [])` returns `[]`. An empty string, `false` and `[]` are what an absent param reads as without a default, so nothing is written for them.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: "`write`は制約を確かめません。`write(page, 0)`も`['0']`を返すので、先に`read`で確かめます。",
              en: "`write` does not check the constraints: `write(page, 0)` returns `['0']` too. Read a value before writing it.",
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'ファイルのように、URLに書けない種類や値には`null`を返します。',
              en: 'A kind or a value a URL cannot hold, such as a file, gives `null`.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="explain" title={writingToALog}>
        <CodeCard code={EXPLAIN} lang="ts" marks={[8]} />
        <p>
          <Rich>
            {text({
              ja: "`explain`は、エラーの理由を英語の短い文にします。`PORT`が`'0'`なら、ログは`PORT: is below 1`です。",
              en: "`explain` words a refusal as a short English phrase. With `PORT` set to `'0'`, the log reads `PORT: is below 1`.",
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'エラーになった値は文に入れないので、秘密の値をログに残しません。',
              en: 'It leaves the refused value out, so a secret never reaches the log.',
            })}
          </Rich>
        </p>
      </LearnSection>
    </LearnPage>
  );
}
