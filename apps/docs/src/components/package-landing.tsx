import { href } from '@k8ordo/framework';
import { text } from '@k8ordo/i18n';
import { Button } from '@k8ordo/ui';
import type { ReactNode } from 'react';

import type { SitePath } from '../links';
import { PageTitle } from './page-title';
import { Phrases } from './phrases';
import { Rich } from './rich';

import styles from './package-landing.module.css';

type LandingProps = {
  name: string;
  tagline: string;
  start: SitePath;
  install: string;
  demo?: ReactNode;
  children: ReactNode;
};

/** A package's landing: its name, tagline, the way in, a live demo when it has one, then its sections. */
export function PackageLanding({
  name,
  tagline,
  start,
  install,
  demo,
  children,
}: LandingProps) {
  return (
    <div className={styles.page}>
      <PageTitle name={name} />
      <section className={styles.hero}>
        <div className={styles.intro}>
          <h1 className={styles.name}>{name}</h1>
          <p className={styles.lead}>
            <Phrases>{tagline}</Phrases>
          </p>
          <div className={styles.start}>
            <Button href={href(start)}>
              {text({ ja: 'はじめる', en: 'Get started' })}
            </Button>
            <code className={styles.install}>{install}</code>
          </div>
        </div>
        {demo}
      </section>
      {children}
    </div>
  );
}

type SectionProps = {
  title: string;
  /** One sentence under the heading; a node when it holds a link. */
  body?: ReactNode;
  children: ReactNode;
};

/** One of a landing's sections: a short heading, a sentence, and what shows it. */
export function LandingSection({ title, body, children }: SectionProps) {
  return (
    <section className={styles.section}>
      <h2 className={styles.heading}>
        <Phrases>{title}</Phrases>
      </h2>
      {body !== undefined && (
        <p className={styles.body}>
          {typeof body === 'string' ? <Rich>{body}</Rich> : body}
        </p>
      )}
      {children}
    </section>
  );
}
