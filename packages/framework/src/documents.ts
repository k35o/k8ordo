import { createHash } from 'node:crypto';

import { STYLESHEET_ORDER_HREF } from '@k8ordo/framework-engine';
import type {
  ClientFiles,
  ContentSecurityPolicy,
} from '@k8ordo/framework-engine';

const escapeMarkup = (value: string): string =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');

/** What a page's own HTML says to a search engine. */
export type SaidToSearch = {
  /** Its robots `<meta>` leaves the page out of the index. */
  readonly noindex: boolean;
  /** Its `article:modified_time`, as the page writes it. */
  readonly modified: string | null;
};

// React の書く属性の形。値は二重引用符で囲まれ、中の " と & はエスケープ済み
const META = /<meta\s([^>]*)>/gu;
const ATTRIBUTE = /([\w:-]+)="([^"]*)"/gu;

/**
 * Read from the HTML outside its scripts: the payload spells the same
 * `<meta>`s, and a page may show another's.
 */
export const saidToSearch = (html: string): SaidToSearch => {
  let noindex = false;
  let modified: string | null = null;
  for (const written of writtenOutsideScripts(html)) {
    for (const [, attributes = ''] of written.matchAll(META)) {
      const of = new Map(
        [...attributes.matchAll(ATTRIBUTE)].map(([, name = '', value = '']) => [
          name.toLowerCase(),
          value,
        ]),
      );
      const content = of.get('content') ?? '';
      if (of.get('name')?.toLowerCase() === 'robots') {
        noindex ||= content
          .toLowerCase()
          .split(',')
          .some((rule) => ['noindex', 'none'].includes(rule.trim()));
      }
      if (of.get('property') === 'article:modified_time') modified = content;
    }
  }
  return { noindex, modified };
};

// サイトマップの lastmod が取る W3C Datetime。時刻を書くなら時差も要る
const W3C_DATETIME =
  /^\d{4}(?:-\d{2}(?:-\d{2}(?:T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2}))?)?)?$/u;

/** Whether a sitemap's `<lastmod>` can say it. */
export const isLastModified = (value: string): boolean =>
  W3C_DATETIME.test(value) && !Number.isNaN(Date.parse(value));

/** One page of the sitemap. */
export type SitemapPage = {
  readonly pathname: string;
  readonly modified: string | null;
  /**
   * The same page in every locale it is written in, itself included, by
   * locale. A search engine drops a set whose members do not name each other.
   */
  readonly alternates: ReadonlyMap<string, string> | undefined;
};

/**
 * Every page, sorted: its URL, when it was last modified, and
 * the URLs of its other locales — each only when known, and the namespace
 * for the last only when a page uses it.
 */
export const sitemap = (
  urlFor: (pathname: string) => string,
  pages: readonly SitemapPage[],
): string => {
  const at = (pathname: string): string => escapeMarkup(urlFor(pathname));
  const localized = pages.some(({ alternates }) => alternates !== undefined);
  const urls = pages
    .toSorted((a, b) => (a.pathname < b.pathname ? -1 : 1))
    .map(({ pathname, modified, alternates }) =>
      [
        `  <url><loc>${at(pathname)}</loc>`,
        modified === null ? '' : `<lastmod>${modified}</lastmod>`,
        ...[...(alternates ?? [])].map(
          ([locale, other]) =>
            `<xhtml:link rel="alternate" hreflang="${escapeMarkup(locale)}" href="${at(other)}"/>`,
        ),
        '</url>',
      ].join(''),
    )
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"${localized ? ' xmlns:xhtml="http://www.w3.org/1999/xhtml"' : ''}>\n${urls}\n</urlset>\n`;
};

/**
 * A redirect as a file: no server will ever send the status, so the page
 * itself has to send the visitor on. `http-equiv="refresh"` is what every
 * browser honours; the link is for the one that does not.
 */
export const redirectPage = (to: string): string => {
  const escaped = escapeMarkup(to);
  return `<!doctype html><html><head><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=${escaped}"><link rel="canonical" href="${escaped}"><title>Redirecting</title></head><body><a href="${escaped}">${escaped}</a></body></html>\n`;
};

/**
 * What `CLIENT_FILES_PATH` lists: each page's files, by its payload's path —
 * what its client components need and what its Server Components link.
 */
export const clientFiles = (
  pages: ReadonlyMap<string, readonly string[]>,
  documents: Iterable<readonly string[]>,
): ClientFiles => {
  // どの文書も読み込むものは、訪問者が着いた文書が読み込み済み
  let everywhere: Set<string> | undefined;
  for (const linked of documents) {
    const files = new Set(linked);
    everywhere = everywhere?.intersection(files) ?? files;
  }
  const own = [...pages]
    .map(
      ([page, linked]) =>
        [
          page,
          [...new Set(linked)].filter((file) => everywhere?.has(file) !== true),
        ] as const,
    )
    .filter(([, files]) => files.length > 0)
    // 描いた順によらず、ビルドが毎回同じバイトを書くように並べる
    .toSorted(([a], [b]) => (a < b ? -1 : 1));
  const files = [...new Set(own.flatMap(([, listed]) => listed))].toSorted();
  const indexOf = new Map(files.map((file, index) => [file, index]));
  return {
    files,
    pages: Object.fromEntries(
      own.map(([page, listed]) => [
        page,
        listed
          .flatMap((file) => indexOf.get(file) ?? [])
          .toSorted((a, b) => a - b),
      ]),
    ),
  };
};

export type { ContentSecurityPolicy } from '@k8ordo/framework-engine';

// <meta> で書いたポリシーでは効かない。ホストのヘッダーで書くもの。report-to は
// <meta> から取り除かれないので ignored とは言えないが、送り先を決める
// Reporting-Endpoints をレスポンスヘッダーでしか書けないので効かない
const IGNORED = 'is ignored in a <meta> — set it as a header at the host';
const HEADER_ONLY = new Map([
  ['frame-ancestors', IGNORED],
  ['report-uri', IGNORED],
  ['sandbox', IGNORED],
  [
    'report-to',
    'names an endpoint only a Reporting-Endpoints response header defines — set the policy as a header at the host',
  ],
]);

/** What decides scripts: `script-src`, or `default-src` without it. */
const scriptDirectiveOf = (
  policy: ContentSecurityPolicy,
): [string, readonly string[]] | null => {
  const own = policy['script-src'];
  if (own !== undefined) return ['script-src', own];
  const fallback = policy['default-src'];
  return fallback === undefined ? null : ['default-src', fallback];
};

/**
 * What decides a script element: `script-src-elem` when given, which
 * overrides the rest for elements, and whatever decides scripts besides.
 */
const elementDirectivesOf = (
  policy: ContentSecurityPolicy,
): Array<[string, readonly string[]]> => {
  const elements = policy['script-src-elem'];
  const scripts = scriptDirectiveOf(policy);
  return [
    ...(elements === undefined
      ? []
      : [['script-src-elem', elements] as [string, readonly string[]]]),
    ...(scripts === null ? [] : [scripts]),
  ];
};

/**
 * What decides a style element: `style-src-elem`, `style-src`, or
 * `default-src` without either.
 */
const styleElementDirectiveOf = (
  policy: ContentSecurityPolicy,
): [string, readonly string[]] | null => {
  for (const name of ['style-src-elem', 'style-src', 'default-src']) {
    const sources = policy[name];
    if (sources !== undefined) return [name, sources];
  }
  return null;
};

// ハッシュか nonce が 1 つでもあれば、ブラウザは 'unsafe-inline' を無視する
const allowsInline = (sources: readonly string[]): boolean =>
  sources.includes("'unsafe-inline'") &&
  !sources.some((source) => /^'(?:nonce|sha256|sha384|sha512)-/u.test(source));

/**
 * What would make what an application adds to the policy wrong in either
 * mode, named at once: a directive name that is not one, and a source that
 * is not one.
 */
export const policyProblems = (policy: ContentSecurityPolicy): string[] => {
  const problems: string[] = [];
  for (const [name, sources] of Object.entries(policy)) {
    if (!/^[a-z][a-z-]*$/u.test(name)) {
      problems.push(`"${name}" is not a directive name`);
    }
    for (const source of sources) {
      if (source === '' || /[\s;,]/u.test(source)) {
        problems.push(
          `"${source}" in ${name} is not one source — give each its own entry`,
        );
      }
    }
  }
  return problems;
};

/**
 * What would make a policy wrong to write into every page's `<meta>`, under
 * static mode, named at once: a directive that works only from a header,
 * and `'strict-dynamic'`, under which the framework's module script —
 * allowed by where it comes from, since a file cannot sign it — would never
 * load.
 */
export const metaProblems = (policy: ContentSecurityPolicy): string[] => {
  const problems: string[] = [];
  for (const name of Object.keys(policy)) {
    const headerOnly = HEADER_ONLY.get(name);
    if (headerOnly !== undefined) problems.push(`${name} ${headerOnly}`);
  }
  for (const [name, sources] of elementDirectivesOf(policy)) {
    if (sources.includes("'strict-dynamic'")) {
      problems.push(
        `'strict-dynamic' in ${name} would block the framework's module script, which a file allows by where it comes from ('self'), not by a hash`,
      );
    }
  }
  return problems;
};

// 終わりは HTML の読み方どおり、大文字小文字を問わず `</script` の後に空白・`/`・`>`
const SCRIPT = /<script\b([^>]*)>([\s\S]*?)<\/script[\s/>]/giu;

// React が書く中身の無い style。中身はその後ろの </style> まで
const ORDER_STYLE = new RegExp(
  `<style\\b[^>]*\\sdata-href="${STYLESHEET_ORDER_HREF}"[^>]*>([^<]*)</style>`,
  'u',
);

// 文字コードの宣言は文書の最初の 1024 バイトに要るので、ポリシーはその後ろに置く。
// <head> の先頭のものに限る: <meta> のポリシーは、それより前にあるものには効かない
const CHARSET = /^<meta(?:\s[^>]*)?\scharset=[^>]*>/iu;

// ブラウザは改行を LF に揃えてからハッシュを取る
const asParsed = (source: string): string =>
  source.replaceAll('\r\n', '\n').replaceAll('\r', '\n');

const hashOf = (source: string): string =>
  `'sha256-${createHash('sha256').update(asParsed(source)).digest('base64')}'`;

/**
 * An inline script of the application's as a CSP source, `'sha256-…'`: the
 * hash of `text`, the string its `<script>` is given, for static mode's
 * `csp` option, which adds the hashes of the framework's own scripts alone.
 * A line break counts as the browser parses the page, a CR LF as one LF.
 */
export const scriptHash = async (text: string): Promise<string> => {
  const digest = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(asParsed(text)),
  );
  return `'sha256-${new Uint8Array(digest).toBase64()}'`;
};

/**
 * The policy as the page's `<meta>` says it: the application's directives,
 * with the hashes added wherever a script element is decided —
 * `script-src-elem` when given, which overrides the rest for elements, and
 * `script-src`, made from `default-src` when only that was given (hashes
 * there would also turn off `'unsafe-inline'` for styles). None of them
 * given, scripts are not restricted, and nothing is added. The style hash
 * goes where a style element is decided, made into `style-src` from
 * `default-src` likewise, and only where the policy would refuse the style:
 * beside an `'unsafe-inline'` that allows it, a hash would turn it off for
 * every style attribute too.
 */
const serialize = (
  policy: ContentSecurityPolicy,
  hashes: readonly string[],
  styleHash: string | null,
): string => {
  const directives = new Map(Object.entries(policy));
  if (hashes.length > 0) {
    for (const [name, sources] of elementDirectivesOf(policy)) {
      const into = name === 'default-src' ? 'script-src' : name;
      directives.set(into, [...sources, ...hashes]);
    }
  }
  const styles = styleElementDirectiveOf(policy);
  if (styleHash !== null && styles !== null && !allowsInline(styles[1])) {
    const [name, sources] = styles;
    directives.set(name === 'default-src' ? 'style-src' : name, [
      ...sources,
      styleHash,
    ]);
  }
  return [...directives]
    .map(([name, sources]) => [name, ...sources].join(' '))
    .join('; ');
};

/**
 * The page as a file: without the nonce, which everyone reading the same file
 * makes worth nothing, and with a policy, what it signed named by hash.
 */
export const asFile = (
  html: string,
  nonce: string,
  policy?: ContentSecurityPolicy,
): string => {
  const signed = ` nonce="${nonce}"`;
  const unsigned = html.replaceAll(signed, '');
  if (policy === undefined) return unsigned;
  const hashes = new Set<string>();
  for (const [, attributes = '', source = ''] of html.matchAll(SCRIPT)) {
    // src のあるスクリプトは中身を持たない。許すのはどこから来たか
    if (attributes.includes(signed) && !/\ssrc=/u.test(attributes)) {
      hashes.add(hashOf(source));
    }
  }
  const order = ORDER_STYLE.exec(unsigned);
  const styleHash = order === null ? null : hashOf(order[1] ?? '');
  const meta = `<meta http-equiv="Content-Security-Policy" content="${escapeMarkup(serialize(policy, [...hashes], styleHash))}">`;
  const head = /<head(?:\s[^>]*)?>/u.exec(unsigned);
  if (head === null) {
    // head の無い文書でも、本文より前の <head> はパーサーが文書の head として読む
    const root = /<html(?:\s[^>]*)?>/u.exec(unsigned);
    const at =
      root === null
        ? (/^<!DOCTYPE[^>]*>/iu.exec(unsigned)?.[0].length ?? 0)
        : root.index + root[0].length;
    return `${unsigned.slice(0, at)}<head>${meta}</head>${unsigned.slice(at)}`;
  }
  const opened = head.index + head[0].length;
  const at = opened + (CHARSET.exec(unsigned.slice(opened))?.[0].length ?? 0);
  return `${unsigned.slice(0, at)}${meta}${unsigned.slice(at)}`;
};

/**
 * What ends a tag's name in HTML: `</script` followed by anything else is
 * still the script's text.
 */
const ENDS_TAG_NAME = new Set(['\t', '\n', '\f', '\r', ' ', '/', '>']);

/** Where the next `<script` or `</script` tag starts, in any case. */
const tagAt = (html: string, tag: string, from: number): number => {
  for (
    let at = html.indexOf('<', from);
    at !== -1;
    at = html.indexOf('<', at + 1)
  ) {
    if (
      html.slice(at, at + tag.length).toLowerCase() === tag &&
      ENDS_TAG_NAME.has(html.charAt(at + tag.length))
    ) {
      return at;
    }
  }
  return -1;
};

/**
 * The HTML outside its script elements, in the order it is written — what a
 * layout wrote into the page, not the payload the page hydrates from. Scanned
 * rather than stripped with a pattern: an end tag may be `</SCRIPT >`, and a
 * pattern that misses one swallows the page up to the next script's.
 */
export const writtenOutsideScripts = (html: string): string[] => {
  const written: string[] = [];
  for (let from = 0; ;) {
    const open = tagAt(html, '<script', from);
    written.push(open === -1 ? html.slice(from) : html.slice(from, open));
    if (open === -1) return written;
    const close = tagAt(html, '</script', open + 1);
    if (close === -1) return written;
    const end = html.indexOf('>', close);
    if (end === -1) return written;
    from = end + 1;
  }
};
