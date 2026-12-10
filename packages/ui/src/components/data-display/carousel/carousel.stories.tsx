import { expect, waitFor } from 'storybook/test';

import { Carousel } from '.';
import preview from '../../../../.storybook/preview';
import { afterRenderingUpdate } from '../../../../.storybook/rendering';

import styles from './carousel.stories.module.css';

const meta = preview.meta({
  title: 'components/data-display/carousel',
  component: Carousel.Root,
  parameters: {
    layout: 'padded',
  },
});

const SEASONS = [
  { name: '春', note: '桜が咲き、新しい年度が始まる' },
  { name: '夏', note: '日が長く、夕立がよく降る' },
  { name: '秋', note: '空気が澄み、木々が色づく' },
  { name: '冬', note: '朝晩が冷え、雪が舞う' },
] as const;

// 「2 / 4」の表示。数字だけで探すと総数の側にも当たる
const positionOf = (canvasElement: HTMLElement) =>
  canvasElement.querySelector('[aria-live="polite"]');

const SeasonSlides = () =>
  SEASONS.map((season) => (
    <Carousel.Slide key={season.name} label={season.name}>
      <div className={styles.slide}>
        <p className={styles.season}>{season.name}</p>
        <p className={styles.note}>{season.note}</p>
      </div>
    </Carousel.Slide>
  ));

export const Default = meta.story({
  render: () => (
    <div className={styles.frame}>
      <Carousel.Root label="四季">
        <SeasonSlides />
      </Carousel.Root>
    </div>
  ),
  play: async ({ canvas, canvasElement, userEvent }) => {
    const previous = canvas.getByRole('button', { name: '前のスライド' });
    const next = canvas.getByRole('button', { name: '次のスライド' });

    await waitFor(() => {
      expect(positionOf(canvasElement)).toHaveTextContent('1/4');
    });
    await expect(previous).toHaveAttribute('aria-disabled', 'true');

    await userEvent.click(next);
    await waitFor(() => {
      expect(positionOf(canvasElement)).toHaveTextContent('2/4');
    });
    await expect(previous).not.toHaveAttribute('aria-disabled');

    await userEvent.click(next);
    await userEvent.click(next);
    await waitFor(() => {
      expect(next).toHaveAttribute('aria-disabled', 'true');
    });
    await expect(positionOf(canvasElement)).toHaveTextContent('4/4');

    await userEvent.click(previous);
    await waitFor(() => {
      expect(positionOf(canvasElement)).toHaveTextContent('3/4');
    });
  },
});

export const KeepsFocusAtTheEnd = meta.story({
  render: () => (
    <div className={styles.frame}>
      <Carousel.Root label="四季">
        <SeasonSlides />
      </Carousel.Root>
    </div>
  ),
  play: async ({ canvas, canvasElement, userEvent }) => {
    const next = canvas.getByRole('button', { name: '次のスライド' });
    await waitFor(() => {
      expect(next).not.toHaveAttribute('aria-disabled');
    });
    next.focus();

    for (const position of ['2/4', '3/4', '4/4']) {
      await userEvent.keyboard('{Enter}');
      await waitFor(() => {
        expect(positionOf(canvasElement)).toHaveTextContent(position);
      });
    }
    await waitFor(() => {
      expect(next).toHaveAttribute('aria-disabled', 'true');
    });
    await afterRenderingUpdate();

    await expect(next).toHaveFocus();
  },
});

// region とスライドは、読み上げでカルーセルとスライドだと分かる
export const Semantics = meta.story({
  render: () => (
    <div className={styles.frame}>
      <Carousel.Root label="四季">
        <SeasonSlides />
      </Carousel.Root>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('region', { name: '四季' })).toHaveAttribute(
      'aria-roledescription',
      'カルーセル',
    );
    const slides = canvas.getAllByRole('group');

    await expect(slides).toHaveLength(4);
    await expect(slides[0]).toHaveAccessibleName('春');
    await expect(slides[0]).toHaveAttribute('aria-roledescription', 'スライド');
  },
});

// 複数枚を並べるときは「何枚目か」を出さず、送り終えたら次へを止める
export const SeveralPerView = meta.story({
  render: () => (
    <div className={styles.wideFrame}>
      <Carousel.Root label="四季" slideSize="sm">
        <SeasonSlides />
      </Carousel.Root>
    </div>
  ),
  play: async ({ canvas, canvasElement, userEvent }) => {
    const next = canvas.getByRole('button', { name: '次のスライド' });

    await expect(positionOf(canvasElement)).toBeNull();
    await waitFor(() => {
      expect(next).not.toHaveAttribute('aria-disabled');
    });

    await userEvent.click(next);
    await waitFor(() => {
      expect(next).toHaveAttribute('aria-disabled', 'true');
    });
  },
});

export const NarrowTrack = meta.story({
  render: () => (
    <div className={styles.frame}>
      <Carousel.Root label="四季" slideSize="sm">
        <SeasonSlides />
      </Carousel.Root>
    </div>
  ),
  play: async ({ canvas }) => {
    const rem = Number.parseFloat(
      getComputedStyle(document.documentElement).fontSize,
    );
    const first = canvas.getByRole('group', { name: '春' });

    await expect(first.getBoundingClientRect().width).toBe(16 * rem);
  },
});

// トラックそのものにフォーカスを置けるので、矢印キーでもスクロールできる
// （play の userEvent は合成イベントでスクロールを起こせないので、フォーカスまでを見る）
export const FocusableTrack = meta.story({
  render: () => (
    <div className={styles.frame}>
      <Carousel.Root label="四季" slideSize="lg">
        <SeasonSlides />
      </Carousel.Root>
    </div>
  ),
  play: async ({ canvasElement, userEvent }) => {
    await userEvent.tab();

    await expect(canvasElement.querySelector('[tabindex="0"]')).toHaveFocus();
  },
});

// 続けて押しても、押した回数だけ送れる
export const RapidClicks = meta.story({
  render: () => (
    <div className={styles.frame}>
      <Carousel.Root label="四季">
        <SeasonSlides />
      </Carousel.Root>
    </div>
  ),
  play: async ({ canvas, canvasElement, userEvent }) => {
    const next = canvas.getByRole('button', { name: '次のスライド' });

    await waitFor(() => {
      expect(next).not.toHaveAttribute('aria-disabled');
    });
    await userEvent.dblClick(next);

    await waitFor(() => {
      expect(positionOf(canvasElement)).toHaveTextContent('3/4');
    });
  },
});

export const Vertical = meta.story({
  parameters: {
    writingMode: 'vertical',
  },
  render: () => (
    <div className={styles.verticalFrame}>
      <Carousel.Root label="四季">
        <SeasonSlides />
      </Carousel.Root>
    </div>
  ),
  play: async ({ canvas, canvasElement, userEvent }) => {
    const next = canvas.getByRole('button', { name: '次のスライド' });

    await waitFor(() => {
      expect(next).not.toHaveAttribute('aria-disabled');
    });
    await userEvent.click(next);
    await waitFor(() => {
      expect(positionOf(canvasElement)).toHaveTextContent('2/4');
    });
  },
});
