import { href } from '@k8ordo/framework';
import { text } from '@k8ordo/i18n';
import { Button } from '@k8ordo/ui';

import { GitHubIcon } from '../../components/github-icon';
import { Phrases } from '../../components/phrases';
import { Rich } from '../../components/rich';
import { PACKAGES } from '../../data/packages';

import styles from '../../styles/pages/home.module.css';

const COMMITMENTS = [
  {
    id: 'react',
    title: () => text({ ja: 'React', en: 'React' }),
    body: () =>
      text({
        ja: 'Async ReactとRSCを前提に設計しています。コンポーネントに非同期関数を渡すだけで、処理中の表示と楽観的更新が付きます。コンポーネントは、ラッパーを書かずにServer Componentへそのまま置けます。',
        en: 'Designed around Async React and RSC. Pass an async function to a component, and the pending state and optimistic update come with it. Components go straight into a Server Component, with no wrapper.',
      }),
  },
  {
    id: 'baseline',
    title: () => text({ ja: 'Baseline', en: 'Baseline' }),
    body: () =>
      text({
        ja: 'Baselineに入ったばかりの機能も積極的に使い、Web標準で作ることを優先しています。ページの切り替えにはNavigation APIを、ダイアログの開閉には`command`と`commandfor`を、メニューには`popover`を使います。',
        en: 'Features are used as soon as they reach Baseline, and web standards come first. Page changes run on the Navigation API, dialogs open with `command` and `commandfor`, and menus with `popover`.',
      }),
  },
  {
    id: 'typescript',
    title: () => text({ ja: 'TypeScript', en: 'TypeScript' }),
    body: () =>
      text({
        ja: '書き間違いを、型で防いでいます。リンク先のパスやロケールは、間違えると型エラーになります。値の種類と制約は1か所に書き、URLとフォームで共有します。',
        en: 'Types keep out typos. A wrong link path or locale is a type error. A value’s kind and constraints are written in one place, and the URL and the form share them.',
      }),
  },
];

const LAYERS: ReadonlyArray<{
  id: string;
  title: () => string;
  names: readonly string[];
}> = [
  {
    id: 'concerns',
    title: () =>
      text({
        ja: 'どのReactアプリでも使えるパッケージ',
        en: 'Runs in any React app',
      }),
    names: [
      '@k8ordo/ui',
      '@k8ordo/state',
      '@k8ordo/form',
      '@k8ordo/i18n',
      '@k8ordo/color-scheme',
      '@k8ordo/effects',
    ],
  },
  {
    id: 'foundation',
    title: () =>
      text({
        ja: 'ルーティングとフレームワーク',
        en: 'Routing and the framework',
      }),
    names: ['@k8ordo/router', '@k8ordo/framework'],
  },
  {
    id: 'vocabulary',
    title: () =>
      text({
        ja: '値の宣言',
        en: 'Declaring values',
      }),
    names: ['@k8ordo/field'],
  },
  {
    id: 'checks',
    title: () =>
      text({
        ja: 'ソースコードの検査',
        en: 'Checking the source',
      }),
    names: ['@k8ordo/lint', '@k8ordo/css-modules'],
  },
];

const packageOf = (name: string) => {
  const found = PACKAGES.find((pkg) => pkg.name === name);
  if (found === undefined) throw new Error(`home: ${name} is not in PACKAGES`);
  return found;
};

export default function Home() {
  return (
    <div className={styles.root}>
      {/* サイトの表紙だけは「k8ordo · k8ordo」にならないよう素の title */}
      <title>k8ordo</title>
      <section className={styles.hero}>
        {/* Heading は className を受けないため、ヒーローのみ生 h1（サイト内この1箇所限定） */}
        <h1 className={styles.title}>k8ordo</h1>
        <p className={styles.description}>
          <Phrases>
            {text({
              ja: '最新のReactとBaselineの機能を前提に作った、単体でも組み合わせても使えるReactのパッケージ集です。',
              en: 'React packages built on the newest React and Baseline, each usable on its own or together.',
            })}
          </Phrases>
        </p>
        <div className={styles.actions}>
          <Button href="#packages" size="md" variant="solid">
            {text({
              ja: 'パッケージを選ぶ',
              en: 'Pick a package',
            })}
          </Button>
          <Button
            color="base"
            href="https://github.com/k35o/k8ordo"
            openInNewTab
            size="md"
            startIcon={<GitHubIcon />}
            variant="skeleton"
          >
            {text({
              ja: 'GitHub',
              en: 'GitHub',
            })}
          </Button>
        </div>
      </section>

      <section aria-labelledby="commitments" className={styles.section}>
        <h2 className={styles.heading} id="commitments">
          {text({
            ja: '基本方針',
            en: 'Principles',
          })}
        </h2>
        <ul className={styles.cards}>
          {COMMITMENTS.map((commitment) => (
            <li className={styles.commitment} key={commitment.id}>
              <span className={styles.cardName}>
                <Rich>{commitment.title()}</Rich>
              </span>
              <span className={styles.cardBody}>
                <Rich>{commitment.body()}</Rich>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="packages" className={styles.section}>
        <h2 className={styles.heading} id="packages">
          {text({ ja: 'パッケージ', en: 'Packages' })}
        </h2>
        {LAYERS.map((layer) => (
          <div className={styles.layer} key={layer.id}>
            <p className={styles.layerTitle}>
              <Phrases>{layer.title()}</Phrases>
            </p>
            <ul className={styles.cards}>
              {layer.names.map((name) => {
                const pkg = packageOf(name);
                return (
                  <li key={name}>
                    <a className={styles.card} href={href(pkg.path)}>
                      <span className={styles.cardName}>{pkg.name}</span>
                      <span className={styles.cardBody}>
                        <Rich>{pkg.description()}</Rich>
                      </span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </section>
    </div>
  );
}
