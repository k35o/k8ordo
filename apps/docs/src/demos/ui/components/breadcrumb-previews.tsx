'use client';

import { href } from '@k8ordo/framework';
import { Breadcrumb } from '@k8ordo/ui';

import styles from './breadcrumb-previews.module.css';

export function BreadcrumbBasicPreview() {
  return (
    <Breadcrumb.List>
      <Breadcrumb.Item>
        <Breadcrumb.Link href={href('/:locale')}>Home</Breadcrumb.Link>
      </Breadcrumb.Item>
      <Breadcrumb.Separator />
      <Breadcrumb.Item>
        <Breadcrumb.Link href={href('/:locale/ui/components')}>
          Components
        </Breadcrumb.Link>
      </Breadcrumb.Item>
      <Breadcrumb.Separator />
      <Breadcrumb.Item>
        <Breadcrumb.Link href={href('/:locale/ui/components/breadcrumb')}>
          Breadcrumb
        </Breadcrumb.Link>
      </Breadcrumb.Item>
    </Breadcrumb.List>
  );
}

export function BreadcrumbCurrentPagePreview() {
  return (
    <Breadcrumb.List>
      <Breadcrumb.Item>
        <Breadcrumb.Link href={href('/:locale')}>Home</Breadcrumb.Link>
      </Breadcrumb.Item>
      <Breadcrumb.Separator />
      <Breadcrumb.Item>
        <Breadcrumb.Link href={href('/:locale/ui/components')}>
          Components
        </Breadcrumb.Link>
      </Breadcrumb.Item>
      <Breadcrumb.Separator />
      <Breadcrumb.Item>
        <Breadcrumb.Link
          current
          href={href('/:locale/ui/components/breadcrumb')}
        >
          Breadcrumb
        </Breadcrumb.Link>
      </Breadcrumb.Item>
    </Breadcrumb.List>
  );
}

export function BreadcrumbSizesPreview() {
  return (
    <div className={styles.sizes}>
      <Breadcrumb.List size="sm">
        <Breadcrumb.Item>
          <Breadcrumb.Link href={href('/:locale')}>Home</Breadcrumb.Link>
        </Breadcrumb.Item>
        <Breadcrumb.Separator />
        <Breadcrumb.Item>
          <Breadcrumb.Link current href={href('/:locale/ui')}>
            Docs
          </Breadcrumb.Link>
        </Breadcrumb.Item>
      </Breadcrumb.List>
      <Breadcrumb.List size="md">
        <Breadcrumb.Item>
          <Breadcrumb.Link href={href('/:locale')}>Home</Breadcrumb.Link>
        </Breadcrumb.Item>
        <Breadcrumb.Separator />
        <Breadcrumb.Item>
          <Breadcrumb.Link current href={href('/:locale/ui')}>
            Docs
          </Breadcrumb.Link>
        </Breadcrumb.Item>
      </Breadcrumb.List>
      <Breadcrumb.List size="lg">
        <Breadcrumb.Item>
          <Breadcrumb.Link href={href('/:locale')}>Home</Breadcrumb.Link>
        </Breadcrumb.Item>
        <Breadcrumb.Separator />
        <Breadcrumb.Item>
          <Breadcrumb.Link current href={href('/:locale/ui')}>
            Docs
          </Breadcrumb.Link>
        </Breadcrumb.Item>
      </Breadcrumb.List>
    </div>
  );
}
