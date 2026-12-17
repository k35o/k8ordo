const MIN_DURATION_MS = 5000;
const READING_MS_PER_WORD = 60_000 / 200;

const words = new Intl.Segmenter(undefined, { granularity: 'word' });

const countWords = (text: string): number =>
  [...words.segment(text)].filter((segment) => segment.isWordLike).length;

export const durationFor = (message: string): number =>
  Math.max(MIN_DURATION_MS, countWords(message) * READING_MS_PER_WORD);

if (import.meta.vitest) {
  const { expect, it } = import.meta.vitest;

  it('短い文言は 5000ms 出す', () => {
    expect(durationFor('保存しました')).toBe(5000);
  });

  it('長い英語の文言は、1 分に 200 語読む速さで読み切れるだけ出す', () => {
    expect(
      durationFor(
        'Saved. Your changes take effect the next time you sign in. You can undo them from the settings page at any time.',
      ),
    ).toBe(6600);
  });

  it('日本語の文言も語の数で測る', () => {
    expect(
      durationFor(
        '保存しました。変更は次回のログインから反映されます。設定画面からいつでも元に戻せます。',
      ),
    ).toBe(6900);
  });

  it('記号や空白は語に数えない', () => {
    expect(durationFor('— … ! ? 、。 '.repeat(40))).toBe(5000);
  });
}
