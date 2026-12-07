import { href } from '@k8ordo/framework';
import { text } from '@k8ordo/i18n';
import { Button, Heading } from '@k8ordo/ui';

import { GitHubIcon } from '../../components/github-icon';
import { Rich } from '../../components/rich';
import { PACKAGES } from '../../data/packages';

import styles from '../../styles/pages/home.module.css';

type Discipline = { title: string; description: string };

export default function Home() {
  const disciplines: Discipline[] = [
    {
      title: text({ ja: 'Baselineだけ', en: 'Baseline only' }),
      description: text({
        ja: '主要な4つのブラウザがすべて対応した時点（Baseline newly available）で、新しい機能を使います。その30か月後のwidely availableは待ちません。ポリフィルとフォールバックは持たないので、古いブラウザでは動きません。',
        en: 'A feature is used as soon as all four core browsers ship it (Baseline newly available). We do not wait the further 30 months for widely available. There are no polyfills or fallbacks, so old browsers are not supported.',
      }),
    },
    {
      title: text({
        ja: 'Reactの最新に追従する',
        en: 'Always on the latest React',
      }),
      description: text({
        ja: 'React 19とServer Componentsを前提にし、新しい書き方が出れば取り入れます。互換性のために古い書き方は残しません。どのパッケージも書き方は1つです。',
        en: 'React 19 and Server Components are assumed, and new idioms are adopted as they arrive. No old idioms are kept for compatibility. Every package has one way to write each thing.',
      }),
    },
    {
      title: text({ ja: 'TypeScript Safe', en: 'TypeScript safe' }),
      description: text({
        ja: '間違った使い方は、書いた時点で型エラーになるように作っています。ドキュメントや生成物も型から作るので、実装と食い違いません。',
        en: 'Wrong usage is a type error as soon as you write it. Docs and generated files are built from the types, so they match the implementation.',
      }),
    },
    {
      title: text({ ja: 'エージェントが読める', en: 'Readable by agents' }),
      description: text({
        ja: 'どのパッケージも、自分のドキュメントをnpmパッケージに同梱しています。エージェントは`node_modules/@k8ordo/<name>/docs/`から、インストールしたバージョンのドキュメントを読めます。',
        en: 'Every package ships its own documentation inside the npm package. An agent reads the docs for the installed version from `node_modules/@k8ordo/<name>/docs/`.',
      }),
    },
  ];

  return (
    <div className={styles.root}>
      {/* サイトの表紙だけは「k8ordo · k8ordo」にならないよう素の title */}
      <title>k8ordo</title>
      <section className={styles.hero}>
        <div className={styles.heroBody}>
          {/* Heading は className を受けないため、ヒーローのみ生 h1（サイト内この1箇所限定） */}
          <h1 className={styles.title}>
            k8ordo
            <span aria-hidden className={styles.dot} />
          </h1>
          <p className={styles.description}>
            {text({
              ja: 'Baselineに入った機能を、制限なく使うReactのライブラリ群',
              en: 'React libraries that use Baseline features without holding back',
            })}
          </p>
          <div className={styles.actions}>
            <Button href={href('/:locale/ui')} size="md" variant="solid">
              {text({ ja: 'UIを見る', en: 'Explore UI' })}
            </Button>
            <Button
              color="base"
              href="https://github.com/k35o/k8ordo"
              openInNewTab
              size="md"
              startIcon={<GitHubIcon />}
              variant="skeleton"
            >
              GitHub
            </Button>
          </div>
        </div>
      </section>

      <section className={styles.members}>
        <Heading level="h2">
          {text({ ja: 'パッケージ', en: 'Packages' })}
        </Heading>
        <ul className={styles.memberList}>
          {PACKAGES.map((pkg) => (
            <li key={pkg.name}>
              <a className={styles.member} href={href(pkg.path)}>
                <span className={styles.memberName}>{pkg.name}</span>
                <span className={styles.memberDescription}>
                  <Rich>{pkg.description()}</Rich>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.disciplines}>
        <Heading level="h2">
          {text({ ja: '共通の前提', en: 'Shared commitments' })}
        </Heading>
        <ol className={styles.disciplineList}>
          {disciplines.map((discipline) => (
            <li className={styles.discipline} key={discipline.title}>
              <div className={styles.disciplineBody}>
                <p className={styles.disciplineTitle}>{discipline.title}</p>
                <p className={styles.disciplineDescription}>
                  <Rich>{discipline.description}</Rich>
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
