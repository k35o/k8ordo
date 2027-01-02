import { COLOR_SCHEME_ATTRIBUTE } from '@k8ordo/contracts';
import { defineLocales } from '@k8ordo/i18n';
import addonA11y from '@storybook/addon-a11y';
import addonDocs from '@storybook/addon-docs';
import { definePreview } from '@storybook/react-vite';
import determinism from 'storybook-addon-determinism';
import mockDate from 'storybook-addon-mock-date';

import { ToastProvider } from '../src/components/feedback/toast';
import { definitions } from './locales';

import '../src/styles/index.css';
import './preview.css';

// Storybook は日本語のアプリとして描く（デザインは日本語の組版に合わせてある）。
// ロケール集合を定義しないと、組み込みの文言は英語になる。
defineLocales({ locales: definitions });

export default definePreview({
  initialGlobals: {
    theme: 'light',
    writingMode: 'horizontal',
  },
  globalTypes: {
    theme: {
      description: 'Toggle Color Theme.',
      toolbar: {
        title: 'Color Scheme',
        items: [
          { value: 'light', title: 'Light Mode', icon: 'sun' },
          { value: 'dark', title: 'Dark Mode', icon: 'moon' },
        ],
        dynamicTitle: true,
      },
    },
    writingMode: {
      description: 'Toggle Writing Mode.',
      toolbar: {
        title: 'Writing Mode',
        items: [
          {
            value: 'horizontal',
            title: '横書き',
            icon: 'menu',
          },
          {
            value: 'vertical',
            title: '縦書き',
            icon: 'sidebar',
          },
        ],
        dynamicTitle: true,
      },
    },
  },
  parameters: {
    backgrounds: { disable: true },
    layout: 'fullscreen',
    // Date は止めない。vitest は setup ファイルを Date.now() の番号を付けて読み直し、
    // 止まったままだと 2 つ目のファイルから VRT の撮影などの hook が登録されない。
    // 今の日時は、部品も Temporal.Now でしか読まない
    mockingDate: {
      now: new Date(2023, 0, 2, 12, 34, 56),
      fake: ['Temporal', 'Intl'],
    },
    determinism: true,
    a11y: {
      test: 'error',
    },
  },
  beforeEach: ({ globals, parameters }) => {
    const theme =
      parameters.theme ?? globals.theme ?? ('light' as 'light' | 'dark');
    document.documentElement.setAttribute(
      COLOR_SCHEME_ATTRIBUTE,
      theme === 'dark' ? 'dark' : 'light',
    );
  },
  decorators: [
    (Story, { globals, parameters }) => {
      const writingMode =
        parameters.writingMode ??
        globals.writingMode ??
        ('horizontal' as 'horizontal' | 'vertical');
      return (
        <ToastProvider>
          <div
            className={writingMode === 'vertical' ? 'writing-v story' : 'story'}
          >
            <Story />
          </div>
        </ToastProvider>
      );
    },
  ],
  addons: [addonA11y(), addonDocs(), mockDate(), determinism()],
});
