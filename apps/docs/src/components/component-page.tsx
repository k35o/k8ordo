import { text } from '@k8ordo/i18n';
import { Anchor } from '@k8ordo/ui';
import type { ReactNode } from 'react';

import { STORYBOOK_URL } from '../constants';
import { pages } from '../data/components-nav';
import type { ComponentNavName } from '../data/components-nav';
import { headingIdsOf, referenceDocsOf, textOf } from '../data/references';
import { CodeCard } from './code-card';
import { PageTitle } from './page-title';
import { Phrases } from './phrases';
import { ReferenceAnchor } from './reference-anchor';
import { Rich } from './rich';

import styles from './component-page.module.css';

// 節が無いと参照へのリンクが行き先を失うので、ビルドを止める
const anchorOf = (name: string): string => {
  const doc = referenceDocsOf('@k8ordo/ui').find(
    (each) => each.slug === 'components',
  );
  if (doc === undefined) {
    throw new Error(
      'ComponentPage: @k8ordo/ui ships no references/components.md',
    );
  }
  for (const [heading, id] of headingIdsOf(doc.tree)) {
    if (heading.depth <= 3 && textOf(heading).split(' ')[0] === name) return id;
  }
  throw new Error(
    `ComponentPage: references/components.md has no section headed "${name}"`,
  );
};

/** The heading most component pages give their first example. */
export const basicUsageTitle = () =>
  text({ ja: '基本的な使い方', en: 'Basic usage' });

/** The link from a component's page to its props in the shipped reference. */
export const propsLink = () =>
  text({ ja: 'propsの一覧', en: 'Props reference' });

type PageProps = {
  /**
   * The component's name: its entry in `pages`, whose description the page
   * leads with, and its `### <name>` in components.md.
   */
  name: ComponentNavName;
  /** Where the props are documented, when it is not the section named `name`. */
  reference?: string;
  /** The import line, when it is not `name` alone from `@k8ordo/ui`. */
  importCode?: string;
  /** The Storybook story id, such as `components-form-switch--default`. */
  story: string;
  children: ReactNode;
};

/** A ui component's page: what it is, how to import it, and its examples. */
export function ComponentPage({
  name,
  reference = name,
  importCode = `import { ${name} } from '@k8ordo/ui';`,
  story,
  children,
}: PageProps) {
  return (
    <article className={styles.page}>
      <PageTitle name={name} />
      <header className={styles.header}>
        <h1 className={styles.title}>{name}</h1>
        <p className={styles.lead}>
          <Phrases>{pages[name].description()}</Phrases>
        </p>
        <CodeCard code={importCode} lang="ts" />
        <p className={styles.links}>
          <ReferenceAnchor
            hash={anchorOf(reference)}
            path="/:locale/ui/reference/:topic"
            topic="components"
          >
            {propsLink()}
          </ReferenceAnchor>
          <Anchor href={`${STORYBOOK_URL}/?path=/story/${story}`} openInNewTab>
            <Rich>
              {text({
                ja: 'Storybookで見る',
                en: 'View in Storybook',
              })}
            </Rich>
          </Anchor>
        </p>
      </header>
      <div className={styles.examples}>{children}</div>
    </article>
  );
}

type ExampleProps = {
  title: string;
  /** The section's id, for a link to it. */
  id?: string;
  children: ReactNode;
};

/** One example on a component's page: a heading, then its previews. */
export function ComponentExample({ title, id, children }: ExampleProps) {
  return (
    <section className={styles.example} id={id}>
      <h2 className={styles.heading}>
        <Phrases>{title}</Phrases>
      </h2>
      {children}
    </section>
  );
}
