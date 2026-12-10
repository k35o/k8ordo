import { href } from '@k8ordo/framework';
import { Anchor } from '@k8ordo/ui';
import type { ReactNode } from 'react';

import type { ReferenceTopicPath } from '../links';

type Props = {
  path: ReferenceTopicPath;
  topic: string;
  hash?: string;
  children: ReactNode;
};

export function ReferenceAnchor({ path, topic, hash, children }: Props) {
  return (
    <Anchor
      href={`${href(path, { topic })}${hash === undefined ? '' : `#${hash}`}`}
    >
      {children}
    </Anchor>
  );
}
