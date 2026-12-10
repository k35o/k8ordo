import { RuleTester } from 'vite-plus/lint/plugins-dev';
import { describe, it } from 'vite-plus/test';

import { noModuleLevelText } from './no-module-level-text';

RuleTester.describe = describe;
RuleTester.it = it;

const tester = new RuleTester({
  languageOptions: { sourceType: 'module', parserOptions: { lang: 'tsx' } },
});

const moduleLevel = [{ messageId: 'moduleLevel' }];

tester.run('no-module-level-text', noModuleLevelText, {
  valid: [
    {
      name: 'leaves text() called inside a component',
      code: `
        import { text } from '@k8ordo/i18n';
        export function Greeting() {
          return <p>{text({ ja: 'こんにちは', en: 'Hello' })}</p>;
        }
      `,
    },
    {
      name: 'leaves text() kept behind an arrow function at module scope',
      code: `
        import { text } from '@k8ordo/i18n';
        export const label = () => text({ ja: '保存', en: 'Save' });
        export const pages = [{ title: () => text({ ja: '一覧', en: 'List' }) }];
      `,
    },
    {
      name: 'leaves text() in a default parameter and a method',
      code: `
        import { text } from '@k8ordo/i18n';
        export function title(fallback = text({ ja: '無題', en: 'Untitled' })) {
          return fallback;
        }
        export class Dialog {
          close() {
            return text({ ja: '閉じる', en: 'Close' });
          }
        }
      `,
    },
    {
      name: 'leaves text() in an instance field, which runs for each instance',
      code: `
        import { text } from '@k8ordo/i18n';
        export class Dialog {
          label = text({ ja: '閉じる', en: 'Close' });
        }
      `,
    },
    {
      name: 'leaves a text() that is not @k8ordo/i18n’s',
      code: `
        import { text } from './typography';
        export const heading = text('Hello');
      `,
    },
    {
      name: 'leaves @k8ordo/i18n’s text() shadowed by a local binding',
      code: `
        import { text } from '@k8ordo/i18n';
        {
          const text = (value: string) => value;
          text('hello');
        }
      `,
    },
  ],
  invalid: [
    {
      name: 'reports text() called at module scope',
      code: `import { text } from '@k8ordo/i18n';
export const title = text({ ja: '設定', en: 'Settings' });`,
      errors: [{ messageId: 'moduleLevel', line: 2, column: 21 }],
    },
    {
      name: 'reports text() inside data at module scope',
      code: `
        import { text } from '@k8ordo/i18n';
        export const pages = [{ title: text({ ja: '一覧', en: 'List' }) }];
      `,
      errors: moduleLevel,
    },
    {
      name: 'reports text() imported under another name',
      code: `
        import { text as t } from '@k8ordo/i18n';
        export const title = t({ ja: '設定', en: 'Settings' });
      `,
      errors: moduleLevel,
    },
    {
      name: 'reports text() in a static field and a static block, which run as the class is defined',
      code: `
        import { text } from '@k8ordo/i18n';
        export class Dialog {
          static label = text({ ja: '閉じる', en: 'Close' });
          static {
            text({ ja: '開く', en: 'Open' });
          }
        }
      `,
      errors: [{ messageId: 'moduleLevel' }, { messageId: 'moduleLevel' }],
    },
    {
      name: 'reports text() in a decorator, which runs as the class is defined',
      code: `
        import { text } from '@k8ordo/i18n';
        @label(text({ ja: '閉じる', en: 'Close' }))
        export class Dialog {}
      `,
      errors: [{ messageId: 'moduleLevel' }],
    },
  ],
});
