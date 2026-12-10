import type { Heading, Nodes, Root } from 'mdast';
import { fromMarkdown } from 'mdast-util-from-markdown';
import { gfmFromMarkdown } from 'mdast-util-gfm';
import { gfm } from 'micromark-extension-gfm';

export type ReferenceDoc = {
  slug: string | null;
  file: string;
  title: string;
  tree: Root;
};

export type ReferenceIndexEntry = { slug: string | null; title: string };

const sources = import.meta.glob<string>(
  '../../../../packages/*/docs/**/*.md',
  { eager: true, import: 'default', query: '?raw' },
);
const manifests = import.meta.glob<{ name: string }>(
  '../../../../packages/*/package.json',
  { eager: true, import: 'default' },
);

const parse = (markdown: string): Root =>
  fromMarkdown(markdown, {
    extensions: [gfm()],
    mdastExtensions: [gfmFromMarkdown()],
  });

export const textOf = (node: Nodes): string => {
  if ('value' in node) return node.value;
  if ('children' in node) return node.children.map(textOf).join('');
  return '';
};

// 同梱の markdown は GitHub でも読まれるので、`places.md#cookie` のような
// GitHub 向けのアンカーがサイトでも同じ見出しに着くよう、GitHub と同じ規則で作る
export const headingIdsOf = (tree: Root): Map<Heading, string> => {
  const seen = new Map<string, number>();
  const ids = new Map<Heading, string>();
  for (const node of tree.children) {
    if (node.type !== 'heading') continue;
    const base = textOf(node)
      .toLowerCase()
      .replaceAll(/[^\p{L}\p{N}\s_-]/gu, '')
      .replaceAll(/\s/gu, '-');
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    if (node.depth === 1) continue;
    ids.set(node, count === 0 ? base : `${base}-${String(count)}`);
  }
  return ids;
};

const titleOf = (name: string, file: string, tree: Root): string => {
  const first = tree.children.at(0);
  if (first?.type !== 'heading' || first.depth !== 1) {
    throw new Error(
      `${name}'s docs/${file} does not open with an h1, which the site uses as the page's title`,
    );
  }
  const extra = tree.children.filter(
    (node) => node !== first && node.type === 'heading' && node.depth === 1,
  );
  if (extra.length > 0) {
    throw new Error(
      `${name}'s docs/${file} has more than one h1; only the first is its title`,
    );
  }
  return textOf(first);
};

// 参照の並びは GUIDE.md の索引が決める。サイトに並びを書くと、索引と食い違える
const linkedTopicsOf = (tree: Root): string[] => {
  const topics: string[] = [];
  const visit = (node: Nodes) => {
    if (node.type === 'link') {
      const match = /^references\/([\w-]+)\.md(?:#.*)?$/u.exec(node.url);
      if (match?.[1] !== undefined && !topics.includes(match[1])) {
        topics.push(match[1]);
      }
    }
    if ('children' in node) {
      for (const child of node.children) visit(child);
    }
  };
  visit(tree);
  return topics;
};

const load = (name: string): ReferenceDoc[] => {
  const manifestPath = Object.keys(manifests).find(
    (path) => manifests[path]?.name === name,
  );
  if (manifestPath === undefined) {
    throw new Error(`No package in packages/ is named ${name}`);
  }
  const docsDir = manifestPath.replace(/package\.json$/u, 'docs/');
  const read = (file: string): string | undefined =>
    sources[`${docsDir}${file}`];

  const guideSource = read('GUIDE.md');
  if (guideSource === undefined) {
    throw new Error(`${name} ships no docs/GUIDE.md`);
  }
  const guide = parse(guideSource);
  const linked = linkedTopicsOf(guide);
  const shipped = Object.keys(sources)
    .filter((path) => path.startsWith(`${docsDir}references/`))
    .map((path) => path.slice(`${docsDir}references/`.length, -'.md'.length));

  const missing = linked.filter((slug) => !shipped.includes(slug));
  if (missing.length > 0) {
    throw new Error(
      `${name}'s docs/GUIDE.md links ${missing.map((slug) => `references/${slug}.md`).join(', ')}, which it does not ship`,
    );
  }
  const unlinked = shipped.filter((slug) => !linked.includes(slug));
  if (unlinked.length > 0) {
    throw new Error(
      `${name}'s docs/GUIDE.md does not link ${unlinked.map((slug) => `references/${slug}.md`).join(', ')}; the guide is the index of every reference`,
    );
  }

  return [
    {
      slug: null,
      file: 'GUIDE.md',
      tree: guide,
      title: titleOf(name, 'GUIDE.md', guide),
    },
    ...linked.map((slug) => {
      const file = `references/${slug}.md`;
      const tree = parse(read(file) ?? '');
      return { slug, file, tree, title: titleOf(name, file, tree) };
    }),
  ];
};

const cache = new Map<string, ReferenceDoc[]>();

export const referenceDocsOf = (name: string): ReferenceDoc[] => {
  const cached = cache.get(name);
  if (cached !== undefined) return cached;
  const docs = load(name);
  cache.set(name, docs);
  return docs;
};

export const referenceTopicsOf = (name: string): string[] =>
  referenceDocsOf(name).flatMap(({ slug }) => (slug === null ? [] : [slug]));

export const referenceIndexOf = (name: string): ReferenceIndexEntry[] =>
  referenceDocsOf(name).map(({ slug, title }) => ({ slug, title }));
