import { bundledLanguages, codeToHtml } from 'shiki';
import type { ShikiTransformer } from 'shiki';

type LineMark = 'highlight' | 'add' | 'remove';

type Options = {
  lang: string;
  marks?: Readonly<Record<number, LineMark>> | undefined;
  callouts?: Readonly<Record<number, string | readonly string[]>> | undefined;
};

// 知らない言語名はエラーにせず、色を付けずに出す。Markdown のフェンスから
// 来る名前は書き手次第なので、ここで落とすとページごと描けなくなる
const resolveLang = (lang: string): string =>
  Object.hasOwn(bundledLanguages, lang) ? lang : 'text';

const annotate = (
  code: string,
  marks: Options['marks'],
  callouts: Options['callouts'],
): ShikiTransformer => ({
  name: 'k8ordo-ui:annotate',
  pre(node) {
    // テーマの地は使わず、CodeBlock の面の色を通す
    const { style } = node.properties;
    if (typeof style === 'string') {
      node.properties.style = style.replace(/background-color:[^;]*;?/u, '');
    }
    // 印と注記の指す行は頭に帯を引くので、どちらかがあれば全行に帯の幅を取る
    const annotated = [marks, callouts].some(
      (entries) => entries !== undefined && Object.keys(entries).length > 0,
    );
    if (annotated) {
      node.properties['data-marked'] = '';
    }
  },
  line(node, line) {
    const mark = marks?.[line];
    if (mark !== undefined) {
      node.properties['data-mark'] = mark;
    }
  },
  code(node) {
    if (callouts === undefined) return;
    const sourceLines = code.split('\n');
    // 行の span の直後（改行の後）に、注記の行を差し込む
    const lines = node.children.filter(
      (child) => child.type === 'element' && child.tagName === 'span',
    );
    for (const [index, lineNode] of lines.entries()) {
      const notes = callouts[index + 1];
      if (notes === undefined || lineNode.type !== 'element') continue;
      lineNode.properties['data-has-callout'] = '';
      // 注記は、それが指す行の字下げに揃える
      const indent = /^\s*/u.exec(sourceLines[index] ?? '')?.[0].length ?? 0;
      const position = node.children.indexOf(lineNode);
      node.children.splice(
        position + 1,
        0,
        ...(typeof notes === 'string' ? [notes] : notes).flatMap((text) => [
          { type: 'text' as const, value: '\n' },
          {
            type: 'element' as const,
            tagName: 'span',
            properties: {
              'data-callout': '',
              style: `--callout-indent:${String(indent)}ch`,
            },
            children: [{ type: 'text' as const, value: text }],
          },
        ]),
      );
    }
  },
});

// 色は light-dark() で出す。tokens.css が OS の設定と data-color-scheme で
// color-scheme を切り替えるので、ライトとダークの 2 つのテーマを CSS だけで出し分けられる
export const highlight = (code: string, options: Options): Promise<string> =>
  codeToHtml(code, {
    lang: resolveLang(options.lang),
    themes: { light: 'one-light', dark: 'plastic' },
    defaultColor: 'light-dark()',
    colorsRendering: 'none',
    transformers: [annotate(code, options.marks, options.callouts)],
  });
