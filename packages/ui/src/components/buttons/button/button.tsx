'use client';

import { clsx } from 'clsx';
import type {
  ComponentPropsWithRef,
  MouseEvent,
  MouseEventHandler,
  ReactNode,
} from 'react';
import { useTransition } from 'react';
import { useFormStatus } from 'react-dom';

import { getMessages } from '../../../i18n/current';
import { PendingSpinner, usePendingLook } from './pending-look';

import focusRing from '../../_internal/focus-ring.module.css';
import srOnly from '../../_internal/sr-only.module.css';
import styles from './button.module.css';
import pendingLook from './pending-look.module.css';

type AnchorAttributes = Omit<
  ComponentPropsWithRef<'a'>,
  | 'aria-disabled'
  | 'children'
  | 'className'
  | 'href'
  | 'rel'
  | 'style'
  | 'target'
  | 'type'
>;

type RenderAnchorProps<T extends string> = {
  href: NoInfer<T>;
  className: string;
  children: ReactNode;
  onClick: MouseEventHandler<HTMLAnchorElement> | undefined;
  'aria-disabled': true | undefined;
  target?: string;
  rel?: string;
} & Omit<AnchorAttributes, 'onClick'>;

type Look = {
  size?: 'sm' | 'md' | 'lg';
  color?: 'primary' | 'secondary' | 'base';
  variant?: 'solid' | 'outline' | 'skeleton';
  /** `full` fills the inline size of its container; `fit` (the default) wraps the content. */
  width?: 'fit' | 'full';
  startIcon?: ReactNode;
  endIcon?: ReactNode;
  children?: ReactNode;
  disabled?: boolean;
};

type ButtonProps = Look & {
  href?: undefined;
  type?: 'button' | 'submit' | 'reset';
  /**
   * 押したときに transition の中で走らせる処理。返した Promise が解決するまで
   * `aria-busy` と `aria-disabled` を立て、押されても何もしない。待ちが長引けば
   * ラベルの上にスピナーを重ねる。
   * ボタンはフォーカスを持ったままでいる。続けて押す同期の更新や、イベントが
   * 要る処理は `onClick` に書く。両方あれば `onClick` → `action` の順に呼び、
   * `onClick` が `preventDefault` したら `action` は呼ばない。
   */
  action?: () => void | Promise<void>;
  /**
   * 押せないことを `aria-disabled` で伝え、押されても何もしない。`disabled` と違い
   * ネイティブの disabled は付けず、ボタンはフォーカスを受ける。部品の状態で
   * 押せなくなるボタン（最後のページへの「次へ」）に使う。押したボタンが押せなく
   * なってもフォーカスを持ち続け、Firefox が再読み込みのときにネイティブの
   * disabled を読み込み前の値へ戻すこともない。
   */
  'aria-disabled'?: boolean;
  openInNewTab?: never;
  renderAnchor?: never;
} & Omit<
    ComponentPropsWithRef<'button'>,
    'aria-disabled' | 'children' | 'className' | 'disabled' | 'style' | 'type'
  >;

type LinkProps<T extends string> = Look & {
  /** あれば `<button>` の代わりに `<a>` を描く。 */
  href: T;
  type?: never;
  action?: never;
  'aria-disabled'?: never;
  /**
   * Opens the link in a new tab (`target="_blank"`, `rel="noopener noreferrer"`)
   * and adds the hidden wording that says so to its name.
   */
  openInNewTab?: boolean;
  /** `<a>` の代わりに描く要素。Next.js の `Link` などに受け取った props を展開する。 */
  renderAnchor?: (props: RenderAnchorProps<T>) => ReactNode;
} & AnchorAttributes;

// 1 つのジェネリックな union にしないのは、TypeScript がそこから onClick などの
// 引数の型を推論できないため。ボタンの形を最後に置くのは、ComponentProps が
// 最後のシグネチャを読むため。
type ButtonComponent = {
  <T extends string>(props: LinkProps<T>): ReactNode;
  (props: ButtonProps): ReactNode;
};

type ButtonRest = Omit<
  ButtonProps,
  keyof Look | 'type' | 'action' | 'aria-disabled'
>;
type LinkRest<T extends string> = Omit<
  LinkProps<T>,
  keyof Look | 'type' | 'action' | 'aria-disabled'
>;

const isLink = <T extends string>(
  rest: ButtonRest | LinkRest<T>,
): rest is LinkRest<T> => rest.href !== undefined;

const VARIANT = {
  solid: {
    primary: styles.solidPrimary,
    secondary: styles.solidSecondary,
    base: styles.solidBase,
  },
  outline: {
    primary: styles.outlinePrimary,
    secondary: styles.outlineSecondary,
    base: styles.outlineBase,
  },
} as const;

const SIZE = { sm: styles.sm, md: styles.md, lg: styles.lg } as const;

const WIDTH = { fit: undefined, full: styles.fullWidth } as const;

// Stable module-level reference so it is not re-created on every render
// (default prop function expressions break referential equality).
const defaultRenderAnchor = ({
  children: anchorChildren,
  ...rest
}: RenderAnchorProps<string>): ReactNode => <a {...rest}>{anchorChildren}</a>;

export const Button: ButtonComponent = <T extends string>({
  size = 'md',
  color = 'primary',
  variant = 'solid',
  width = 'fit',
  disabled = false,
  startIcon,
  endIcon,
  children,
  type = 'button',
  action,
  'aria-disabled': ariaDisabled = false,
  ...rest
}: ButtonProps | LinkProps<T>): ReactNode => {
  const [transitionPending, startTransition] = useTransition();
  const { pending: formPending } = useFormStatus();
  const isPending = transitionPending || (type === 'submit' && formPending);
  const showsPending = usePendingLook(isPending);
  const isUnavailable = disabled || ariaDisabled;
  const ignoresPresses = isUnavailable || isPending;

  const hasStartIcon = startIcon !== undefined;
  const hasEndIcon = endIcon !== undefined;

  const className = clsx(
    styles.root,
    variant === 'skeleton' ? styles.skeleton : VARIANT[variant][color],
    focusRing.ring,
    SIZE[size],
    WIDTH[width],
    (hasStartIcon || hasEndIcon) && styles.withIcons,
    isUnavailable && styles.disabled,
    showsPending && pendingLook.host,
  );
  const opensInNewTab = isLink(rest) && rest.openInNewTab === true;
  const content = (
    <>
      <span
        className={clsx(
          styles.content,
          (hasStartIcon || hasEndIcon) && styles.iconRow,
          hasStartIcon && !hasEndIcon && variant !== 'skeleton'
            ? styles.iconsCentered
            : hasEndIcon && styles.iconsApart,
          showsPending && pendingLook.concealed,
        )}
      >
        {startIcon}
        {children}
        {opensInNewTab && (
          <span className={srOnly.srOnly}>{getMessages().opensInNewTab}</span>
        )}
        {endIcon}
      </span>
      {showsPending && <PendingSpinner size={size === 'lg' ? 'md' : 'sm'} />}
    </>
  );

  if (isLink(rest)) {
    const {
      href,
      onClick,
      openInNewTab: _openInNewTab,
      renderAnchor = defaultRenderAnchor,
      ...anchorRest
    } = rest;
    return renderAnchor({
      ...anchorRest,
      href,
      className,
      children: content,
      ...(opensInNewTab && {
        target: '_blank',
        rel: 'noopener noreferrer',
      }),
      'aria-disabled': disabled || undefined,
      // <a> には disabled が無いので、無効なあいだはクリックで遷移させない。
      onClick: disabled
        ? (event: MouseEvent<HTMLAnchorElement>) => {
            event.preventDefault();
          }
        : onClick,
    });
  }

  const { href: _href, onClick, ...buttonRest } = rest;
  // 無効なときもハンドラを付けるのは、保留中と aria-disabled の <button> には
  // ネイティブの disabled が付かず、押せば click が届くため。
  const handleClick =
    onClick || action || ignoresPresses
      ? (event: MouseEvent<HTMLButtonElement>) => {
          if (ignoresPresses) {
            event.preventDefault();
            return;
          }
          onClick?.(event);
          if (event.defaultPrevented) return;
          if (action) {
            startTransition(async () => {
              await action();
            });
          }
        }
      : undefined;

  return (
    <button
      {...buttonRest}
      aria-busy={isPending || undefined}
      aria-disabled={ignoresPresses || undefined}
      className={className}
      // 保留中にネイティブの disabled を付けないのは、押されてフォーカスを持つ要素が
      // disabled になると、Chromium が描画の更新でフォーカスを body へ落とすため。
      // 二重の実行は handleClick が止める。入力欄の Enter による暗黙の送信も、既定の
      // ボタンへの click を経るので同じく止まる。
      disabled={disabled}
      onClick={handleClick}
      // lint の button-has-type は変数の type を読めないので、値ごとにリテラルで書く。
      type={
        type === 'submit' ? 'submit' : type === 'reset' ? 'reset' : 'button'
      }
    >
      {content}
    </button>
  );
};
