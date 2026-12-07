import { text } from '@k8ordo/i18n';
import { Anchor, Heading, Separator } from '@k8ordo/ui';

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
import {
  FileFieldAcceptTypesPreview,
  FileFieldBasicPreview,
  FileFieldDisabledPreview,
  FileFieldDropzonePreview,
  FileFieldInvalidPreview,
  FileFieldLabelledPreview,
  FileFieldMultiplePreview,
} from '../../../../../demos/ui/components/file-field-previews';

import page from '../../../../../styles/page.module.css';

export default function FileFieldPage() {
  return (
    <div className={page.page}>
      <PageTitle name="FileField" />
      <div className={page.stack}>
        <Heading level="h1">FileField</Heading>
        <p className={page.lead}>
          <Rich>{pages.FileField.description()}</Rich>
        </p>
        <div>
          <Anchor
            href={`${STORYBOOK_URL}/?path=/story/components-form-file-field--default`}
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
        <CodeBlock code="import { FileField } from '@k8ordo/ui';" lang="ts" />
      </section>
      <Separator color="mute" />

      <section className={page.stackLg}>
        <div className={page.stack}>
          <Heading level="h2">
            <Rich>{usageTitle()}</Rich>
          </Heading>
          <ComponentPreview
            code={`<FileField.Root accept="image/*" multiple={false}>
  <FileField.Trigger
    renderItem={(wiring) => (
      <Button {...wiring}>Select File</Button>
    )}
  />
  <FileField.ItemList clearable />
</FileField.Root>`}
          >
            <FileFieldBasicPreview />
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>
              {text({
                ja: '選ぶボタンとラベル',
                en: 'The trigger and the label',
              })}
            </Rich>
          </Heading>
          <p className={page.mute}>
            <Rich>
              {text({
                ja: '送信する`<input type="file">`は見えず、Tabでも止まりません。操作するのは`FileField.Trigger`のボタンです。`renderItem`が受け取る`id`、`aria-labelledby`、`aria-describedby`、`ref`、`onClick`、`disabled`をボタンに展開します。`FormControl`には`labelAs="group"`を付けて包みます。ボタンの名前は欄のラベルとボタンの文字になり、ヘルプやエラーの文がボタンの説明になります。ボタンは`required`を持てないので、`FileField.Root`がボタンの名前に必須の文言を足します。送信に失敗してフォーカスが欄へ移るときも、ボタンにフォーカスが移ります。',
                en: 'The `<input type="file">` that submits is hidden and out of the Tab order; what a person operates is the `FileField.Trigger` button. Spread the `id`, `aria-labelledby`, `aria-describedby`, `ref`, `onClick` and `disabled` that `renderItem` receives onto the button. Wrap it in `FormControl` with `labelAs="group"`: the button is named by the field’s label followed by its own text, and the help or error text describes it. A button cannot take `required`, so `FileField.Root` adds the required wording to its name. When a failed submission moves focus to the field, focus lands on the button.',
              })}
            </Rich>
          </p>
          <ComponentPreview
            code={`<FormControl
  helpText="PDF, up to 5 MB"
  label="Attachment"
  labelAs="group"
  renderInput={(props) => (
    <FileField.Root {...props} accept=".pdf" multiple={false}>
      <FileField.Trigger
        renderItem={(wiring) => (
          <Button {...wiring}>Select File</Button>
        )}
      />
      <FileField.ItemList clearable />
    </FileField.Root>
  )}
  required
/>`}
          >
            <FileFieldLabelledPreview />
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>
              {text({ ja: 'ドロップでの追加', en: 'Adding files by drop' })}
            </Rich>
          </Heading>
          <p className={page.mute}>
            <Rich>
              {text({
                ja: '`FileField.Dropzone`にドロップしたファイルは、選んだときと同じように一覧と送信に加わります。フォームには`input`イベントで伝わります。中身を渡さないと、組み込みの案内と「ファイルを選択」のボタンが入るので、キーボードでも選べます。フォルダーのドロップは受け付けません。ブラウザが`accept`で確かめるのは、選択ダイアログで選んだファイルだけです。ドロップしたファイルは`FileField`が同じ規則で確かめ、合わないものは加えません。',
                en: 'Files dropped on `FileField.Dropzone` join the list and the submission just as picked ones do, and an `input` event tells the form. Left empty, it holds the built-in hint and a choose-files button, so it works by keyboard too. A dropped folder is not accepted. The browser checks `accept` only for files chosen in the picker, so `FileField` checks dropped files by the same rules and leaves out any that do not match.',
              })}
            </Rich>
          </p>
          <ComponentPreview
            code={`<FileField.Root accept="image/*" multiple>
  <FileField.Dropzone />
  <FileField.ItemList clearable />
</FileField.Root>`}
          >
            <FileFieldDropzonePreview />
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: '受け入れる種類', en: 'Accepted types' })}</Rich>
          </Heading>
          <ComponentPreview
            code={`{/* Accept only PDF and Word documents */}
<FileField.Root accept=".pdf,.doc,.docx" multiple={false}>
  <FileField.Trigger
    renderItem={(wiring) => (
      <Button {...wiring}>Select Document</Button>
    )}
  />
  <FileField.ItemList clearable />
</FileField.Root>`}
          >
            <FileFieldAcceptTypesPreview />
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: '複数ファイル', en: 'Multiple files' })}</Rich>
          </Heading>
          <ComponentPreview
            code={`<FileField.Root maxFiles={3} multiple>
  <FileField.Trigger
    renderItem={(wiring) => (
      <Button {...wiring}>Select Files (max 3)</Button>
    )}
  />
  <FileField.ItemList clearable />
</FileField.Root>`}
          >
            <FileFieldMultiplePreview />
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: '無効', en: 'Disabled' })}</Rich>
          </Heading>
          <ComponentPreview
            code={`<FileField.Root disabled multiple={false}>
  <FileField.Trigger
    renderItem={(wiring) => (
      <Button {...wiring}>Select File</Button>
    )}
  />
  <FileField.ItemList clearable />
</FileField.Root>`}
          >
            <FileFieldDisabledPreview />
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: 'エラー', en: 'Invalid' })}</Rich>
          </Heading>
          <ComponentPreview
            code={`<FileField.Root invalid multiple={false}>
  <FileField.Trigger
    renderItem={(wiring) => (
      <Button {...wiring}>Select File</Button>
    )}
  />
  <FileField.ItemList clearable />
</FileField.Root>`}
          >
            <FileFieldInvalidPreview />
          </ComponentPreview>
        </div>
      </section>
      <Separator color="mute" />

      <section className={page.stack}>
        <Heading level="h2">
          <Rich>{propsTitle()}</Rich>
        </Heading>
        <Heading level="h3">FileField.Root</Heading>
        <PropsTable
          inherits={inheritsOf('FileField.Root')}
          items={propsOf('FileField.Root')}
        />
        <Heading level="h3">FileField.Trigger</Heading>
        <PropsTable items={propsOf('FileField.Trigger')} />
        <Heading level="h3">FileField.ItemList</Heading>
        <PropsTable items={propsOf('FileField.ItemList')} />
      </section>
    </div>
  );
}
