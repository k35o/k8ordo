import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import { defineLocales } from '../locales';
import { text } from '../text';
import { LocaleScope } from './client';

defineLocales({
  locales: {
    ja: { timeZone: 'Asia/Tokyo', dir: 'ltr' },
    en: { timeZone: 'UTC', dir: 'ltr' },
  },
});
const home = () => text({ ja: 'ホーム', en: 'Home' });

const original = location.pathname;

afterEach(() => {
  history.replaceState(null, '', original);
});

describe('LocaleScope in the browser', () => {
  it('names the locale it rendered, in a render and outside one, over the URL Next.js has not updated yet', () => {
    // ソフトナビゲーションの描画中、Next.js はまだ前の URL を指している
    history.replaceState(null, '', '/ja/contact');
    const read: string[] = [];
    function Text() {
      read.push(home());
      return null;
    }
    const root = createRoot(document.createElement('div'));

    flushSync(() => {
      root.render(
        <LocaleScope locale="en">
          <Text />
        </LocaleScope>,
      );
    });
    expect(read).toStrictEqual(['Home']);
    expect(home()).toBe('Home');

    flushSync(() => {
      root.render(
        <LocaleScope locale="ja">
          <Text />
        </LocaleScope>,
      );
    });
    expect(read).toStrictEqual(['Home', 'ホーム']);
    expect(home()).toBe('ホーム');
    root.unmount();
  });
});
