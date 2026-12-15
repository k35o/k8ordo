import { expect } from 'storybook/test';

import preview from '../../../../.storybook/preview';
import { Anchor } from './anchor';

const meta = preview.meta({
  title: 'components/navigation/anchor',
  component: Anchor,
});

// kind は renderAnchor に渡す値で、<a> の属性ではない。新しいタブで開くことは
// 読み上げ専用の文言で伝え、リンクは本文の行の流れに乗ったまま折り返す
export const OpenInNewTab = meta.story({
  args: {
    href: 'https://example.com',
    openInNewTab: true,
    children: 'external link',
  },
  play: async ({ canvas }) => {
    const link = canvas.getByRole('link');
    await expect(link).not.toHaveAttribute('kind');
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    await expect(link).toHaveAccessibleName(
      'external link 新しいタブで開きます',
    );
    await expect(link.querySelector('svg')).not.toBeNull();
    await expect(getComputedStyle(link).display).toBe('inline');
  },
});

export const ExternalInSameTab = meta.story({
  args: {
    href: 'https://example.com',
    children: 'external link',
  },
  play: async ({ canvas }) => {
    const link = canvas.getByRole('link');
    await expect(link).not.toHaveAttribute('target');
    await expect(link).not.toHaveAttribute('rel');
    await expect(link).toHaveAccessibleName('external link');
    await expect(link.querySelector('svg')).toBeNull();
  },
});

export const Internal = meta.story({
  args: {
    href: '/blog',
    children: 'internal link',
  },
  play: async ({ canvas }) => {
    const link = canvas.getByRole('link');
    await expect(link).not.toHaveAttribute('kind');
    await expect(link).not.toHaveAttribute('target');
  },
});

const routerLinkProbe = (href: string, openInNewTab = false) => (
  <p key={`${href} ${String(openInNewTab)}`}>
    <Anchor
      href={href}
      openInNewTab={openInNewTab}
      renderAnchor={({ kind, children, ...props }) => (
        <a {...props} data-router-link={kind === 'internal' ? '' : undefined}>
          {children}
        </a>
      )}
    >
      {href}
    </Anchor>
  </p>
);

// 内部リンクだけをルーターの Link に差し替えるときは、kind で分ける
export const RenderAnchor = meta.story({
  render: () => (
    <>
      {routerLinkProbe('/blog')}
      {routerLinkProbe('https://example.com')}
      {routerLinkProbe('/docs', true)}
    </>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { name: '/blog' })).toHaveAttribute(
      'data-router-link',
    );
    await expect(
      canvas.getByRole('link', { name: 'https://example.com' }),
    ).not.toHaveAttribute('data-router-link');
    await expect(
      canvas.getByRole('link', { name: '/docs 新しいタブで開きます' }),
    ).not.toHaveAttribute('data-router-link');
  },
});

export const KindByUrlShape = meta.story({
  render: () => (
    <>
      {[
        '//example.com/a',
        '/\\example.com/b',
        'HTTPS://example.com/c',
        'http-guide',
        'mailto:hello@example.com',
        '?page=2',
      ].map((href) => routerLinkProbe(href))}
    </>
  ),
  play: async ({ canvas }) => {
    for (const href of [
      '//example.com/a',
      '/\\example.com/b',
      'HTTPS://example.com/c',
    ]) {
      const link = canvas.getByRole('link', { name: href });
      await expect(link).not.toHaveAttribute('data-router-link');
      await expect(link).not.toHaveAttribute('target');
    }
    for (const href of ['http-guide', 'mailto:hello@example.com', '?page=2']) {
      const link = canvas.getByRole('link', { name: href });
      await expect(link).toHaveAttribute('data-router-link');
      await expect(link).not.toHaveAttribute('target');
    }
  },
});
