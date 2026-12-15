import { useState } from 'react';
import { expect } from 'storybook/test';

import { Accordion } from '.';
import { blurActiveElement } from '../../../../.storybook/focus';
import preview from '../../../../.storybook/preview';

import styles from './accordion.stories.module.css';

const ControlledAccordion = () => {
  const [openId, setOpenId] = useState<string | null>('first');
  const items = [
    {
      id: 'first',
      title: '最初の項目',
      body: '外部 state で開閉を制御しています。',
    },
    {
      id: 'second',
      title: '2番目の項目',
      body: 'isOpen と onChange で 1 つだけ開く挙動を実現できます。',
    },
  ];
  return (
    <Accordion.Root>
      {items.map((item) => (
        <Accordion.Item
          isOpen={openId === item.id}
          key={item.id}
          onChange={(open) => {
            setOpenId(open ? item.id : null);
          }}
        >
          <Accordion.Button level="h3">
            <span className={styles.title}>{item.title}</span>
          </Accordion.Button>
          <Accordion.Panel>
            <p>{item.body}</p>
          </Accordion.Panel>
        </Accordion.Item>
      ))}
    </Accordion.Root>
  );
};

const meta = preview.meta({
  title: 'components/data-display/accordion',
  component: Accordion.Root,
});

export const Primary = meta.story({
  args: {},
  afterEach: blurActiveElement,
  play: async ({ canvas, userEvent }) => {
    const heading = canvas.getByRole('heading', {
      level: 3,
      name: '雨ニモマケズ',
    });
    const summary = heading.closest('summary');
    await expect(summary).not.toBeNull();
    await expect(canvas.getByText('風ニモマケズ')).not.toBeVisible();

    await userEvent.click(heading);
    await expect(summary?.parentElement).toHaveAttribute('open');
    await expect(canvas.getByText('風ニモマケズ')).toBeVisible();

    await userEvent.click(heading);
    await expect(summary?.parentElement).not.toHaveAttribute('open');
  },
  render: () => (
    <Accordion.Root>
      <Accordion.Item>
        <Accordion.Button level="h3">
          <span className={styles.title}>雨ニモマケズ</span>
        </Accordion.Button>
        <Accordion.Panel>
          <p>雨ニモマケズ</p>
          <p>風ニモマケズ</p>
          <p>雪ニモ夏ノ暑サニモマケヌ</p>
          <p>丈夫ナカラダヲモチ</p>
          <p>慾ハナク</p>
          <p>決シテ瞋ラズ</p>
          <p>イツモシヅカニワラッテヰル</p>
          <p>一日ニ玄米四合ト</p>
          <p>味噌ト少シノ野菜ヲタベ</p>
          <p>アラユルコトヲ</p>
          <p>ジブンヲカンジョウニ入レズニ</p>
          <p>ヨクミキキシワカリ</p>
          <p>ソシテワスレズ</p>
          <p>野原ノ松ノ林ノ</p>
          <p>小サナ萓ブキノ小屋ニヰテ</p>
          <p>東ニ病気ノコドモアレバ</p>
          <p>行ッテ看病シテヤリ</p>
          <p>西ニツカレタ母アレバ</p>
          <p>行ッテソノ稲ノ朿ヲ［＃「朿ヲ」はママ］負ヒ</p>
          <p>南ニ死ニサウナ人アレバ</p>
          <p>行ッテコハガラナクテモイヽトイヒ</p>
          <p>北ニケンクヮヤソショウガアレバ</p>
          <p>ツマラナイカラヤメロトイヒ</p>
          <p>ヒドリノトキハナミダヲナガシ</p>
          <p>サムサノナツハオロオロアルキ</p>
          <p>ミンナニデクノボートヨバレ</p>
          <p>ホメラレモセズ</p>
          <p>クニモサレズ</p>
          <p>サウイフモノニ</p>
          <p>ワタシハナリタイ</p>
        </Accordion.Panel>
      </Accordion.Item>
      <Accordion.Item>
        <Accordion.Button level="h3">
          <span className={styles.title}>あどけない話</span>
        </Accordion.Button>
        <Accordion.Panel>
          <p>智恵子は東京に空が無いといふ、</p>
          <p>ほんとの空が見たいといふ。</p>
          <p>私は驚いて空を見る。</p>
          <p>桜若葉の間に在るのは、</p>
          <p>切つても切れない</p>
          <p>むかしなじみのきれいな空だ。</p>
          <p>どんよりけむる地平のぼかしは</p>
          <p>うすもも色の朝のしめりだ。</p>
          <p>智恵子は遠くを見ながら言ふ。</p>
          <p>阿多多羅山あたたらやまの山の上に</p>
          <p>毎日出てゐる青い空が</p>
          <p>智恵子のほんとの空だといふ。</p>
          <p>あどけない空の話である。</p>
        </Accordion.Panel>
      </Accordion.Item>
      <Accordion.Item>
        <Accordion.Button level="h3">
          <span className={styles.title}>かなしみ</span>
        </Accordion.Button>
        <Accordion.Panel>
          <div className={styles.stanzas}>
            <div>
              <p>あの青い空の波の音が聞えるあたりに</p>
              <p>何かとんでもないおとし物を</p>
              <p>僕はしてきてしまったらしい</p>
            </div>
            <div>
              <p>透明な過去の駅で</p>
              <p>遺失物係の前に立ったら</p>
              <p>僕は余計に悲しくなってしまった</p>
            </div>
          </div>
        </Accordion.Panel>
      </Accordion.Item>
    </Accordion.Root>
  ),
});

// 回る・動く変化だけを数える。色の移り変わりは動きを減らす設定でも残す
const motionsIn = (element: Element): Animation[] =>
  element
    .getAnimations({ subtree: true })
    .filter(
      (animation) =>
        animation instanceof CSSTransition &&
        ['rotate', 'scale', 'transform', 'translate'].includes(
          animation.transitionProperty,
        ),
    );

/**
 * 動きを減らす設定では、矢印は回らずに向きだけを変える。テストは
 * `prefers-reduced-motion: reduce` で走る。
 */
export const ReducedMotion = meta.story({
  render: () => (
    <Accordion.Root>
      <Accordion.Item>
        <Accordion.Button level="h3">
          <span className={styles.title}>雨ニモマケズ</span>
        </Accordion.Button>
        <Accordion.Panel>
          <p>風ニモマケズ</p>
        </Accordion.Panel>
      </Accordion.Item>
    </Accordion.Root>
  ),
  afterEach: blurActiveElement,
  play: async ({ canvas, userEvent }) => {
    const heading = canvas.getByRole('heading', { name: '雨ニモマケズ' });
    const summary = heading.closest('summary');
    const chevron = summary?.querySelector('svg')?.parentElement;
    if (summary === null || chevron === undefined || chevron === null) {
      throw new Error('矢印が見つからない');
    }

    await userEvent.click(heading);
    await expect(motionsIn(summary)).toHaveLength(0);
    await expect(getComputedStyle(chevron).rotate).toBe('180deg');
  },
});

export const Controlled = meta.story({
  render: () => <ControlledAccordion />,
  afterEach: blurActiveElement,
  play: async ({ canvas, userEvent }) => {
    const first = canvas.getByRole('heading', { name: '最初の項目' });
    const second = canvas.getByRole('heading', { name: '2番目の項目' });

    await userEvent.click(second);
    await expect(second.closest('details')).toHaveAttribute('open');
    await expect(first.closest('details')).not.toHaveAttribute('open');

    await userEvent.click(first);
    await expect(first.closest('details')).toHaveAttribute('open');
    await expect(second.closest('details')).not.toHaveAttribute('open');
  },
});
