import { text } from '@k8ordo/i18n';
import { Anchor, Heading, Separator, Textarea } from '@k8ordo/ui';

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

import page from '../../../../../styles/page.module.css';

export default function TextareaPage() {
  return (
    <div className={page.page}>
      <PageTitle name="Textarea" />
      <div className={page.stack}>
        <Heading level="h1">Textarea</Heading>
        <p className={page.lead}>
          <Rich>{pages.Textarea.description()}</Rich>
        </p>
        <div>
          <Anchor
            href={`${STORYBOOK_URL}/?path=/story/components-form-textarea--default`}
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
        <CodeBlock code="import { Textarea } from '@k8ordo/ui';" lang="ts" />
      </section>
      <Separator color="mute" />

      <section className={page.stackLg}>
        <div className={page.stack}>
          <Heading level="h2">
            <Rich>{usageTitle()}</Rich>
          </Heading>
          <ComponentPreview
            code={`<Textarea
  id="textarea-basic"
  aria-describedby={undefined}
  disabled={false}
  invalid={false}
  required={false}
  placeholder="Enter text"
/>`}
          >
            <Textarea
              aria-describedby={undefined}
              id="textarea-basic"
              disabled={false}
              invalid={false}
              required={false}
              placeholder="Enter text"
            />
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: '行数', en: 'Rows' })}</Rich>
          </Heading>
          <ComponentPreview
            code={`<Textarea
  id="textarea-rows"
  aria-describedby={undefined}
  disabled={false}
  invalid={false}
  required={false}
  placeholder="6 rows"
  rows={6}
/>`}
          >
            <Textarea
              aria-describedby={undefined}
              id="textarea-rows"
              disabled={false}
              invalid={false}
              required={false}
              placeholder="6 rows"
              rows={6}
            />
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: '高さの自動調整', en: 'Auto resize' })}</Rich>
          </Heading>
          <ComponentPreview
            code={`<Textarea
  id="textarea-auto"
  aria-describedby={undefined}
  autoResize
  disabled={false}
  invalid={false}
  required={false}
  placeholder="Type to auto-resize"
/>`}
          >
            <Textarea
              autoResize
              aria-describedby={undefined}
              id="textarea-auto"
              disabled={false}
              invalid={false}
              required={false}
              placeholder="Type to auto-resize"
            />
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: '無効', en: 'Disabled' })}</Rich>
          </Heading>
          <ComponentPreview
            code={`<Textarea
  id="textarea-disabled"
  aria-describedby={undefined}
  disabled
  invalid={false}
  required={false}
  placeholder="Disabled"
/>`}
          >
            <Textarea
              aria-describedby={undefined}
              id="textarea-disabled"
              disabled
              invalid={false}
              required={false}
              placeholder="Disabled"
            />
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: 'エラー', en: 'Invalid' })}</Rich>
          </Heading>
          <ComponentPreview
            code={`<Textarea
  id="textarea-invalid"
  aria-describedby={undefined}
  disabled={false}
  invalid
  required={false}
  defaultValue="invalid value"
/>`}
          >
            <Textarea
              defaultValue="invalid value"
              aria-describedby={undefined}
              id="textarea-invalid"
              disabled={false}
              invalid
              required={false}
            />
          </ComponentPreview>
        </div>
      </section>
      <Separator color="mute" />

      <section className={page.stack}>
        <Heading level="h2">
          <Rich>{propsTitle()}</Rich>
        </Heading>
        <PropsTable
          inherits={inheritsOf('Textarea')}
          items={propsOf('Textarea')}
        />
      </section>
    </div>
  );
}
