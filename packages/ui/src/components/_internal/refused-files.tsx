import { clsx } from 'clsx';
import type { FC } from 'react';

import { getLocale, getMessages } from '../../i18n/current';
import type { RefusedFiles as Refused } from '../../internal/sort-files';

import styles from './refused-files.module.css';

type Props = {
  refused: Refused;
  className: string;
};

// 文を入れるときに作った live region は読み上げられないことがあるので、
// 外枠は文が無くても描いておき、中の文だけを出し入れする
export const RefusedFiles: FC<Props> = ({ refused, className }) => {
  const messages = getMessages();
  const list = (names: readonly string[]) =>
    new Intl.ListFormat(getLocale(), { type: 'conjunction' }).format(names);
  const names = (files: readonly File[]) =>
    list(files.map((file) => file.name));

  return (
    <div className={clsx(styles.refused, className)} role="status">
      {refused.folder.length > 0 && (
        <p>{`${messages.fileRefusedFolder}: ${list(refused.folder)}`}</p>
      )}
      {refused.type.length > 0 && (
        <p>{`${messages.fileRefusedType}: ${names(refused.type)}`}</p>
      )}
      {refused.limit.length > 0 && (
        <p>{`${messages.fileRefusedLimit}: ${names(refused.limit)}`}</p>
      )}
    </div>
  );
};
