import { clsx } from 'clsx';
import {
  addTransitionType,
  startTransition,
  Suspense,
  use,
  useState,
} from 'react';
import type { FC } from 'react';
import { expect, fn, waitFor } from 'storybook/test';

import { Tabs } from '.';
import {
  changeUntilFinished,
  finishChange,
} from '../../../../.storybook/pending-change';
import preview from '../../../../.storybook/preview';
import { afterRenderingUpdate } from '../../../../.storybook/rendering';

import motion from './tabs-motion.module.css';
import styles from './tabs.stories.module.css';

const meta = preview.meta({
  title: 'components/navigation/tabs',
  component: Tabs.Root,
});

export const Primary = meta.story({
  render: () => (
    <Tabs.Root defaultSelectedId="overview">
      <Tabs.List label="設定メニュー">
        <Tabs.Tab id="overview">概要</Tabs.Tab>
        <Tabs.Tab id="settings">設定</Tabs.Tab>
        <Tabs.Tab id="history">履歴</Tabs.Tab>
      </Tabs.List>
      <Tabs.Panel id="overview">
        <p>ここに概要が表示されます。</p>
      </Tabs.Panel>
      <Tabs.Panel id="settings">
        <p>ここに設定項目が表示されます。</p>
      </Tabs.Panel>
      <Tabs.Panel id="history">
        <p>ここに履歴が表示されます。</p>
      </Tabs.Panel>
    </Tabs.Root>
  ),
  play: async ({ canvas, userEvent }) => {
    const settingsTab = canvas.getByRole('tab', { name: '設定' });
    const historyTab = canvas.getByRole('tab', { name: '履歴' });

    await expect(canvas.getByRole('tabpanel')).toHaveTextContent('概要');

    // パネルは選択の遅延値で描くので、入れ替わりは click の後の描画になる
    await userEvent.click(settingsTab);
    await waitFor(() => {
      expect(canvas.getByRole('tabpanel')).toHaveTextContent('設定項目');
    });

    await userEvent.click(historyTab);
    await waitFor(() => {
      expect(canvas.getByRole('tabpanel')).toHaveTextContent('履歴');
    });
  },
});

export const DefaultSelected = meta.story({
  render: () => (
    <Tabs.Root defaultSelectedId="settings">
      <Tabs.List label="設定メニュー">
        <Tabs.Tab id="overview">概要</Tabs.Tab>
        <Tabs.Tab id="settings">設定</Tabs.Tab>
        <Tabs.Tab id="history">履歴</Tabs.Tab>
      </Tabs.List>
      <Tabs.Panel id="overview">
        <p>ここに概要が表示されます。</p>
      </Tabs.Panel>
      <Tabs.Panel id="settings">
        <p>ここに設定項目が表示されます。</p>
      </Tabs.Panel>
      <Tabs.Panel id="history">
        <p>ここに履歴が表示されます。</p>
      </Tabs.Panel>
    </Tabs.Root>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('tabpanel')).toHaveTextContent('設定項目');
  },
});

const SwitchableWritingModeTabs: FC = () => {
  const [isVertical, setIsVertical] = useState(false);
  return (
    <div className={styles.switchable}>
      <button
        onClick={() => {
          setIsVertical(true);
        }}
        type="button"
      >
        縦書きにする
      </button>
      <div className={clsx(isVertical && 'writing-v', styles.area)}>
        <Tabs.Root defaultSelectedId="first">
          <Tabs.List label="縦書きのタブ">
            <Tabs.Tab id="first">一</Tabs.Tab>
            <Tabs.Tab id="second">二</Tabs.Tab>
          </Tabs.List>
          <Tabs.Panel id="first">
            <p>一の内容</p>
          </Tabs.Panel>
          <Tabs.Panel id="second">
            <p>二の内容</p>
          </Tabs.Panel>
        </Tabs.Root>
      </div>
    </div>
  );
};

// 置かれている場所が縦書きに切り替わると、tablist の向きと矢印キーの割り当てが追従する。
export const FollowsWritingMode = meta.story({
  parameters: { vrt: { skip: true } },
  render: () => <SwitchableWritingModeTabs />,
  play: async ({ canvas, userEvent }) => {
    const tablist = canvas.getByRole('tablist');
    await waitFor(() => {
      expect(tablist).toHaveAttribute('aria-orientation', 'horizontal');
    });
    await afterRenderingUpdate();

    await userEvent.click(canvas.getByRole('button', { name: '縦書きにする' }));
    await waitFor(() => {
      expect(tablist).toHaveAttribute('aria-orientation', 'vertical');
    });

    const first = canvas.getByRole('tab', { name: '一' });
    first.focus();
    await userEvent.keyboard('{ArrowDown}');
    await expect(canvas.getByRole('tab', { name: '二' })).toHaveFocus();
  },
});

const ThreeTabs: FC<{ label: string }> = ({ label }) => (
  <Tabs.Root defaultSelectedId="first">
    <Tabs.List label={label}>
      <Tabs.Tab id="first">一</Tabs.Tab>
      <Tabs.Tab id="second">二</Tabs.Tab>
      <Tabs.Tab id="third">三</Tabs.Tab>
    </Tabs.List>
    <Tabs.Panel id="first">
      <p>一の内容</p>
    </Tabs.Panel>
    <Tabs.Panel id="second">
      <p>二の内容</p>
    </Tabs.Panel>
    <Tabs.Panel id="third">
      <p>三の内容</p>
    </Tabs.Panel>
  </Tabs.Root>
);

// Home と End は最初と最後のタブへ移り、そのタブを選ぶ。ページはスクロールさせない。
// フォーカスはキーを押したその場で移り、パネルは選択の遅延値で後から入れ替わる
export const HomeAndEnd = meta.story({
  render: () => <ThreeTabs label="数字のタブ" />,
  play: async ({ canvas, userEvent }) => {
    canvas.getByRole('tab', { name: '一' }).focus();
    const prevented: boolean[] = [];
    const record = (event: KeyboardEvent) => {
      prevented.push(event.defaultPrevented);
    };
    window.addEventListener('keydown', record);

    await userEvent.keyboard('{End}');
    await expect(canvas.getByRole('tab', { name: '三' })).toHaveFocus();
    await waitFor(() => {
      expect(canvas.getByRole('tabpanel')).toHaveTextContent('三の内容');
    });

    await userEvent.keyboard('{Home}');
    await expect(canvas.getByRole('tab', { name: '一' })).toHaveFocus();
    await waitFor(() => {
      expect(canvas.getByRole('tabpanel')).toHaveTextContent('一の内容');
    });

    window.removeEventListener('keydown', record);
    await expect(prevented).toStrictEqual([true, true]);
  },
});

const InsertedTabRender: FC = () => {
  const [inserted, setInserted] = useState(false);
  return (
    <>
      <button
        onClick={() => {
          setInserted(true);
        }}
        type="button"
      >
        二を足す
      </button>
      <Tabs.Root defaultSelectedId="first">
        <Tabs.List label="あとから足すタブ">
          <Tabs.Tab id="first">一</Tabs.Tab>
          {inserted ? <Tabs.Tab id="second">二</Tabs.Tab> : null}
          <Tabs.Tab id="third">三</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel id="first">
          <p>一の内容</p>
        </Tabs.Panel>
        <Tabs.Panel id="second">
          <p>二の内容</p>
        </Tabs.Panel>
        <Tabs.Panel id="third">
          <p>三の内容</p>
        </Tabs.Panel>
      </Tabs.Root>
    </>
  );
};

// 矢印キーの行き先は、タブが足された順でなく画面に並んだ順で決まる
export const KeyboardFollowsDocumentOrder = meta.story({
  render: () => <InsertedTabRender />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: '二を足す' }));
    canvas.getByRole('tab', { name: '一' }).focus();

    await userEvent.keyboard('{ArrowRight}');

    await expect(canvas.getByRole('tab', { name: '二' })).toHaveFocus();
  },
});

const neverLoaded = Promise.withResolvers<string>().promise;

const NeverLoaded: FC = () => <p>{use(neverLoaded)}</p>;

const DeferredPanelsRender: FC = () => {
  const [selectedId, setSelectedId] = useState('first');
  return (
    <Tabs.Root changeAction={setSelectedId} selectedId={selectedId}>
      <Tabs.List label="遅れて描くタブ">
        <Tabs.Tab id="first">一</Tabs.Tab>
        <Tabs.Tab id="second">二</Tabs.Tab>
      </Tabs.List>
      <Suspense fallback={<p>読み込み中</p>}>
        <Tabs.Panel id="first">
          <p>一の内容</p>
        </Tabs.Panel>
        <Tabs.Panel id="second">
          <NeverLoaded />
        </Tabs.Panel>
      </Suspense>
    </Tabs.Root>
  );
};

// 選択を changeAction の setState で制御しても、パネルは遅延値で入れ替わる。suspend する
// パネルは前のパネルを残し、フォールバックを出さない。Storybook のテストの中では
// suspend した描画がやり直されないので、読み込みが終わった後は確かめない
export const DeferredPanels = meta.story({
  render: () => <DeferredPanelsRender />,
  play: async ({ canvas, userEvent }) => {
    const second = canvas.getByRole('tab', { name: '二' });

    await userEvent.click(second);

    await expect(second).toHaveAttribute('aria-selected', 'true');
    await expect(canvas.getByRole('tabpanel')).toHaveTextContent('一の内容');
    await expect(canvas.queryByText('読み込み中')).not.toBeInTheDocument();
  },
});

type RecordedTransition = {
  types: readonly string[];
  leaving: string[];
  entering: string[];
};

const panelClasses = (): string[] =>
  [...document.querySelectorAll<HTMLElement>('[role="tabpanel"]')]
    .map((panel) => panel.style.viewTransitionClass)
    .filter((name) => name !== '');

// テストは reducedMotion: 'reduce' で走り、動き自体は base.css が止める。React が
// startViewTransition に渡す種類と、去るパネルと来るパネルに付けた class を記録する
const recordTransitions = (): {
  transitions: RecordedTransition[];
  stop: () => void;
} => {
  const transitions: RecordedTransition[] = [];
  const start = document.startViewTransition.bind(document);
  document.startViewTransition = (options) => {
    if (typeof options !== 'object') {
      return start(options);
    }
    const recorded: RecordedTransition = {
      types: [...(options.types ?? [])],
      leaving: panelClasses(),
      entering: [],
    };
    transitions.push(recorded);
    const { update } = options;
    return start({
      ...options,
      update: async () => {
        await update?.();
        recorded.entering = panelClasses();
      },
    });
  };
  return {
    transitions,
    stop: () => {
      Reflect.deleteProperty(document, 'startViewTransition');
    },
  };
};

const NavigatedTabs: FC = () => {
  const [selectedId, setSelectedId] = useState('first');
  return (
    <>
      <button
        onClick={() => {
          startTransition(() => {
            addTransitionType('navigation');
            addTransitionType('navigation-push');
            setSelectedId('third');
          });
        }}
        type="button"
      >
        ページの移動で三へ
      </button>
      <Tabs.Root changeAction={setSelectedId} selectedId={selectedId}>
        <Tabs.List label="動くタブ">
          <Tabs.Tab id="first">一</Tabs.Tab>
          <Tabs.Tab id="second">二</Tabs.Tab>
          <Tabs.Tab id="third">三</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel id="first">
          <p>一の内容</p>
        </Tabs.Panel>
        <Tabs.Panel id="second">
          <p>二の内容</p>
        </Tabs.Panel>
        <Tabs.Panel id="third">
          <p>三の内容</p>
        </Tabs.Panel>
      </Tabs.Root>
    </>
  );
};

/**
 * タブを選ぶと transition に `tabs` と、並びで後ろなら `tabs-forward`、前なら
 * `tabs-backward` を付ける。パネルはその種類でだけ動き、後ろへは進む向きから、
 * 前へは戻る向きから入る。別の種類（router の `navigation-*`）の transition で
 * 選択が変わっても、パネルは動かない。
 */
export const AnimatesItsOwnSwitches = meta.story({
  parameters: { vrt: { skip: true } },
  render: () => <NavigatedTabs />,
  play: async ({ canvas, userEvent }) => {
    const { transitions, stop } = recordTransitions();

    try {
      await userEvent.click(canvas.getByRole('tab', { name: '二' }));
      await waitFor(() => {
        expect(canvas.getByRole('tabpanel')).toHaveTextContent('二の内容');
      });
      await expect(transitions).toStrictEqual([
        {
          types: ['tabs', 'tabs-forward'],
          leaving: [motion.exitToLeft],
          entering: [motion.enterFromRight],
        },
      ]);
      await afterRenderingUpdate();

      transitions.length = 0;
      await userEvent.click(canvas.getByRole('tab', { name: '一' }));
      await waitFor(() => {
        expect(canvas.getByRole('tabpanel')).toHaveTextContent('一の内容');
      });
      await expect(transitions).toStrictEqual([
        {
          types: ['tabs', 'tabs-backward'],
          leaving: [motion.exitToRight],
          entering: [motion.enterFromLeft],
        },
      ]);
      await afterRenderingUpdate();

      transitions.length = 0;
      await userEvent.click(
        canvas.getByRole('button', { name: 'ページの移動で三へ' }),
      );
      await waitFor(() => {
        expect(canvas.getByRole('tabpanel')).toHaveTextContent('三の内容');
      });
      await expect(
        transitions.flatMap(({ leaving, entering }) =>
          leaving.concat(entering),
        ),
      ).toStrictEqual([]);
    } finally {
      stop();
    }
  },
});

/**
 * 右から左へ書く中では後ろのタブが左にあるので、後ろへ進むパネルは左から入る。
 */
export const AnimatesRightToLeft = meta.story({
  parameters: { vrt: { skip: true } },
  render: () => (
    <div dir="rtl">
      <ThreeTabs label="右から左に動くタブ" />
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    const { transitions, stop } = recordTransitions();

    try {
      await userEvent.click(canvas.getByRole('tab', { name: '二' }));
      await waitFor(() => {
        expect(canvas.getByRole('tabpanel')).toHaveTextContent('二の内容');
      });
      await expect(transitions).toStrictEqual([
        {
          types: ['tabs', 'tabs-forward'],
          leaving: [motion.exitToRight],
          entering: [motion.enterFromLeft],
        },
      ]);
    } finally {
      stop();
    }
  },
});

const pendingTab = fn(changeUntilFinished);

/**
 * `changeAction` が返した Promise を待つ間、選んだタブとそのパネルを見せ、
 * `aria-busy` を立てて、ほかのタブを押されても選び直さない。
 */
export const ChangeActionPending = meta.story({
  render: () => (
    <Tabs.Root changeAction={pendingTab} defaultSelectedId="first">
      <Tabs.List label="保存するタブ">
        <Tabs.Tab id="first">一</Tabs.Tab>
        <Tabs.Tab id="second">二</Tabs.Tab>
        <Tabs.Tab id="third">三</Tabs.Tab>
      </Tabs.List>
      <Tabs.Panel id="first">
        <p>一の内容</p>
      </Tabs.Panel>
      <Tabs.Panel id="second">
        <p>二の内容</p>
      </Tabs.Panel>
      <Tabs.Panel id="third">
        <p>三の内容</p>
      </Tabs.Panel>
    </Tabs.Root>
  ),
  play: async ({ canvas, canvasElement, userEvent }) => {
    pendingTab.mockClear();
    const second = canvas.getByRole('tab', { name: '二' });

    try {
      await userEvent.click(second);
      await waitFor(() => {
        expect(
          canvasElement.querySelector('[aria-busy="true"]'),
        ).not.toBeNull();
      });
      await expect(second).toHaveAttribute('aria-selected', 'true');
      await waitFor(() => {
        expect(canvas.getByRole('tabpanel')).toHaveTextContent('二の内容');
      });

      await userEvent.click(canvas.getByRole('tab', { name: '三' }));
      await expect(second).toHaveAttribute('aria-selected', 'true');
      await expect(pendingTab).toHaveBeenCalledOnce();
      await expect(pendingTab).toHaveBeenCalledWith('second');
    } finally {
      finishChange();
    }
    await waitFor(() => {
      expect(canvasElement.querySelector('[aria-busy]')).toBeNull();
    });
    await expect(second).toHaveAttribute('aria-selected', 'true');
  },
});

// 右から左へ書く中では次のタブが左にあるので、左右の矢印キーを入れ替える
export const RightToLeft = meta.story({
  render: () => (
    <div dir="rtl">
      <ThreeTabs label="右から左のタブ" />
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    canvas.getByRole('tab', { name: '一' }).focus();

    await userEvent.keyboard('{ArrowLeft}');
    await expect(canvas.getByRole('tab', { name: '二' })).toHaveFocus();
    await expect(canvas.getByRole('tab', { name: '二' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    // パネルの入れ替わりを commit している間に押したキーは React が捨てる
    await waitFor(() => {
      expect(canvas.getByRole('tabpanel')).toHaveTextContent('二の内容');
    });

    await userEvent.keyboard('{ArrowRight}');
    await expect(canvas.getByRole('tab', { name: '一' })).toHaveFocus();
  },
});

// 縦書きでも右から左へ書く中では、行が下から上へ進み、次のタブは上にある
export const VerticalRightToLeft = meta.story({
  parameters: { vrt: { skip: true } },
  render: () => (
    <div dir="rtl" style={{ writingMode: 'vertical-rl' }}>
      <ThreeTabs label="下から上のタブ" />
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    const first = canvas.getByRole('tab', { name: '一' });
    const second = canvas.getByRole('tab', { name: '二' });
    await expect(second.getBoundingClientRect().top).toBeLessThan(
      first.getBoundingClientRect().top,
    );

    first.focus();
    await userEvent.keyboard('{ArrowUp}');
    await expect(second).toHaveFocus();
    await waitFor(() => {
      expect(canvas.getByRole('tabpanel')).toHaveTextContent('二の内容');
    });

    await userEvent.keyboard('{ArrowDown}');
    await expect(first).toHaveFocus();
  },
});
