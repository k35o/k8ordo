'use client';

import { usePathname, withBase } from '@k8ordo/framework';
import { text } from '@k8ordo/i18n';
import { Button } from '@k8ordo/ui';

import { locales } from '../../../i18n';

import styles from './locale-switch.module.css';

export function LocaleSwitch() {
  const pathname = usePathname();
  const locale = locales.getLocale();

  return (
    <div className={styles.root}>
      <p className={styles.title}>
        {text({
          ja: '注文の確認',
          en: 'Review your order',
        })}
      </p>
      <div className={styles.row}>
        {locales.all.map((tag) => (
          <Button
            color={tag === locale ? 'primary' : 'base'}
            href={withBase(locales.localize(pathname, tag))}
            key={tag}
            size="sm"
            variant={tag === locale ? 'solid' : 'outline'}
          >
            {tag}
          </Button>
        ))}
      </div>
    </div>
  );
}
