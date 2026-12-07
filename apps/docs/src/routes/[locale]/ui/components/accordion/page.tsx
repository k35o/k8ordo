import { text } from '@k8ordo/i18n';
import { Accordion, Anchor, Heading, Separator } from '@k8ordo/ui';

import { CodeBlock } from '../../../../../components/code-block';
import {
  importTitle,
  propsTitle,
  storybookLink,
  usageTitle,
} from '../../../../../components/component-page';
import { ComponentPreview } from '../../../../../components/component-preview';
import { PageTitle } from '../../../../../components/page-title';
import { PropsTable } from '../../../../../components/props-table';
import { Rich } from '../../../../../components/rich';
import { STORYBOOK_URL } from '../../../../../constants';
import { propsOf } from '../../../../../data/component-props';
import { pages } from '../../../../../data/components-nav';

import page from '../../../../../styles/page.module.css';
import styles from '../../../../../styles/pages/ui/components/accordion.module.css';

export default function AccordionPage() {
  return (
    <div className={page.page}>
      <PageTitle name="Accordion" />
      <div className={page.stack}>
        <Heading level="h1">Accordion</Heading>
        <p className={page.lead}>
          <Rich>{pages.Accordion.description()}</Rich>
        </p>
        <div>
          <Anchor
            href={`${STORYBOOK_URL}/?path=/story/components-data-display-accordion--primary`}
            openInNewTab
          >
            <Rich>{storybookLink()}</Rich>
          </Anchor>
        </div>
      </div>
      <Separator color="mute" />

      <section className={page.stack}>
        <Heading level="h2">
          <Rich>{importTitle()}</Rich>
        </Heading>
        <CodeBlock code="import { Accordion } from '@k8ordo/ui';" lang="ts" />
      </section>
      <Separator color="mute" />

      <section className={page.stackLg}>
        <div className={page.stack}>
          <Heading level="h2">
            <Rich>{usageTitle()}</Rich>
          </Heading>
          <ComponentPreview
            code={`<Accordion.Root>
  <Accordion.Item>
    <Accordion.Button level="h3">What is k8ordo UI?</Accordion.Button>
    <Accordion.Panel>
      <p>k8ordo UI is a React UI component library.</p>
    </Accordion.Panel>
  </Accordion.Item>
  <Accordion.Item>
    <Accordion.Button level="h3">How do I install it?</Accordion.Button>
    <Accordion.Panel>
      <p>Install via npm, yarn, or pnpm.</p>
    </Accordion.Panel>
  </Accordion.Item>
  <Accordion.Item>
    <Accordion.Button level="h3">Is it accessible?</Accordion.Button>
    <Accordion.Panel>
      <p>Yes, each item is a native details element.</p>
    </Accordion.Panel>
  </Accordion.Item>
</Accordion.Root>`}
          >
            <div className={styles.frame}>
              <Accordion.Root>
                <Accordion.Item>
                  <Accordion.Button level="h3">
                    What is k8ordo UI?
                  </Accordion.Button>
                  <Accordion.Panel>
                    <p>k8ordo UI is a React UI component library.</p>
                  </Accordion.Panel>
                </Accordion.Item>
                <Accordion.Item>
                  <Accordion.Button level="h3">
                    How do I install it?
                  </Accordion.Button>
                  <Accordion.Panel>
                    <p>Install via npm, yarn, or pnpm.</p>
                  </Accordion.Panel>
                </Accordion.Item>
                <Accordion.Item>
                  <Accordion.Button level="h3">
                    Is it accessible?
                  </Accordion.Button>
                  <Accordion.Panel>
                    <p>Yes, each item is a native details element.</p>
                  </Accordion.Panel>
                </Accordion.Item>
              </Accordion.Root>
            </div>
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: '既定で開く', en: 'Open by default' })}</Rich>
          </Heading>
          <ComponentPreview
            code={`<Accordion.Root>
  <Accordion.Item defaultOpen>
    <Accordion.Button level="h3">Open by default</Accordion.Button>
    <Accordion.Panel>
      <p>This panel is open on initial render.</p>
    </Accordion.Panel>
  </Accordion.Item>
  <Accordion.Item>
    <Accordion.Button level="h3">Closed by default</Accordion.Button>
    <Accordion.Panel>
      <p>This panel is closed on initial render.</p>
    </Accordion.Panel>
  </Accordion.Item>
</Accordion.Root>`}
          >
            <div className={styles.frame}>
              <Accordion.Root>
                <Accordion.Item defaultOpen>
                  <Accordion.Button level="h3">
                    Open by default
                  </Accordion.Button>
                  <Accordion.Panel>
                    <p>This panel is open on initial render.</p>
                  </Accordion.Panel>
                </Accordion.Item>
                <Accordion.Item>
                  <Accordion.Button level="h3">
                    Closed by default
                  </Accordion.Button>
                  <Accordion.Panel>
                    <p>This panel is closed on initial render.</p>
                  </Accordion.Panel>
                </Accordion.Item>
              </Accordion.Root>
            </div>
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>
              {text({ ja: '複数を既定で開く', en: 'Several open by default' })}
            </Rich>
          </Heading>
          <ComponentPreview
            code={`<Accordion.Root>
  <Accordion.Item defaultOpen>
    <Accordion.Button level="h3">Section A</Accordion.Button>
    <Accordion.Panel>
      <p>This panel is open by default.</p>
    </Accordion.Panel>
  </Accordion.Item>
  <Accordion.Item defaultOpen>
    <Accordion.Button level="h3">Section B</Accordion.Button>
    <Accordion.Panel>
      <p>This panel is also open by default.</p>
    </Accordion.Panel>
  </Accordion.Item>
  <Accordion.Item>
    <Accordion.Button level="h3">Section C</Accordion.Button>
    <Accordion.Panel>
      <p>This panel is closed by default.</p>
    </Accordion.Panel>
  </Accordion.Item>
</Accordion.Root>`}
          >
            <div className={styles.frame}>
              <Accordion.Root>
                <Accordion.Item defaultOpen>
                  <Accordion.Button level="h3">Section A</Accordion.Button>
                  <Accordion.Panel>
                    <p>This panel is open by default.</p>
                  </Accordion.Panel>
                </Accordion.Item>
                <Accordion.Item defaultOpen>
                  <Accordion.Button level="h3">Section B</Accordion.Button>
                  <Accordion.Panel>
                    <p>This panel is also open by default.</p>
                  </Accordion.Panel>
                </Accordion.Item>
                <Accordion.Item>
                  <Accordion.Button level="h3">Section C</Accordion.Button>
                  <Accordion.Panel>
                    <p>This panel is closed by default.</p>
                  </Accordion.Panel>
                </Accordion.Item>
              </Accordion.Root>
            </div>
          </ComponentPreview>
        </div>
      </section>
      <Separator color="mute" />

      <section className={page.stack}>
        <Heading level="h2">
          <Rich>{propsTitle()}</Rich>
        </Heading>
        <Heading level="h3">Accordion.Root</Heading>
        <PropsTable items={propsOf('Accordion.Root')} />
        <Heading level="h3">Accordion.Item</Heading>
        <PropsTable items={propsOf('Accordion.Item')} />
        <Heading level="h3">Accordion.Button</Heading>
        <PropsTable items={propsOf('Accordion.Button')} />
        <Heading level="h3">Accordion.Panel</Heading>
        <PropsTable items={propsOf('Accordion.Panel')} />
      </section>
    </div>
  );
}
