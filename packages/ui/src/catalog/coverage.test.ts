import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it, vi } from 'vite-plus/test';

import * as root from '../components';
import * as ai from '../components/ai';
import * as response from '../components/ai/response';
import * as codeBlock from '../components/data-display/code-block';
import * as icons from '../components/icons';
import { iconMap } from './icon-map';
import { catalog } from './index';

// CodeBlock は server-only を import する。ここでは export の名前を読むだけなので外す
vi.mock('server-only', () => ({}));

const RENAMED_IN_CATALOG: ReadonlyMap<string, string> = new Map([
  ['ToastProvider', 'Toast'],
  ['useToast', 'Toast'],
]);

// 公開の部品の名前ではない項目と、それを描く部品
const COMPOSED_IN_CATALOG: ReadonlyMap<string, readonly string[]> = new Map([
  ['DropdownMenuItem', ['DropdownMenu']],
  ['MultiCombobox', ['Combobox']],
]);

const CHAT =
  '生成 UI を載せる側のチャット。アプリがメッセージの流れから組み立てるもので、spec が置くものではない';

const LEFT_OUT: ReadonlyMap<string, string> = new Map([
  [
    'ContextMenu',
    '右クリックという見えない操作で開くので、生成 UI に置くと操作が見つけられなくなる。アプリが自分の中身（ファイルや行）に付けるもの',
  ],

  ['Conversation', CHAT],
  ['Message', CHAT],
  ['PromptInput', CHAT],
  ['Reasoning', CHAT],
  ['Suggestion', CHAT],
  ['ToolInvocation', CHAT],
  ['Attachment', CHAT],
  ['Source', CHAT],
  ['Response', CHAT],
  [
    'CodeBlock',
    'サーバーでハイライトする async の Server Component。生成 UI はクライアントで描くので置けず、置けば shiki をブラウザに送ることになる',
  ],
  [
    'CommandPalette',
    '項目ごとに onAction の関数を持ち、アプリがショートカットで開く枠組み。spec は関数を書けず、会話の中に置くものでもない（その場の操作は Button や DropdownMenu）',
  ],
  [
    'ResizablePanels',
    '高さの決まった親を 2 つに分ける作業画面の枠組み。生成 UI は会話の中に流れ、分ける高さを持たない（並べるだけなら Grid）',
  ],
  [
    'Prose',
    'Markdown が描いた素の HTML を整える入れ物。spec が置くのは自分の見た目を持つ部品なので、効くものが無い（流れは Stack で組む）',
  ],
  [
    'BaseIcon',
    'アイコンを自作するための土台で、自分の絵を持たない。spec は name で絵を選ぶので、選ぶものが無い',
  ],
  [
    'FormControl',
    'catalog の入力欄はどれも自分の label と helpText を持ち、描くときに FormControl で包む。枠だけの項目を置くと、同じ欄を 2 通りに書けてしまう',
  ],
  [
    'TableOfContents',
    '文書の見出しの id を指し、スクロールに合わせて今の見出しを示す部品。spec の見出しは id を持たないので、指す先が無い',
  ],
]);

// 部品を export するエントリをすべて見る。/ai、/code-block、/icons は root に出ていない
const exported = [
  ...Object.keys(root),
  ...Object.keys(ai),
  ...Object.keys(response),
  ...Object.keys(codeBlock),
  ...Object.keys(icons),
];
const catalogIcons = new Set<unknown>(Object.values(iconMap));
const catalogIconExports = new Set(
  Object.entries(icons)
    .filter(([, component]) => catalogIcons.has(component))
    .map(([name]) => name),
);
const catalogNames: readonly string[] = Object.keys(catalog);

// アイコンは 1 つずつではなく、name で絵柄を選ぶ Icon 1 項目として載る
const entryOf = (name: string): string | undefined => {
  if (catalogNames.includes(name)) {
    return name;
  }
  return (
    RENAMED_IN_CATALOG.get(name) ??
    (catalogIconExports.has(name) ? 'Icon' : undefined)
  );
};

const unaccounted = (): string[] =>
  exported
    .filter((name) => entryOf(name) === undefined && !LEFT_OUT.has(name))
    .toSorted();

const unreachedEntries = (): string[] => {
  const reached = new Set(exported.map((name) => entryOf(name)));
  return catalogNames
    .filter(
      (name) =>
        !reached.has(name) &&
        !(COMPOSED_IN_CATALOG.get(name) ?? []).some((part) =>
          reached.has(part),
        ),
    )
    .toSorted();
};

const staleTableEntries = (): string[] => [
  ...[...RENAMED_IN_CATALOG.keys(), ...LEFT_OUT.keys()].filter(
    (name) => !exported.includes(name),
  ),
  ...[...RENAMED_IN_CATALOG.values()].filter(
    (name) => !catalogNames.includes(name),
  ),
  ...[...LEFT_OUT.keys()].filter((name) => catalogNames.includes(name)),
  ...[...COMPOSED_IN_CATALOG.keys()].filter(
    (name) => !catalogNames.includes(name),
  ),
  ...[...COMPOSED_IN_CATALOG.values()]
    .flat()
    .filter((part) => !exported.includes(part)),
];

const readDoc = (path: string): string =>
  readFileSync(join(import.meta.dirname, '../..', path), 'utf8');

const section = (markdown: string, heading: string): string => {
  const start = markdown.indexOf(`\n## ${heading}\n`);
  if (start === -1) {
    return '';
  }
  const end = markdown.indexOf('\n## ', start + 1);
  return markdown.slice(start, end === -1 ? undefined : end);
};

const namesIn = (text: string): string[] =>
  [...text.matchAll(/`(?<name>\w+)`/gu)].map((m) => m.groups?.name ?? '');

const bullet = (markdown: string, title: string): string => {
  const start = markdown.indexOf(`\n- **${title}**`);
  if (start === -1) {
    return '';
  }
  const end = markdown.indexOf('\n- **', start + 1);
  return markdown.slice(start, end === -1 ? undefined : end);
};

const RANGE =
  'range は必ず値を持つので、求めるものが無い。HTML も range に required を許さない';

const NOT_REQUIRABLE: ReadonlyMap<string, string> = new Map([
  ['Slider', RANGE],
  ['RangeSlider', RANGE],
  [
    'ListBox',
    'label はボタンの読み上げ用の名前で、必須の印を描く見出しが無い。部品も required を持たない',
  ],
  [
    'Calendar',
    '日を選ぶだけで値を送らない。フォームに置く日付の欄は DatePicker',
  ],
  ['Pagination', 'ページの位置で、利用者が埋める欄ではない'],
  [
    'FileField',
    '値を持たず name も無いので、ファイルが選ばれたかをアプリケーションが知る手段が無い',
  ],
]);

const keysOf = (name: string): string[] =>
  Object.entries(catalog).flatMap(([entryName, entry]) =>
    entryName === name ? Object.keys(entry.props.shape) : [],
  );

const fields = Object.entries(catalog)
  .filter(([, entry]) => 'value' in entry || 'helpText' in entry.props.shape)
  .map(([name]) => name);

const takesRequired = (name: string): boolean =>
  keysOf(name).includes('required');

const fieldsWithoutRequired = (): string[] =>
  fields.filter((name) => !takesRequired(name) && !NOT_REQUIRABLE.has(name));

const staleNotRequirable = (): string[] =>
  [...NOT_REQUIRABLE.keys()].filter(
    (name) => !fields.includes(name) || takesRequired(name),
  );

describe('カタログと公開している部品の対応', () => {
  it('公開している部品はどれもカタログに載るか、理由付きで除外されている', () => {
    expect(unaccounted()).toStrictEqual([]);
  });

  it('カタログの項目はどれも公開している部品を指している', () => {
    expect(unreachedEntries()).toStrictEqual([]);
  });

  it('別名と除外の表は、実在する export とカタログの項目だけを指している', () => {
    expect(staleTableEntries()).toStrictEqual([]);
  });

  it('除外した export はどれも generative-ui.md の除外の節に名前がある', () => {
    const namedInDocs = namesIn(
      section(
        readDoc('docs/references/generative-ui.md'),
        'What the catalog leaves out',
      ),
    );

    expect(
      [...LEFT_OUT.keys()].filter((name) => !namedInDocs.includes(name)),
    ).toStrictEqual([]);
  });
});

describe('入力欄と required', () => {
  it('入力欄はどれも required を持つか、理由付きで持たない', () => {
    expect(fieldsWithoutRequired()).toStrictEqual([]);
  });

  it('required を持たない理由の表は、required を持たない入力欄だけを指している', () => {
    expect(staleNotRequirable()).toStrictEqual([]);
  });

  it('required を持たない入力欄はどれも generative-ui.md の Required fields の項に名前がある', () => {
    const namedInDocs = namesIn(
      bullet(
        section(
          readDoc('docs/references/generative-ui.md'),
          'What the catalog covers',
        ),
        'Required fields',
      ),
    );

    expect(
      [...NOT_REQUIRABLE.keys()].filter((name) => !namedInDocs.includes(name)),
    ).toStrictEqual([]);
  });

  it.each([
    'TextField',
    'Textarea',
    'PasswordInput',
    'NumberField',
    'Radio',
    'RadioCard',
    'CheckboxGroup',
    'CheckboxCard',
    'MultiCombobox',
    'Checkbox',
  ])('%s は、あとから足した required を helpText の後ろに置く', (name) => {
    expect(keysOf(name).slice(-2)).toStrictEqual(['helpText', 'required']);
  });

  it('Select は、required よりあとに足した placeholder を、その後ろに置く', () => {
    expect(keysOf('Select').slice(-3)).toStrictEqual([
      'helpText',
      'required',
      'placeholder',
    ]);
  });

  it.each(['DatePicker', 'ColorPicker', 'Combobox', 'Switch'])(
    '%s は、4.0.0 の並びのまま required の後ろに helpText を置く',
    (name) => {
      expect(keysOf(name).slice(-2)).toStrictEqual(['required', 'helpText']);
    },
  );
});
