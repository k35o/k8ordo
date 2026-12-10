import { text } from '@k8ordo/i18n';

import {
  ComponentExample,
  ComponentPage,
  basicUsageTitle,
} from '../../../../../components/component-page';
import { ComponentPreview } from '../../../../../components/component-preview';
import { Rich } from '../../../../../components/rich';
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
    <ComponentPage
      description={pages.FileField.description()}
      importCode="import { FileField } from '@k8ordo/ui';"
      name="FileField"
      story="components-form-file-field--default"
    >
      <ComponentExample title={basicUsageTitle()}>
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
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '選ぶボタンとラベル',
          en: 'The trigger and the label',
        })}
      >
        <p className={page.mute}>
          <Rich>
            {text({
              ja: '送信する`<input type="file">`は見えず、Tabでも止まりません。操作するのは`FileField.Trigger`のボタンです。`renderItem`が受け取るpropsをボタンに展開します。受け取るのは`id`と`aria-labelledby`と`aria-describedby`、`ref`と`onClick`と`disabled`です。`FormControl`には`labelAs="group"`を付けて包みます。ボタンの名前はフィールドのラベルとボタンの文字になり、ヘルプテキストやエラーテキストがボタンの説明になります。ボタンは`required`を持てないので、`FileField.Root`がボタンの名前に必須の文言を足します。送信に失敗してフォーカスがフィールドへ移るときも、ボタンにフォーカスが移ります。',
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
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: 'ドロップでの追加',
          en: 'Adding files by drop',
        })}
      >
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
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '受け入れる種類',
          en: 'Accepted types',
        })}
      >
        <p className={page.mute}>
          <Rich>
            {text({
              ja: '`accept`には、`<input type="file">`と同じ形で拡張子やMIMEタイプを並べます。この例はPDFとWordの文書だけを受け付けます。',
              en: '`accept` lists extensions or MIME types, as `<input type="file">` does. This one takes only PDF and Word documents.',
            })}
          </Rich>
        </p>
        <ComponentPreview
          code={`<FileField.Root accept=".pdf,.doc,.docx" multiple={false}>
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
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '複数ファイル',
          en: 'Multiple files',
        })}
      >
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
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '無効',
          en: 'Disabled',
        })}
      >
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
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: 'エラー',
          en: 'Invalid',
        })}
      >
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
      </ComponentExample>
    </ComponentPage>
  );
}
