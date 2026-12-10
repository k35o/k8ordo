import { codeToTokens } from 'shiki';

export type CodeToken = Readonly<{
  content: string;
  style: Readonly<Record<string, string>>;
}>;

export type CodeLine = readonly CodeToken[];

/**
 * Highlights code on the server into plain data, so a Client Component can
 * draw it and add what only the browser knows, such as a live value.
 */
export async function codeLines(code: string): Promise<CodeLine[]> {
  const { tokens } = await codeToTokens(code, {
    lang: 'tsx',
    themes: { light: 'one-light', dark: 'plastic' },
    defaultColor: 'light-dark()',
  });
  return tokens.map((line) =>
    line.map((token) => ({
      content: token.content,
      style: token.htmlStyle ?? { color: token.color ?? 'inherit' },
    })),
  );
}
