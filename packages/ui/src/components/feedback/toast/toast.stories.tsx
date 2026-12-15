import { useRef } from 'react';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import preview from '../../../../.storybook/preview';
import { afterRenderingUpdate } from '../../../../.storybook/rendering';
import { Button } from '../../buttons/button';
import { Anchor } from '../../navigation/anchor';
import type { Status } from './../../../types/variables';
import { useToast } from './context';
import type { ToastOptions } from './context';
import { ToastProvider } from './provider';

import styles from './toast.stories.module.css';

const ToastTrigger = ({
  label = 'トーストを呼ぶ',
  message = 'トーストを呼びました',
  options,
  tone = 'success',
}: {
  label?: string;
  message?: string;
  options?: ToastOptions;
  tone?: Status;
}) => {
  const { open } = useToast();
  return (
    <Button
      onClick={() => {
        open(tone, message, options);
      }}
    >
      {label}
    </Button>
  );
};

const closestToastItem = (element: HTMLElement) => {
  const item = element.closest('[data-toast-id]');
  if (!(item instanceof HTMLElement)) {
    throw new TypeError('トーストの外側の要素が渡されました');
  }
  return item;
};

const meta = preview.meta({
  title: 'components/feedback/toast',
  component: ToastProvider,
  decorators: [
    (Story) => (
      <ToastProvider>
        <Story />
      </ToastProvider>
    ),
  ],
  render: () => <ToastTrigger />,
});

export const Primary = meta.story({
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole('button', { name: 'トーストを呼ぶ' }),
    );
    const body = within(canvasElement.ownerDocument.body);
    const toast = await body.findByRole('status');
    await expect(toast).toHaveTextContent('トーストを呼びました');
    // 手動で閉じられる（閉じるボタンが必ず付く）。出現アニメーション完了を待つ
    await waitFor(() => {
      expect(
        within(toast).getByRole('button', { name: '閉じる' }),
      ).toBeVisible();
    });
  },
});

export const Tones = meta.story({
  render: () => (
    <div className={styles.triggers}>
      <ToastTrigger label="success" message="成功しました" tone="success" />
      <ToastTrigger label="info" message="情報です" tone="info" />
      <ToastTrigger label="warning" message="警告です" tone="warning" />
      <ToastTrigger label="error" message="失敗しました" tone="error" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole('button', { name: 'success' }));
    await expect(await body.findByRole('status')).toHaveTextContent(
      '成功しました',
    );
    // error / warning は割り込み読み上げの alert ロールになる
    await userEvent.click(canvas.getByRole('button', { name: 'error' }));
    await expect(await body.findByRole('alert')).toHaveTextContent(
      '失敗しました',
    );
  },
});

export const CloseButton = meta.story({
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole('button', { name: 'トーストを呼ぶ' }),
    );
    const body = within(canvasElement.ownerDocument.body);
    const toast = await body.findByRole('status');
    await userEvent.click(
      within(toast).getByRole('button', { name: '閉じる' }),
    );
    await waitFor(() => {
      expect(body.queryByRole('status')).not.toBeInTheDocument();
    });
  },
});

// 閉じたトーストは、畳む transition を終えたところで外れる。動きを減らす
// 設定（試験はこちらで走る）では transition が無いので、待たずに外れる
export const RemovedOnceCollapsed = meta.story({
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole('button', { name: 'トーストを呼ぶ' }),
    );
    const body = within(canvasElement.ownerDocument.body);
    const toast = await body.findByRole('status');
    const item = toast.closest('[data-toast-id]');
    await userEvent.click(
      within(toast).getByRole('button', { name: '閉じる' }),
    );

    await waitFor(() => {
      expect(item).toHaveAttribute('data-closing');
    });
    await Promise.allSettled(
      item?.getAnimations().map(async (exit) => exit.finished) ?? [],
    );
    await afterRenderingUpdate();

    await expect(item).not.toBeInTheDocument();
  },
});

export const AutoDismiss = meta.story({
  render: () => (
    <ToastTrigger message="500ms で消えます" options={{ duration: 500 }} />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole('button', { name: 'トーストを呼ぶ' }),
    );
    const body = within(canvasElement.ownerDocument.body);
    await expect(await body.findByRole('status')).toBeInTheDocument();
    await waitFor(
      () => {
        expect(body.queryByRole('status')).not.toBeInTheDocument();
      },
      { timeout: 3000 },
    );
  },
});

export const Persistent = meta.story({
  render: () => (
    <ToastTrigger
      message="自動では消えません"
      options={{ duration: Number.POSITIVE_INFINITY }}
      tone="error"
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole('button', { name: 'トーストを呼ぶ' }),
    );
    const body = within(canvasElement.ownerDocument.body);
    const toast = await body.findByRole('alert');
    // AutoDismiss(500ms) より十分長く待っても残っていることを確認する
    await new Promise((resolve) => {
      setTimeout(resolve, 1200);
    });
    await expect(toast).toBeVisible();
    // 閉じるボタンでだけ閉じられる
    await userEvent.click(
      within(toast).getByRole('button', { name: '閉じる' }),
    );
    await waitFor(() => {
      expect(body.queryByRole('alert')).not.toBeInTheDocument();
    });
  },
});

const CloseByIdRender = () => {
  const { open, close } = useToast();
  const pendingIdRef = useRef('');
  return (
    <div className={styles.triggers}>
      <Button
        onClick={() => {
          pendingIdRef.current = open('info', '同期しています', {
            duration: Number.POSITIVE_INFINITY,
          });
          open('success', '保存しました', {
            duration: Number.POSITIVE_INFINITY,
          });
        }}
      >
        同期を始める
      </Button>
      <Button
        onClick={() => {
          close(pendingIdRef.current);
        }}
      >
        同期を終える
      </Button>
    </div>
  );
};

export const CloseById = meta.story({
  render: () => <CloseByIdRender />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole('button', { name: '同期を始める' }));
    await expect(await body.findByText('同期しています')).toBeInTheDocument();
    // open が返した id で、そのトーストだけを閉じられる
    await userEvent.click(canvas.getByRole('button', { name: '同期を終える' }));
    await waitFor(() => {
      expect(body.queryByText('同期しています')).not.toBeInTheDocument();
    });
    await expect(body.getByText('保存しました')).toBeInTheDocument();
  },
});

export const PauseOnHover = meta.story({
  render: () => (
    <ToastTrigger message="ホバー中は消えません" options={{ duration: 1000 }} />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole('button', { name: 'トーストを呼ぶ' }),
    );
    const body = within(canvasElement.ownerDocument.body);
    const toast = await body.findByRole('status');
    // すぐにホバーしてタイマーを止める
    await userEvent.hover(toast);
    await new Promise((resolve) => {
      setTimeout(resolve, 1500);
    });
    await expect(body.getByRole('status')).toBeVisible();
    // ホバーを外すと残り時間で自動クローズが再開する
    await userEvent.unhover(toast);
    await waitFor(
      () => {
        expect(body.queryByRole('status')).not.toBeInTheDocument();
      },
      { timeout: 3000 },
    );
  },
});

const centerOf = (element: Element) => {
  const box = element.getBoundingClientRect();
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
};

const pointerTargetAt = (element: Element) => {
  const { x, y } = centerOf(element);
  return element.ownerDocument.elementFromPoint(x, y);
};

// 合成のポインタはどの要素の上にあるかを確かめずに届くので、ブラウザの当たり
// 判定（elementFromPoint）で、トーストの横のボタンにポインタが届くかを見る
export const PointerReachesPageBesideToast = meta.story({
  render: () => (
    <>
      <ToastTrigger options={{ duration: Number.POSITIVE_INFINITY }} />
      <div className={styles.besideToasts}>
        <Button>下書きを開く</Button>
      </div>
    </>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole('button', { name: 'トーストを呼ぶ' }),
    );
    const toast = await within(canvasElement.ownerDocument.body).findByRole(
      'status',
    );
    const beside = canvas.getByRole('button', { name: '下書きを開く' });
    const toastBox = toast.getBoundingClientRect();
    const besideBox = beside.getBoundingClientRect();
    await expect(besideBox.top).toBeLessThan(toastBox.bottom);
    await expect(besideBox.bottom).toBeGreaterThan(toastBox.top);

    await expect(beside.contains(pointerTargetAt(beside))).toBe(true);
    await expect(toast.contains(pointerTargetAt(toast))).toBe(true);
  },
});

const pageVisibility = { hidden: false };

const showPage = (hidden: boolean) => {
  pageVisibility.hidden = hidden;
  document.dispatchEvent(new Event('visibilitychange'));
};

export const PauseWhileHidden = meta.story({
  render: () => (
    <ToastTrigger
      message="ページが隠れている間は消えません"
      options={{ duration: 1000 }}
    />
  ),
  // 試験のブラウザではタブを裏に回せないので、document の表示状態だけを差し替える
  beforeEach: () => {
    Object.defineProperty(document, 'visibilityState', {
      configurable: true,
      get: () => (pageVisibility.hidden ? 'hidden' : 'visible'),
    });
    return () => {
      pageVisibility.hidden = false;
      Reflect.deleteProperty(document, 'visibilityState');
    };
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole('button', { name: 'トーストを呼ぶ' }),
    );
    const body = within(canvasElement.ownerDocument.body);
    const toast = await body.findByRole('status');

    showPage(true);
    await new Promise((resolve) => {
      setTimeout(resolve, 1500);
    });
    await expect(toast).toBeVisible();

    showPage(false);
    await waitFor(
      () => {
        expect(body.queryByRole('status')).not.toBeInTheDocument();
      },
      { timeout: 3000 },
    );
  },
});

export const PauseOnFocus = meta.story({
  render: () => (
    <ToastTrigger
      message="フォーカス中は消えません"
      options={{ duration: 1000 }}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole('button', { name: 'トーストを呼ぶ' }),
    );
    const body = within(canvasElement.ownerDocument.body);
    const toast = await body.findByRole('status');
    // Tab で閉じるボタンにフォーカスを移すとタイマーが止まる (WCAG 2.2.1)
    await userEvent.tab();
    await expect(
      within(toast).getByRole('button', { name: '閉じる' }),
    ).toHaveFocus();
    await new Promise((resolve) => {
      setTimeout(resolve, 1500);
    });
    await expect(body.getByRole('status')).toBeVisible();
    // フォーカスが外れると残り時間で自動クローズが再開する
    await userEvent.tab();
    await waitFor(
      () => {
        expect(body.queryByRole('status')).not.toBeInTheDocument();
      },
      { timeout: 3000 },
    );
  },
});

export const WithAction = meta.story({
  render: () => (
    <ToastTrigger
      message="下書きを削除しました"
      options={{
        action: <Anchor href="#undo">元に戻す</Anchor>,
        duration: Number.POSITIVE_INFINITY,
      }}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole('button', { name: 'トーストを呼ぶ' }),
    );
    const body = within(canvasElement.ownerDocument.body);
    const toast = await body.findByRole('status');
    await waitFor(() => {
      expect(
        within(toast).getByRole('link', { name: '元に戻す' }),
      ).toBeVisible();
    });
  },
});

export const MaxCount = meta.story({
  render: () => (
    <ToastTrigger
      message="上限テスト"
      options={{ duration: Number.POSITIVE_INFINITY }}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole('button', { name: 'トーストを呼ぶ' });
    await userEvent.click(trigger);
    await userEvent.click(trigger);
    await userEvent.click(trigger);
    await userEvent.click(trigger);
    await userEvent.click(trigger);
    await userEvent.click(trigger);
    await userEvent.click(trigger);
    const body = within(canvasElement.ownerDocument.body);
    // 6 個目以降を開くと最古が閉じ演出に入り、表示は常に最大 5 個
    await waitFor(() => {
      expect(body.getAllByRole('status')).toHaveLength(5);
    });
  },
});

export const FocusReturnToOpener = meta.story({
  render: () => (
    <ToastTrigger
      message="閉じたら起動元に戻ります"
      options={{ duration: Number.POSITIVE_INFINITY }}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole('button', { name: 'トーストを呼ぶ' });
    await userEvent.click(trigger);
    const body = within(canvasElement.ownerDocument.body);
    const toast = await body.findByRole('status');
    await userEvent.tab();
    await expect(
      within(toast).getByRole('button', { name: '閉じる' }),
    ).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    // 閉じ演出の inert でフォーカスが body に落ちず、起動元に返る (WCAG 2.4.3)
    await waitFor(() => {
      expect(trigger).toHaveFocus();
    });
    await waitFor(() => {
      expect(body.queryByRole('status')).not.toBeInTheDocument();
    });
  },
});

export const FocusMovesToNextToast = meta.story({
  render: () => (
    <div className={styles.triggers}>
      <ToastTrigger
        label="先に開く"
        message="先に開いたトースト"
        options={{ duration: Number.POSITIVE_INFINITY }}
        tone="error"
      />
      <ToastTrigger
        label="後に開く"
        message="後に開いたトースト"
        options={{ duration: Number.POSITIVE_INFINITY }}
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole('button', { name: '先に開く' }));
    await userEvent.click(canvas.getByRole('button', { name: '後に開く' }));
    const firstToast = await body.findByRole('alert');
    const secondToast = await body.findByRole('status');
    await userEvent.tab();
    await expect(
      within(firstToast).getByRole('button', { name: '閉じる' }),
    ).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    // 残っているトーストがあれば起動元より優先してそちらへ返す
    await waitFor(() => {
      expect(
        within(secondToast).getByRole('button', { name: '閉じる' }),
      ).toHaveFocus();
    });
  },
});

const OverflowRender = () => {
  const { open } = useToast();
  const openToast = (message: string) => {
    open('success', message, { duration: Number.POSITIVE_INFINITY });
  };
  return (
    <div className={styles.triggers}>
      <Button
        onClick={() => {
          for (const index of [1, 2, 3, 4, 5]) {
            openToast(`トースト${index}`);
          }
        }}
      >
        5件開く
      </Button>
      <Button
        onClick={() => {
          // フォーカスをトースト内に置いたまま 6 件目を開くため遅延させる
          window.setTimeout(() => {
            openToast('トースト6');
          }, 400);
        }}
      >
        遅れて6件目
      </Button>
    </div>
  );
};

export const OverflowHeldWhileFocused = meta.story({
  render: () => <OverflowRender />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole('button', { name: '5件開く' }));
    await waitFor(() => {
      expect(body.getAllByRole('status')).toHaveLength(5);
    });
    const oldest = closestToastItem(await body.findByText('トースト1'));
    await userEvent.click(canvas.getByRole('button', { name: '遅れて6件目' }));
    await userEvent.tab();
    const oldestClose = within(oldest).getByRole('button', { name: '閉じる' });
    await expect(oldestClose).toHaveFocus();
    // フォーカス中は上限を超えても追い出さない（操作中の要素が黙って消えない）
    await waitFor(
      () => {
        expect(body.getAllByRole('status')).toHaveLength(6);
      },
      { timeout: 3000 },
    );
    await expect(oldestClose).toHaveFocus();
    // フォーカスが外れた時点で保留していた追い出しが走る
    await userEvent.tab({ shift: true });
    await waitFor(() => {
      expect(body.getAllByRole('status')).toHaveLength(5);
    });
    await expect(body.queryByText('トースト1')).not.toBeInTheDocument();
  },
});

export const LiveRegionStructure = meta.story({
  render: () => (
    <div className={styles.triggers}>
      <ToastTrigger label="success" message="成功しました" tone="success" />
      <ToastTrigger label="error" message="失敗しました" tone="error" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole('button', { name: 'success' }));
    const status = await body.findByRole('status');
    // viewport は名前付きのコンテナに徹し、読み上げは各トーストの role が担う。
    // ライブリージョンを入れ子にしない
    const viewport = body.getByRole('region', { name: '通知' });
    await expect(viewport).not.toHaveAttribute('aria-live');
    await expect(viewport.querySelectorAll('[aria-live]')).toHaveLength(0);
    await expect(status.closest('[aria-live]')).toBeNull();
    await userEvent.click(canvas.getByRole('button', { name: 'error' }));
    const alert = await body.findByRole('alert');
    await expect(alert.closest('[aria-live]')).toBeNull();
    await expect(closestToastItem(alert).parentElement).toBe(viewport);
  },
});
