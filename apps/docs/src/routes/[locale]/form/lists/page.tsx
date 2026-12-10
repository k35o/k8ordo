import { text } from '@k8ordo/i18n';

import { CodeCard } from '../../../../components/code-card';
import { LearnPage, LearnSection } from '../../../../components/learn-page';
import { LocaleAnchor } from '../../../../components/locale-anchor';
import { InlineCode, Rich } from '../../../../components/rich';

const NESTED = `address: field.object({
  city: field.string({ required: true }),
  zip: field.string({ pattern: '[0-9]{3}-[0-9]{4}' }),
}),`;

const NESTED_VIEW = `<input {...form.fields.address.city.props} />`;

const ROWS = `items: field.list(
  field.object({ name: field.string({ required: true }) }),
  { min: 1, max: 5 },
),`;

const ROWS_VIEW = `const { items } = form.fields;

return (
  <>
    {items.rows.map((row) => (
      <div key={row.key}>
        <input {...row.fields.name.props} />
        <button
          disabled={!items.canRemove}
          onClick={row.remove}
          type="button"
        >
          Remove
        </button>
      </div>
    ))}
    <button disabled={!items.canAdd} onClick={items.add} type="button">
      Add
    </button>
  </>
);`;

const GROUP = `topics: field.list(
  field.enum(['react', 'css', 'a11y']),
  { min: 1, max: 2 },
),`;

const GROUP_VIEW = `const { topics } = form.fields;

return (
  <fieldset>
    <legend>Topics</legend>
    {['react', 'css', 'a11y'].map((topic) => (
      <label key={topic}>
        <input
          defaultChecked={topics.props.defaultValue?.includes(topic)}
          name={topics.props.name}
          type="checkbox"
          value={topic}
        />
        {topic}
      </label>
    ))}
    {topics.error && <p>{topics.error}</p>}
  </fieldset>
);`;

export default function FormListsPage() {
  const nestedFields = text({ ja: '入れ子のフィールド', en: 'Nested fields' });
  const repeated = text({
    ja: '繰り返すフィールド',
    en: 'Repeated fields',
  });
  const checkboxGroups = text({
    ja: 'チェックボックスの組',
    en: 'Checkbox groups',
  });
  return (
    <LearnPage
      introduction={text({
        ja: '入れ子のフィールドと、追加と削除ができる繰り返しのフィールドと、チェックボックスの組を作ります。',
        en: 'Build nested fields, repeated fields the visitor can add and remove, and checkbox groups.',
      })}
      path="/:locale/form/lists"
    >
      <LearnSection id="nested" title={nestedFields}>
        <CodeCard code={NESTED} lang="ts" title="src/lib/order-form.ts" />
        <CodeCard
          code={NESTED_VIEW}
          lang="tsx"
          title="src/components/order-form.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '`field.object`のフィールドは、宣言と同じ形で`form.fields.address.city`と取り出します。送るときの名前は`address.city`です。',
              en: 'A `field.object`’s fields are read in the declaration’s shape, as `form.fields.address.city`, and submit as `address.city`.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="rows" title={repeated}>
        <CodeCard code={ROWS} lang="ts" title="src/lib/order-form.ts" />
        <CodeCard
          code={ROWS_VIEW}
          lang="tsx"
          marks={[5, 7, 9, 10, 17]}
          title="src/components/order-form.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '`field.list`に`field.object`を渡すと、そのフィールドの組を1件として繰り返します。`min`と`max`は件数の下限と上限です。',
              en: 'Pass a `field.object` to `field.list`, and its fields repeat once per entry. `min` and `max` are the fewest and the most entries.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`items.rows`は1件ごとの行の配列なので、`map`でレンダーします。行のフィールドは`row.fields`から取り出し、`props`の`name`は`items[0].name`のように行の番号付きになります。',
              en: '`items.rows` holds a row per entry, drawn with `map`. Take a row’s fields from `row.fields`; the `name` in their `props` is numbered by row, as `items[0].name`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`row.remove`はその行を消し、`items.add`は末尾に行を足します。',
              en: '`row.remove` drops its row, and `items.add` adds one at the end.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '行が`max`に達すると`items.canAdd`が、`min`まで減ると`items.canRemove`が`false`になります。この2つをボタンの`disabled`に渡し、足せないときと消せないときに押せなくします。',
              en: '`items.canAdd` turns `false` once the rows reach `max`, and `items.canRemove` once they are down to `min`. Pass them to the buttons’ `disabled`, so neither can be pressed when it has nothing to do.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`field.list(field.url())`のように1種類の値を繰り返すときは、`row.fields`の代わりに`row.field`を使います。',
              en: 'For a list of one kind of value, such as `field.list(field.url())`, use `row.field` in place of `row.fields`.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="group" title={checkboxGroups}>
        <CodeCard code={GROUP} lang="ts" title="src/lib/talk-form.ts" />
        <CodeCard
          code={GROUP_VIEW}
          lang="tsx"
          marks={[9, 10, 17]}
          title="src/components/talk-form.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '列挙のリストは、チェックボックスの組になります。ボックスは選択肢ごとにレンダーし、どれにも`props.name`を付けます。',
              en: 'A list of an enum becomes a checkbox group. Draw a box per option, each with `props.name`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`props.defaultValue`は最初に選ばれている値の配列なので、その値のボックスに`defaultChecked`を付けます。',
              en: '`props.defaultValue` holds the values checked at the start, so set `defaultChecked` on their boxes.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`min`と`max`は選ぶ数のルールになり、外れると`tooFew`か`tooMany`の文言が`topics.error`に入ります。',
              en: 'Its `min` and `max` become rules on the count, and a breach puts the `tooFew` or `tooMany` words in `topics.error`.',
            })}
          </Rich>
        </p>
        <p>
          <LocaleAnchor path="/:locale/ui">
            <InlineCode>@k8ordo/ui</InlineCode>
          </LocaleAnchor>
          <Rich>
            {text({
              ja: 'の`CheckboxGroup`には、`props`をそのまま展開できます。',
              en: '’s `CheckboxGroup` takes `props` as they are.',
            })}
          </Rich>
        </p>
      </LearnSection>
    </LearnPage>
  );
}
