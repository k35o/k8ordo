import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, expectTypeOf, it } from 'vite-plus/test';

import { ToastProvider } from '../components/feedback/toast';
import { catalog } from './index';
import type { AnyCatalogEntry, CatalogName } from './index';
import { rendererOf, renderers } from './render';
import type { AnyRenderArgs } from './render';

const press = (): void => {};

describe('操作を結んだ部品の描画', () => {
  it('press を結んでいない Card はボタンを持たない', () => {
    const html = renderToStaticMarkup(
      renderers.Card({ props: {}, children: ['中身'] }),
    );

    expect(html).not.toContain('<button');
  });

  it('press を結んだ Card は、中身を名前にしたボタンを重ねる', () => {
    const html = renderToStaticMarkup(
      renderers.Card({ props: {}, children: ['中身'], on: { press } }),
    );

    expect(html).toMatch(/<button[^>]*aria-labelledby="[^"]+"/u);
  });

  it('href を持つ Card は、press を結んでもリンクになる', () => {
    const html = renderToStaticMarkup(
      renderers.Card({
        props: { href: '/articles/1' },
        children: ['中身'],
        on: { press },
      }),
    );

    expect(html).toContain('href="/articles/1"');
    expect(html).not.toContain('<button');
  });

  it('href を持つ Button は、press を結んでもリンクになる', () => {
    const html = renderToStaticMarkup(
      renderers.Button({
        props: { label: '開く', href: '/articles/1' },
        children: [],
        on: { press },
      }),
    );

    expect(html).toMatch(/^<a [^>]*href="\/articles\/1"/u);
  });
});

describe('Anchor の描画', () => {
  const anchorOf = (props: { href: string; openInNewTab?: boolean }) =>
    renderToStaticMarkup(
      renderers.Anchor({
        props: { label: 'ドキュメント', ...props },
      }),
    );

  it('http(s) の URL は、openInNewTab を書かなくても新しいタブで開く', () => {
    expect(anchorOf({ href: 'https://example.com' })).toContain(
      'target="_blank"',
    );
    expect(
      anchorOf({ href: 'https://example.com', openInNewTab: false }),
    ).toContain('target="_blank"');
  });

  it('/ で始まるパスは、openInNewTab のときだけ新しいタブで開く', () => {
    expect(anchorOf({ href: '/docs' })).not.toContain('target=');
    expect(anchorOf({ href: '/docs', openInNewTab: true })).toContain(
      'target="_blank"',
    );
  });
});

const ignore = (): void => {};
const options = [
  { value: 's', label: 'S' },
  { value: 'm', label: 'M' },
];

const escaped = (text: string): string =>
  text.replaceAll(/[.*+?^${}()|[\]\\]/gu, String.raw`\$&`);

const controlOf = (html: string, label: string): string | undefined => {
  const id = new RegExp(`<label[^>]*for="([^"]+)"[^>]*>${label}<`, 'u').exec(
    html,
  )?.[1];
  return id === undefined
    ? undefined
    : new RegExp(`<[a-z]+ [^>]*id="${escaped(id)}"[^>]*>`, 'u').exec(html)?.[0];
};

const markOf = (html: string, label: string): string | undefined =>
  new RegExp(`>${label}<span[^>]*>([^<]*)</span>`, 'u').exec(html)?.[1];

const describedBy = (
  html: string,
  control: string | undefined,
): string | undefined => {
  const id = /aria-describedby="([^"]+)"/u.exec(control ?? '')?.[1];
  return id === undefined
    ? undefined
    : new RegExp(`<[a-z]+ [^>]*id="${escaped(id)}"[^>]*>([^<]*)<`, 'u').exec(
        html,
      )?.[1];
};

const descriptionOf = (html: string, label: string): string | undefined =>
  describedBy(html, controlOf(html, label));

const inputDescriptionOf = (html: string): string | undefined =>
  describedBy(html, /<input [^>]*>/u.exec(html)?.[0]);

const namedBy = (html: string, label: string): string[] => {
  const id = new RegExp(`<span[^>]*id="([^"]+)"[^>]*>${label}<`, 'u').exec(
    html,
  )?.[1];
  return id === undefined
    ? []
    : [
        ...html.matchAll(
          new RegExp(
            `<[a-z]+ [^>]*aria-labelledby="(?:[^"]* )?${escaped(id)}(?: [^"]*)?"[^>]*>`,
            'gu',
          ),
        ),
      ].map((match) => match[0]);
};

describe('入力欄の描画', () => {
  it('TextField は type の種類の入力欄を描く', () => {
    const html = renderToStaticMarkup(
      renderers.TextField({
        props: { name: 'checkIn', label: 'チェックイン', type: 'date' },
        children: [],
        value: '2026-11-27',
        setValue: ignore,
      }),
    );

    expect(html).toMatch(/<input[^>]*type="date"/u);
  });

  it.each([
    [
      'TextField',
      renderers.TextField({
        props: { name: 'nickname', label: '名前' },
        children: [],
        value: '',
        setValue: ignore,
      }),
      /^<input /u,
    ],
    [
      'Textarea',
      renderers.Textarea({
        props: { name: 'bio', label: '名前' },
        children: [],
        value: '',
        setValue: ignore,
      }),
      /^<textarea /u,
    ],
    [
      'PasswordInput',
      renderers.PasswordInput({
        props: { name: 'secret', label: '名前' },
        children: [],
        value: '',
        setValue: ignore,
      }),
      /^<input /u,
    ],
    [
      'NumberField',
      renderers.NumberField({
        props: { name: 'count', label: '名前' },
        children: [],
        value: null,
        setValue: ignore,
      }),
      /^<input /u,
    ],
    [
      'Slider',
      renderers.Slider({
        props: { name: 'volume', label: '名前' },
        children: [],
        value: 0,
        setValue: ignore,
      }),
      /^<input [^>]*type="range"/u,
    ],
    [
      'Select',
      renderers.Select({
        props: { name: 'size', label: '名前', options },
        children: [],
        value: 's',
        setValue: ignore,
      }),
      /^<select /u,
    ],
    [
      'MultiCombobox',
      renderers.MultiCombobox({
        props: { name: 'tags', label: '名前', options },
        children: [],
        value: [],
        setValue: ignore,
      }),
      /^<input /u,
    ],
    [
      'DatePicker',
      renderers.DatePicker({
        props: { name: 'day', label: '名前' },
        children: [],
        value: '',
        setValue: ignore,
      }),
      /^<input /u,
    ],
    [
      'ColorPicker',
      renderers.ColorPicker({
        props: { name: 'accent', label: '名前' },
        children: [],
        value: '',
        setValue: ignore,
      }),
      /^<input /u,
    ],
    [
      'Combobox',
      renderers.Combobox({
        props: { name: 'city', label: '名前', options },
        children: [],
        value: '',
        setValue: ignore,
      }),
      /^<input /u,
    ],
  ])(
    '%s の label は、入力する要素を指す <label for> になる',
    (_, node, control) => {
      expect(controlOf(renderToStaticMarkup(node), '名前')).toMatch(control);
    },
  );

  it.each([
    [
      'Radio',
      renderers.Radio({
        props: { name: 'size', label: '名前', options },
        children: [],
        value: 's',
        setValue: ignore,
      }),
      /role="radiogroup"/u,
    ],
    [
      'RadioCard',
      renderers.RadioCard({
        props: { name: 'size', label: '名前', options },
        children: [],
        value: 's',
        setValue: ignore,
      }),
      /role="radiogroup"/u,
    ],
    [
      'CheckboxGroup',
      renderers.CheckboxGroup({
        props: { name: 'sizes', label: '名前', options },
        children: [],
        value: [],
        setValue: ignore,
      }),
      /^<fieldset /u,
    ],
    [
      'CheckboxCard',
      renderers.CheckboxCard({
        props: { name: 'sizes', label: '名前', options },
        children: [],
        value: [],
        setValue: ignore,
      }),
      /role="group"/u,
    ],
    [
      'RangeSlider',
      renderers.RangeSlider({
        props: { name: 'price', label: '名前' },
        children: [],
        value: [0, 100],
        setValue: ignore,
      }),
      /role="group"/u,
    ],
    [
      'FileField',
      renderers.FileField({ props: { label: '名前' }, children: [] }),
      /^<button /u,
    ],
  ])('%s の label は、グループの名前になる見出しになる', (_, node, named) => {
    expect(namedBy(renderToStaticMarkup(node), '名前')).toContainEqual(
      expect.stringMatching(named),
    );
  });

  it('helpText は欄の下に描かれ、欄の説明になる', () => {
    const html = renderToStaticMarkup(
      renderers.TextField({
        props: { name: 'nickname', label: '名前', helpText: '20 文字まで' },
        children: [],
        value: '',
        setValue: ignore,
      }),
    );

    expect(descriptionOf(html, '名前')).toBe('20 文字まで');
  });

  it.each([
    [
      'Checkbox',
      renderers.Checkbox({
        props: { name: 'agree', label: '同意する', helpText: 'あとで外せる' },
        children: [],
        value: false,
        setValue: ignore,
      }),
    ],
    [
      'Switch',
      renderers.Switch({
        props: { name: 'notify', label: '通知', helpText: 'あとで外せる' },
        children: [],
        value: false,
        setValue: ignore,
      }),
    ],
  ])('%s の helpText は、自分の欄の説明になる', (_, node) => {
    expect(inputDescriptionOf(renderToStaticMarkup(node))).toBe('あとで外せる');
  });

  it.each([
    [
      'TextField',
      renderers.TextField({
        props: { name: 'nickname', label: '名前', required: true },
        children: [],
        value: '',
        setValue: ignore,
      }),
      / required=""/u,
    ],
    [
      'Textarea',
      renderers.Textarea({
        props: { name: 'bio', label: '名前', required: true },
        children: [],
        value: '',
        setValue: ignore,
      }),
      / required=""/u,
    ],
    [
      'PasswordInput',
      renderers.PasswordInput({
        props: { name: 'secret', label: '名前', required: true },
        children: [],
        value: '',
        setValue: ignore,
      }),
      / required=""/u,
    ],
    [
      'NumberField',
      renderers.NumberField({
        props: { name: 'count', label: '名前', required: true },
        children: [],
        value: null,
        setValue: ignore,
      }),
      / required=""/u,
    ],
    [
      'Select',
      renderers.Select({
        props: { name: 'size', label: '名前', options, required: true },
        children: [],
        value: 's',
        setValue: ignore,
      }),
      / required=""/u,
    ],
    [
      'MultiCombobox',
      renderers.MultiCombobox({
        props: { name: 'tags', label: '名前', options, required: true },
        children: [],
        value: [],
        setValue: ignore,
      }),
      / aria-required="true"/u,
    ],
    [
      'Combobox',
      renderers.Combobox({
        props: { name: 'city', label: '名前', options, required: true },
        children: [],
        value: '',
        setValue: ignore,
      }),
      / aria-required="true"/u,
    ],
  ])(
    '%s に required を書くと、ラベルに必須の印が出て、入力する要素が必須になる',
    (_, node, required) => {
      const html = renderToStaticMarkup(node);

      expect(markOf(html, '名前')).toBe('必須');
      expect(controlOf(html, '名前')).toMatch(required);
    },
  );

  it.each([
    [
      'Radio',
      renderers.Radio({
        props: { name: 'size', label: '名前', options, required: true },
        children: [],
        value: 's',
        setValue: ignore,
      }),
    ],
    [
      'RadioCard',
      renderers.RadioCard({
        props: { name: 'size', label: '名前', options, required: true },
        children: [],
        value: 's',
        setValue: ignore,
      }),
    ],
    [
      'CheckboxGroup',
      renderers.CheckboxGroup({
        props: { name: 'sizes', label: '名前', options, required: true },
        children: [],
        value: [],
        setValue: ignore,
      }),
    ],
    [
      'CheckboxCard',
      renderers.CheckboxCard({
        props: { name: 'sizes', label: '名前', options, required: true },
        children: [],
        value: [],
        setValue: ignore,
      }),
    ],
  ])('%s に required を書くと、グループの見出しに必須の印が出る', (_, node) => {
    expect(markOf(renderToStaticMarkup(node), '名前')).toBe('必須');
  });

  it.each([
    [
      'Radio',
      renderers.Radio({
        props: { name: 'size', label: '名前', options, required: true },
        children: [],
        value: 's',
        setValue: ignore,
      }),
      2,
    ],
    [
      'RadioCard',
      renderers.RadioCard({
        props: { name: 'size', label: '名前', options, required: true },
        children: [],
        value: 's',
        setValue: ignore,
      }),
      2,
    ],
  ])(
    '%s に required を書くと、送る値を持つ input が必須になる',
    (_, node, inputs) => {
      expect(
        renderToStaticMarkup(node).match(/<input (?:[^>]* )?required=""/gu),
      ).toHaveLength(inputs);
    },
  );

  it.each([
    [
      'Checkbox',
      renderers.Checkbox({
        props: { name: 'agree', label: '名前', required: true },
        children: [],
        value: false,
        setValue: ignore,
      }),
    ],
    [
      'Switch',
      renderers.Switch({
        props: { name: 'notify', label: '名前', required: true },
        children: [],
        value: false,
        setValue: ignore,
      }),
    ],
  ])(
    '%s に required を書くと、自分のラベルに必須の印が出て、input が必須になる',
    (_, node) => {
      const html = renderToStaticMarkup(node);

      expect(markOf(html, '名前')).toBe('必須');
      expect(html).toMatch(/<input (?:[^>]* )?required=""/u);
    },
  );

  it.each([
    [
      'Checkbox',
      renderers.Checkbox({
        props: { name: 'agree', label: '名前' },
        children: [],
        value: false,
        setValue: ignore,
      }),
    ],
    [
      'Switch',
      renderers.Switch({
        props: { name: 'notify', label: '名前' },
        children: [],
        value: false,
        setValue: ignore,
      }),
    ],
  ])('required を書かない %s には、印も必須の指定も出ない', (_, node) => {
    const html = renderToStaticMarkup(node);

    expect(markOf(html, '名前')).toBeUndefined();
    expect(html).not.toMatch(/<input (?:[^>]* )?required=""/u);
  });

  it('required を書かない欄には、印も必須の指定も出ない', () => {
    const html = renderToStaticMarkup(
      renderers.TextField({
        props: { name: 'nickname', label: '名前' },
        children: [],
        value: '',
        setValue: ignore,
      }),
    );

    expect(markOf(html, '名前')).toBeUndefined();
    expect(controlOf(html, '名前')).not.toMatch(/ required=""/u);
  });

  it('Select の placeholder は、値が空の先頭の選択肢として描かれ、値が空のあいだ選ばれている', () => {
    const html = renderToStaticMarkup(
      renderers.Select({
        props: {
          name: 'size',
          label: '名前',
          options,
          placeholder: '選択してください',
        },
        children: [],
        value: '',
        setValue: ignore,
      }),
    );

    expect(html).toMatch(
      /<select [^>]*><option value="" selected="">選択してください<\/option><option value="s">S<\/option>/u,
    );
  });

  it('placeholder を書かない Select には、値が空の選択肢を描かない', () => {
    const html = renderToStaticMarkup(
      renderers.Select({
        props: { name: 'size', label: '名前', options },
        children: [],
        value: 's',
        setValue: ignore,
      }),
    );

    expect(html).not.toContain('<option value=""');
  });

  it.each([
    [
      'Radio',
      renderers.Radio({
        props: { name: 'size', label: '名前', options },
        children: [],
        value: '',
        setValue: ignore,
      }),
    ],
    [
      'RadioCard',
      renderers.RadioCard({
        props: { name: 'size', label: '名前', options },
        children: [],
        value: '',
        setValue: ignore,
      }),
    ],
  ])('%s は、値が空のあいだどの選択肢も選ばない', (_, node) => {
    const html = renderToStaticMarkup(node);

    expect(html.match(/<input /gu)).toHaveLength(2);
    expect(html).not.toMatch(/<input (?:[^>]* )?checked=""/u);
  });
});

describe('Code の描画', () => {
  it('previewColors を書いたときだけ、色の値に見本を付ける', () => {
    const code = 'color: #ff0080';

    expect(
      renderToStaticMarkup(renderers.Code({ props: { code } })),
    ).not.toContain('role="img"');
    expect(
      renderToStaticMarkup(
        renderers.Code({ props: { code, previewColors: true } }),
      ),
    ).toMatch(/<span aria-label="色: #ff0080"[^>]* role="img"/u);
  });
});

describe('Toast の描画', () => {
  const toast = {
    props: { triggerLabel: '通知を表示', tone: 'success', message: '保存した' },
    children: [],
  } as const;

  it('アプリの ToastProvider の中に、トーストを出すボタンを描く', () => {
    const html = renderToStaticMarkup(
      <ToastProvider>{renderers.Toast(toast)}</ToastProvider>,
    );

    expect(html).toMatch(/<button[^>]*>.*通知を表示/u);
  });

  it('ToastProvider の外では、useToast のエラーになる', () => {
    expect(() => renderToStaticMarkup(renderers.Toast(toast))).toThrow(
      'useToast: no <ToastProvider> above it',
    );
  });
});

describe('名前を実行時にしか知らないつなぎ', () => {
  it('子を持たない部品は、children を渡さずに描ける', () => {
    const html = renderToStaticMarkup(
      renderers.Button({ props: { label: '保存' } }),
    );

    expect(html).toMatch(/^<button[^>]*>.*保存/u);
  });

  it('どの項目も、キャストせずに AnyCatalogEntry として読める', () => {
    expectTypeOf<(typeof catalog)[CatalogName]>().toExtend<AnyCatalogEntry>();
  });

  it('rendererOf は、その名前の renderer を返す', () => {
    expect(rendererOf('Button')).toBe(renderers.Button);
  });

  it('型を消した項目の初期値で、rendererOf で引いた入力欄を描ける', () => {
    const entry: AnyCatalogEntry = catalog.Slider;
    const props = { name: 'volume', label: '音量', min: 10 };
    const args: AnyRenderArgs = {
      props,
      value: entry.value?.initial(props),
      setValue: ignore,
    };

    expect(renderToStaticMarkup(rendererOf('Slider')(args))).toMatch(
      /<input [^>]*value="10"/u,
    );
  });
});
