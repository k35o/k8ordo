import type { Browser, Page } from 'playwright';
import { afterAll, beforeAll, describe, expect, it } from 'vite-plus/test';

import {
  browserTypes,
  buildFixture,
  serveBuilt,
  serveFixture,
} from '../../fixtures/build';

type Serving = {
  readonly origin: string;
  readonly stop: () => Promise<void>;
};

const serveBuild = async (): Promise<Serving> => {
  const built = await buildFixture('color-scheme');
  const { origin, close } = await serveBuilt(built);
  return {
    origin,
    stop: async () => {
      close();
      await built.dispose();
    },
  };
};

const serveDev = async (): Promise<Serving> => {
  const { origin, close } = await serveFixture('color-scheme', {
    mode: 'server',
  });
  return { origin, stop: close };
};

const reportedOn = (page: Page): string[] => {
  const reported: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') reported.push(message.text());
  });
  page.on('pageerror', (error) => {
    reported.push(error.message);
  });
  return reported;
};

describe.each([
  { how: 'a server build', serve: serveBuild },
  { how: 'vite dev', serve: serveDev },
])('a dark page from $how', ({ serve }) => {
  let serving: Serving | undefined;

  beforeAll(async () => {
    serving = await serve();
  }, 120_000);

  afterAll(async () => {
    await serving?.stop();
  });

  const origin = (): string => {
    if (serving === undefined) throw new Error('the fixture is not served');
    return serving.origin;
  };

  describe.each(browserTypes)('in $name', ({ type }) => {
    let browser: Browser;

    beforeAll(async () => {
      browser = await type.launch();
    });

    afterAll(async () => {
      await browser.close();
    });

    it('hydrates the <html> of a root layout that imports CSS with the class the script gave it, and says nothing about it', async () => {
      const page = await browser.newPage({ colorScheme: 'dark' });
      const reported = reportedOn(page);
      await page.goto(origin());
      await page.getByText('hydrated').waitFor();

      expect({
        reported,
        className: await page.evaluate(
          () => document.documentElement.className,
        ),
      }).toStrictEqual({ reported: [], className: 'dark' });
      await page.close();
    }, 30_000);
  });
});
