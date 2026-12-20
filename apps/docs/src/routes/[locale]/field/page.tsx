import { text } from '@k8ordo/i18n';

import { CodeCard } from '../../../components/code-card';
import { codeLines } from '../../../components/code-tokens';
import {
  LandingSection,
  PackageLanding,
} from '../../../components/package-landing';
import { FieldDemo } from '../../../demos/field/field-demo';

const DATA = `import { field } from '@k8ordo/field';
import type { ValuesOf } from '@k8ordo/field';

export const filter = {
  q: field.string({ maxLength: 100 }),
  page: field.integer({ min: 1, default: 1 }),
  sort: field.enum(['new', 'old'], { default: 'new' }),
};

export type Filter = ValuesOf<typeof filter>;`;

const SHARE = `import { defineForm } from '@k8ordo/form';
import { definePageState } from '@k8ordo/state';

import { filter } from './filter';

export const filterForm = defineForm({ fields: filter });
export const listState = definePageState('list', { url: filter });`;

const FLAG = `const page = field.integer({ min: 1 });
const [issue] = readText(page, '0').issues;

issue.flag === 'rangeUnderflow';
input.validity.rangeUnderflow;`;

const demoCode = (declaration: string, name: string) =>
  codeLines(`const ${name} = ${declaration};\nreadText(${name}, input);`);

export default async function FieldPage() {
  const codes = {
    page: await demoCode('field.integer({ min: 1, default: 1 })', 'page'),
    email: await demoCode('field.email({ required: true })', 'email'),
    from: await demoCode("field.date({ min: '2026-01-01' })", 'from'),
    tags: await demoCode(
      "field.list(field.enum(['sale', 'new']), { max: 2 })",
      'tags',
    ),
  };
  return (
    <PackageLanding
      demo={<FieldDemo codes={codes} />}
      install="pnpm add @k8ordo/field"
      name="@k8ordo/field"
      start="/:locale/field/get-started"
      tagline={text({
        ja: 'stateやフォームに渡す値の種類と制約を、1つの宣言で書きます。',
        en: "Declare a value's kind and constraints once, for state and forms alike.",
      })}
    >
      <LandingSection
        body={text({
          ja: '種類と制約、デフォルト値を1行で宣言します。',
          en: 'A kind, its constraints and its default go in one line.',
        })}
        title={text({
          ja: '宣言の形',
          en: 'The shape of a declaration',
        })}
      >
        <CodeCard
          code={DATA}
          lang="ts"
          notes={{
            integer: text({
              ja: '整数として読む',
              en: 'Read as an integer',
            }),
            default: text({
              ja: '読めない値や制約に合わない値は、この値になる',
              en: 'An unreadable value, or one the constraints refuse, reads as this',
            }),
            ValuesOf: text({
              ja: '宣言から値の型を作る。as constは要らない',
              en: 'The values’ type, made from the declarations, with no as const',
            }),
          }}
          title="src/filter.ts"
        />
      </LandingSection>
      <LandingSection
        body={text({
          ja: '同じ宣言を、フォームにもstateにも渡せます。',
          en: 'The same declaration goes to a form and to a state.',
        })}
        title={text({
          ja: '宣言の共有',
          en: 'Sharing a declaration',
        })}
      >
        <CodeCard
          code={SHARE}
          lang="ts"
          notes={{
            definePageState: text({
              ja: 'URLのクエリとして読む。読めない値はデフォルト値に直す',
              en: 'Read as query params; an unreadable value becomes the default',
            }),
            defineForm: text({
              ja: '同じ宣言から、入力欄と制約の属性を作る',
              en: 'The fields and their constraint attributes, from the same declaration',
            }),
          }}
          title="src/state.ts"
        />
      </LandingSection>
      <LandingSection
        body={text({
          ja: '`input.validity`と同じ名前で、エラーの理由を返します。',
          en: 'A refusal comes back under the name the browser’s `input.validity` uses.',
        })}
        title={text({
          ja: 'ブラウザと同じ名前',
          en: 'The browser’s names',
        })}
      >
        <CodeCard code={FLAG} lang="ts" />
      </LandingSection>
    </PackageLanding>
  );
}
