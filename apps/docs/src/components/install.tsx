import { text } from '@k8ordo/i18n';

import { nodeOf, peersOf } from '../data/peers';
import { CodeBlock } from './code-block';
import { InstallTabs } from './install-tabs';
import { Rich } from './rich';

/**
 * The same packages as `npm install`, `pnpm add` and `yarn add`, in tabs;
 * with `dev`, as dev dependencies.
 */
export function InstallCommand({
  packages,
  dev = false,
}: {
  packages: string;
  dev?: boolean;
}) {
  const flag = dev ? '-D ' : '';
  return (
    <InstallTabs
      npm={<CodeBlock code={`npm install ${flag}${packages}`} lang="bash" />}
      pnpm={<CodeBlock code={`pnpm add ${flag}${packages}`} lang="bash" />}
      yarn={<CodeBlock code={`yarn add ${flag}${packages}`} lang="bash" />}
    />
  );
}

// アプリがすでに持っているもの。インストールのコマンドには並べず、動く環境に書く
const HOST = new Set(['react', 'react-dom', 'vite', 'vite-plus']);

// README の範囲（`≥19.3.0`）と engines（`>=26.13.1`）から下限だけを取り出し、
// 末尾の `.0` を落として `19.3`、`26.13.1` のように人が書く形にする。上限のある
// 範囲は「以上」と書けないので、ここで止めて書き方を考え直させる
const lowerBound = (name: string, range: string): string => {
  const bound = /^(?:≥|>=)(?<version>\d+\.\d+\.\d+)$/u.exec(range)?.groups
    ?.version;
  if (bound === undefined) {
    throw new Error(
      `${name}: ${range} is not a bare lower bound, which the requirements list can say`,
    );
  }
  return bound.replace(/(?:\.0)+$/u, '');
};

/** The lower bound of one of a `@k8ordo/*` package's peers, e.g. `4.3.3` or `19.3`. */
export const peerVersionOf = (name: string, peer: string): string => {
  const range = peersOf(name).find((entry) => entry.name === peer)?.version;
  if (range === undefined) {
    throw new Error(`${name}: ${peer} is not one of its peers`);
  }
  return lowerBound(peer, range);
};

/**
 * The series a peer is pinned to: the minor of a 0.x peer (`0.21.x` for
 * `≥0.21.0 <0.22.0`), or the major of a caret range (`1.x` for `^1.0.0`).
 * Any other shape of range fails the build.
 */
export const peerSeriesOf = (name: string, peer: string): string => {
  const range = peersOf(name).find((entry) => entry.name === peer)?.version;
  const series =
    /^(?:≥(?<minor>0\.\d+)\.\d+ <0\.\d+\.0|\^(?<major>[1-9]\d*)\.\d+\.\d+)$/u.exec(
      range ?? '',
    )?.groups;
  const pinned = series?.minor ?? series?.major;
  if (pinned === undefined) {
    throw new Error(
      `${name}: ${peer}'s range ${String(range)} is neither one 0.x minor series nor one major`,
    );
  }
  return `${pinned}.x`;
};

/**
 * Where the guide for AI agents ships in an installed package, for an
 * AGENTS.md to point at. Every `get-started` page says it under the install.
 */
export const agentDocs = () =>
  text({
    ja: 'AIのコーディングエージェント向けのガイドは、パッケージの`docs/GUIDE.md`に入っています。`AGENTS.md`などに次の文を足して、エージェントに読ませます。',
    en: 'The guide for AI agents ships in the package as `docs/GUIDE.md`. Add these lines to your `AGENTS.md` or the like, so the agent reads it.',
  });

const agentDocsLines = (name: string) =>
  `Before writing code with ${name}, read\nnode_modules/${name}/docs/GUIDE.md.`;

export const getStartedIntroduction = (name: string) =>
  text({
    ja: `\`${name}\`を入れて、アプリで使えるようにします。`,
    en: `Install \`${name}\` and set it up in your application.`,
  });

/**
 * What a `@k8ordo/*` package runs with: React, Vite, Vite+, Node.js and TypeScript,
 * as far as it declares them. The versions are read from its README's peer
 * table and its `engines`, never written on the site. `react-dom` goes with
 * React, and the `@types/*` peers with TypeScript, so neither gets a line.
 */
export function Requirements({ name }: { name: string }) {
  const peers = peersOf(name);
  const versionOf = (peer: string): string | undefined =>
    peers.some((entry) => entry.name === peer)
      ? peerVersionOf(name, peer)
      : undefined;
  const node = nodeOf(name);
  const items = [
    [
      'react',
      versionOf('react'),
      (version: string) =>
        text({ ja: `React ${version}以上`, en: `React ${version} or later` }),
    ],
    [
      'vite',
      versionOf('vite'),
      (version: string) =>
        text({ ja: `Vite ${version}以上`, en: `Vite ${version} or later` }),
    ],
    [
      'vite-plus',
      versionOf('vite-plus'),
      (version: string) =>
        text({ ja: `Vite+ ${version}以上`, en: `Vite+ ${version} or later` }),
    ],
    [
      'node',
      node === undefined ? undefined : lowerBound('node', node),
      (version: string) =>
        text({
          ja: `Node.js ${version}以上`,
          en: `Node.js ${version} or later`,
        }),
    ],
    [
      'typescript',
      versionOf('typescript'),
      (version: string) =>
        text({
          ja: `TypeScript ${version}以上`,
          en: `TypeScript ${version} or later`,
        }),
    ],
  ] as const;

  return (
    <>
      <p>{text({ ja: '次の環境で動きます。', en: 'It runs with:' })}</p>
      <ul>
        {items.map(([key, version, say]) =>
          version === undefined ? null : <li key={key}>{say(version)}</li>,
        )}
      </ul>
    </>
  );
}

/**
 * The install command of a `@k8ordo/*` package and what it runs with. The
 * command adds the package's required peers, apart from what the application
 * already has (React, Vite); an optional peer belongs on the page of the
 * feature that needs it. `dev` installs them as dev dependencies, for a
 * package whose build leaves nothing of it to install where the
 * application runs.
 */
export function PackageInstall({
  name,
  dev = false,
}: {
  name: string;
  dev?: boolean;
}) {
  const required = peersOf(name)
    .filter((peer) => !peer.optional && !HOST.has(peer.name))
    .map((peer) => peer.name);

  return (
    <>
      <InstallCommand dev={dev} packages={[name, ...required].join(' ')} />
      <Requirements name={name} />
      <p>
        <Rich>{agentDocs()}</Rich>
      </p>
      <CodeBlock code={agentDocsLines(name)} lang="md" title="AGENTS.md" />
    </>
  );
}
