'use client';

/**
 * 開いている manual のポップオーバー（ContextMenu）のレイヤースタック。
 *
 * auto と hint のポップオーバーはブラウザの close watcher が Escape で最も内側の
 * 1 枚を閉じるが、manual には close watcher が無い。APG に合わせて最も内側（最後に
 * 開いた）1 枚だけを閉じるため、リスナはモジュール全体で 1 つだけ持ち、スタック
 * 最上位へディスパッチする。
 */
type Layer = {
  element: HTMLElement;
  close: () => void;
};

const layers: Layer[] = [];

const handleKeyDown = (event: KeyboardEvent) => {
  if (event.key !== 'Escape' || event.defaultPrevented) {
    return;
  }
  const top = layers.at(-1);
  // 中で auto のポップオーバー（ContextMenu のサブメニュー）が開いていれば、
  // それを閉じるのはブラウザの close watcher に任せる
  const nestedOpen = top?.element.querySelector(':popover-open');
  if (!top || nestedOpen !== null) {
    return;
  }
  // 外側の auto のポップオーバーや modal dialog の close watcher に Escape を
  // 届かせないため preventDefault は必須。keydown を止めると close request は
  // 起きない
  event.preventDefault();
  top.close();
};

export const pushEscapeLayer = (
  element: HTMLElement,
  close: () => void,
): (() => void) => {
  if (layers.length === 0) {
    window.addEventListener('keydown', handleKeyDown);
  }
  const layer = { element, close };
  layers.push(layer);

  return () => {
    const index = layers.lastIndexOf(layer);
    if (index !== -1) {
      layers.splice(index, 1);
    }
    if (layers.length === 0) {
      window.removeEventListener('keydown', handleKeyDown);
    }
  };
};
