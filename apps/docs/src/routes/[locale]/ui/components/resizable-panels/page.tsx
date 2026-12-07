import { text } from '@k8ordo/i18n';
import { Anchor, Heading, ResizablePanels, Separator } from '@k8ordo/ui';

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
import { inheritsOf, propsOf } from '../../../../../data/component-props';
import { pages } from '../../../../../data/components-nav';
import { ResizablePanelsControlledPreview } from '../../../../../demos/ui/components/resizable-panels-previews';

import page from '../../../../../styles/page.module.css';
import styles from '../../../../../styles/pages/ui/components/resizable-panels.module.css';

export default function ResizablePanelsPage() {
  return (
    <div className={page.page}>
      <PageTitle name="ResizablePanels" />
      <div className={page.stack}>
        <Heading level="h1">ResizablePanels</Heading>
        <p className={page.lead}>
          <Rich>{pages.ResizablePanels.description()}</Rich>
        </p>
        <div>
          <Anchor
            href={`${STORYBOOK_URL}/?path=/story/components-layout-resizable-panels--default`}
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
        <CodeBlock
          code="import { ResizablePanels } from '@k8ordo/ui';"
          lang="ts"
        />
      </section>
      <Separator color="mute" />

      <section className={page.stackLg}>
        <div className={page.stack}>
          <Heading level="h2">
            <Rich>{usageTitle()}</Rich>
          </Heading>
          <p className={page.mute}>
            <Rich>
              {text({
                ja: '`value`は1枚目が占める割合（%）で、2枚目は残りを取ります。ルートの要素は親いっぱいに広がるので、親に大きさを与えてください。縦に分けるなら高さが要ります。仕切りはフォーカスでき、矢印キーは画面上の向きのとおりに動かします。`Home`と`End`で`min`と`max`の端へ移ります。右から左の言語では1枚目が右に付くので、`ArrowLeft`で広がります。並びは文字の行に沿うので、縦書きの中では`orientation="horizontal"`が上下に並びます。',
                en: '`value` is the first pane’s share in percent; the second pane takes the rest. The root fills its parent, so give the parent a size: a vertical split needs a height. The divider takes focus, and the arrow keys move it the way they point on screen. `Home` and `End` jump to `min` and `max`. In a right-to-left page the first pane sits on the right, so `ArrowLeft` widens it. The panes follow the line of text, so in vertical writing mode `orientation="horizontal"` stacks them.',
              })}
            </Rich>
          </p>
          <ComponentPreview
            code={`<div className={styles.frame}>
  <ResizablePanels.Root defaultValue={30}>
    <ResizablePanels.Panel>Sidebar</ResizablePanels.Panel>
    <ResizablePanels.Handle />
    <ResizablePanels.Panel>Content</ResizablePanels.Panel>
  </ResizablePanels.Root>
</div>`}
          >
            <div className={styles.frame}>
              <ResizablePanels.Root defaultValue={30}>
                <ResizablePanels.Panel>
                  <p className={styles.panelText}>Sidebar</p>
                </ResizablePanels.Panel>
                <ResizablePanels.Handle />
                <ResizablePanels.Panel>
                  <p className={styles.panelText}>Content</p>
                </ResizablePanels.Panel>
              </ResizablePanels.Root>
            </div>
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: '上下の分割', en: 'Vertical' })}</Rich>
          </Heading>
          <p className={page.mute}>
            <Rich>
              {text({
                ja: '`orientation="vertical"`は2枚を上下に並べます。仕切りは上下の矢印キーで動き、値は上のパネルが高さに占める割合です。',
                en: '`orientation="vertical"` stacks the two panes. The divider moves with the up and down arrow keys, and its value is the top pane’s share of the height.',
              })}
            </Rich>
          </p>
          <ComponentPreview
            code={`<div className={styles.frame}>
  <ResizablePanels.Root orientation="vertical">
    <ResizablePanels.Panel>Editor</ResizablePanels.Panel>
    <ResizablePanels.Handle />
    <ResizablePanels.Panel>Terminal</ResizablePanels.Panel>
  </ResizablePanels.Root>
</div>`}
          >
            <div className={styles.frame}>
              <ResizablePanels.Root orientation="vertical">
                <ResizablePanels.Panel>
                  <p className={styles.panelText}>Editor</p>
                </ResizablePanels.Panel>
                <ResizablePanels.Handle />
                <ResizablePanels.Panel>
                  <p className={styles.panelText}>Terminal</p>
                </ResizablePanels.Panel>
              </ResizablePanels.Root>
            </div>
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>
              {text({ ja: '仕切りの名前', en: 'Naming the divider' })}
            </Rich>
          </Heading>
          <p className={page.mute}>
            <Rich>
              {text({
                ja: '仕切りの値は1枚目の大きさなので、名前も1枚目に合わせます。1枚目に見出しがあれば`aria-labelledby`で指します。指さなければ、辞書の`resizablePanelsHandle`を使います。',
                en: 'The divider’s value is the first pane’s size, so name it after the first pane. Point `aria-labelledby` at its heading when it has one. Without one it falls back to `resizablePanelsHandle` from the dictionary.',
              })}
            </Rich>
          </p>
          <ComponentPreview
            code={`<ResizablePanels.Root defaultValue={30}>
  <ResizablePanels.Panel>
    <h2 id="files-heading">Files</h2>
  </ResizablePanels.Panel>
  <ResizablePanels.Handle aria-labelledby="files-heading" />
  <ResizablePanels.Panel>Preview</ResizablePanels.Panel>
</ResizablePanels.Root>`}
          >
            <div className={styles.frame}>
              <ResizablePanels.Root defaultValue={30}>
                <ResizablePanels.Panel>
                  <p className={styles.panelTitle} id="resizable-panels-files">
                    Files
                  </p>
                </ResizablePanels.Panel>
                <ResizablePanels.Handle aria-labelledby="resizable-panels-files" />
                <ResizablePanels.Panel>
                  <p className={styles.panelText}>Preview</p>
                </ResizablePanels.Panel>
              </ResizablePanels.Root>
            </div>
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: '制御モード', en: 'Controlled' })}</Rich>
          </Heading>
          <p className={page.mute}>
            <Rich>
              {text({
                ja: '`onChange`はドラッグの間も割合を受け取ります。キーボードでは`step`ずつ動きます。',
                en: '`onChange` receives the share while dragging, too. From the keyboard it moves by `step`.',
              })}
            </Rich>
          </p>
          <ComponentPreview
            code={`const [size, setSize] = useState(30);

<ResizablePanels.Root onChange={setSize} value={size}>
  …
</ResizablePanels.Root>`}
          >
            <ResizablePanelsControlledPreview />
          </ComponentPreview>
        </div>
      </section>
      <Separator color="mute" />

      <section className={page.stack}>
        <Heading level="h2">
          <Rich>{propsTitle()}</Rich>
        </Heading>
        <Heading level="h3">ResizablePanels.Root</Heading>
        <PropsTable
          inherits={inheritsOf('ResizablePanels.Root')}
          items={propsOf('ResizablePanels.Root')}
        />
        <Heading level="h3">ResizablePanels.Panel</Heading>
        <PropsTable
          inherits={inheritsOf('ResizablePanels.Panel')}
          items={propsOf('ResizablePanels.Panel')}
        />
        <Heading level="h3">ResizablePanels.Handle</Heading>
        <PropsTable
          inherits={inheritsOf('ResizablePanels.Handle')}
          items={propsOf('ResizablePanels.Handle')}
          messagesNote
        />
      </section>
    </div>
  );
}
