import { text } from '@k8ordo/i18n';
import { Accordion } from '@k8ordo/ui';

import {
  ComponentExample,
  ComponentPage,
  basicUsageTitle,
} from '../../../../../components/component-page';
import { ComponentPreview } from '../../../../../components/component-preview';
import { pages } from '../../../../../data/components-nav';

import styles from '../../../../../styles/pages/ui/components/accordion.module.css';

export default function AccordionPage() {
  return (
    <ComponentPage
      description={pages.Accordion.description()}
      importCode="import { Accordion } from '@k8ordo/ui';"
      name="Accordion"
      story="components-data-display-accordion--primary"
    >
      <ComponentExample title={basicUsageTitle()}>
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
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: 'デフォルトで開く',
          en: 'Open by default',
        })}
      >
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
                <Accordion.Button level="h3">Open by default</Accordion.Button>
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
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '複数をデフォルトで開く',
          en: 'Several open by default',
        })}
      >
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
      </ComponentExample>
    </ComponentPage>
  );
}
