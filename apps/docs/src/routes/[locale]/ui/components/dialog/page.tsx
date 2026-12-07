import { text } from '@k8ordo/i18n';
import { Anchor, Heading, Separator } from '@k8ordo/ui';

import { CodeBlock } from '../../../../../components/code-block';
import {
  basicUsageTitle,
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
import {
  AlertDialogPreview,
  DialogBasicPreview,
  DialogBottomPreview,
  DialogLabelPreview,
} from '../../../../../demos/ui/components/dialog-previews';

import page from '../../../../../styles/page.module.css';

export default function DialogPage() {
  return (
    <div className={page.page}>
      <PageTitle name="Dialog" />
      <div className={page.stack}>
        <Heading level="h1">Dialog</Heading>
        <p className={page.lead}>
          <Rich>{pages.Dialog.description()}</Rich>
        </p>
        <div>
          <Anchor
            href={`${STORYBOOK_URL}/?path=/story/components-overlays-dialog--default`}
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
        <CodeBlock code="import { Dialog } from '@k8ordo/ui';" lang="ts" />
      </section>
      <Separator color="mute" />

      <section className={page.stackLg}>
        <div className={page.stack}>
          <Heading level="h2">
            <Rich>{usageTitle()}</Rich>
          </Heading>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{basicUsageTitle()}</Rich>
          </Heading>
          <p className={page.mute}>
            <Rich>
              {text({
                ja: '`renderTrigger`に渡した関数が、ダイアログを開くボタンを描きます。受け取ったpropsをボタンに展開すると、ブラウザが`command="show-modal"`でダイアログを開くので、JavaScriptが動く前にも開きます。stateから開くときは、代わりに`isOpen`を使います。',
                en: 'The function given to `renderTrigger` draws the button that opens the dialog. Spread the props it receives onto the button, and the browser opens the dialog with `command="show-modal"`, so it opens before JavaScript runs. To open it from state, use `isOpen` instead.',
              })}
            </Rich>
          </p>
          <ComponentPreview
            code={`<Dialog
  renderTrigger={(trigger) => (
    <Button {...trigger}>Open Dialog</Button>
  )}
  title="Confirmation"
>
  <p>Are you sure you want to proceed?</p>
</Dialog>`}
          >
            <DialogBasicPreview />
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>
              {text({ ja: 'アラートダイアログ', en: 'Alert dialog' })}
            </Rich>
          </Heading>
          <p className={page.mute}>
            <Rich>
              {text({
                ja: '`isOpen`で、stateから開け閉めします。`role="alertdialog"`は`<dialog>`自身に付きます。`description`は子の上に描かれ、ダイアログの説明として読み上げられるのはこの文だけです。ボタンやフォームの入った本文は説明になりません。',
                en: '`isOpen` opens and closes it from state. `role="alertdialog"` goes on the `<dialog>` itself. `description` is drawn above the children, and it is the only text read out as the dialog’s description; a body that holds buttons or a form never is.',
              })}
            </Rich>
          </p>
          <ComponentPreview
            code={`const [isOpen, setIsOpen] = useState(false);

<Button onClick={() => setIsOpen(true)}>Delete Item</Button>
<Dialog
  description="This action cannot be undone."
  isOpen={isOpen}
  onChange={setIsOpen}
  role="alertdialog"
  title="Delete this item?"
>
  <div className={styles.actions}>
    <Button
      color="base"
      onClick={() => setIsOpen(false)}
      variant="outline"
    >
      Cancel
    </Button>
    <Button onClick={() => setIsOpen(false)}>Delete</Button>
  </div>
</Dialog>`}
          >
            <AlertDialogPreview />
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>{text({ ja: '下から開く', en: 'From the bottom' })}</Rich>
          </Heading>
          <p className={page.mute}>
            <Rich>
              {text({
                ja: '`side="bottom"`で、画面の下から出るシートになります。左右から出すパネルには`Drawer`を使います。',
                en: '`side="bottom"` makes it a sheet that slides up from the bottom of the screen. For a panel from the left or the right, use `Drawer`.',
              })}
            </Rich>
          </p>
          <ComponentPreview
            code={`<Dialog
  renderTrigger={(trigger) => (
    <Button {...trigger}>Open Sheet</Button>
  )}
  side="bottom"
  title="Share"
>
  <p>Slides up from the bottom of the screen.</p>
</Dialog>`}
          >
            <DialogBottomPreview />
          </ComponentPreview>
        </div>

        <div className={page.stack}>
          <Heading level="h3">
            <Rich>
              {text({ ja: '見出しのないダイアログ', en: 'Without a heading' })}
            </Rich>
          </Heading>
          <p className={page.mute}>
            <Rich>
              {text({
                ja: '見出しを描かないときは、`title`の代わりに`label`で名前を付けます。閉じるボタンも描かないので、閉じる操作を中に置くか、Escapeと枠外のクリックに任せます。`<form method="dialog">`の送信ボタンは、JavaScriptが無くてもダイアログを閉じます。',
                en: 'A dialog that draws no heading is named by `label` instead of `title`. It draws no close button either, so put a way to close it inside, or leave it to Escape and a click outside. A submit button in a `<form method="dialog">` closes the dialog without JavaScript.',
              })}
            </Rich>
          </p>
          <ComponentPreview
            code={`<Dialog
  label="Notice"
  renderTrigger={(trigger) => (
    <Button {...trigger}>Open Notice</Button>
  )}
>
  <form className={styles.body} method="dialog">
    <p>The maintenance starts at 22:00.</p>
    <div className={styles.actions}>
      <Button type="submit">OK</Button>
    </div>
  </form>
</Dialog>`}
          >
            <DialogLabelPreview />
          </ComponentPreview>
        </div>
      </section>
      <Separator color="mute" />

      <section className={page.stack}>
        <Heading level="h2">
          <Rich>{text({ ja: '閉じたときの動き', en: 'Closing' })}</Rich>
        </Heading>
        <p className={page.mute}>
          <Rich>
            {text({
              ja: '`onChange`は、開いているはずのダイアログが閉じたときに`false`で呼ばれます。Escape、枠外のクリック、閉じるボタン、`<form method="dialog">`、`<dialog>`の`close()`です。制御していないダイアログを起動ボタンや`showModal()`で開いたときは、`true`で呼ばれます。`isOpen`を自分で変えたときは呼ばれないので、`onChange`で前のページへ戻るダイアログが2回戻ることはありません。開いたダイアログが`<Activity>`で隠れると、ダイアログはトップレイヤーから外れます。見えないダイアログの後ろで、ページが操作できないまま残ることはありません。`<Activity>`がまた表示すると、ダイアログは開き直します。このとき`onChange`は呼ばれず、`isOpen`もそのままです。閉じている間も子は外れず、制御していない入力欄は次に開くまで値を保ちます。開くたびに初めからにしたいときは、`isOpen`を条件にして子を描きます。',
              en: '`onChange` is called with `false` when the dialog closes while it is meant to be open: Escape, a click outside, the close button, a `<form method="dialog">`, or `close()` on the `<dialog>`. It is called with `true` when an uncontrolled dialog is opened by its trigger or by `showModal()`. It is not called when you change `isOpen` yourself, so a dialog that goes back a page in `onChange` never goes back twice. When an `<Activity>` hides an open dialog, the dialog leaves the top layer, so the page is not left inert behind a dialog nobody sees. It opens again when the `<Activity>` shows it, without calling `onChange` or changing `isOpen`. The children stay mounted while the dialog is closed, and an uncontrolled field keeps its value until the next opening. To start over on every opening, render the children under `isOpen`.',
            })}
          </Rich>
        </p>
      </section>
      <Separator color="mute" />

      <section className={page.stack}>
        <Heading level="h2">
          <Rich>
            {text({
              ja: 'トップレイヤーとポータル',
              en: 'Top layer and portals',
            })}
          </Rich>
        </Heading>
        <p className={page.mute}>
          <Rich>
            {text({
              ja: '`Dialog`と`Drawer`はブラウザのトップレイヤーの`<dialog>`に表示され、後ろのページは操作できなくなります。そのため、`document.body`にポータルした要素はダイアログの後ろに隠れ、押せません。自分で浮かせるUIは、`popover`属性を付けてその場に描けばトップレイヤーに出ます。ポータルするライブラリには、`ref`で受け取った`<dialog>`をポータル先として渡します。奥の部品で要るときは、子の中に自分のContextを置きます。ダイアログの中の`useToast`は、トーストをその`<dialog>`の中に出し、閉じると一緒に消えます。',
              en: '`Dialog` and `Drawer` render in a `<dialog>` in the browser’s top layer, and the page behind them goes inert, so anything portaled to `document.body` ends up behind them, out of reach. Floating UI of your own opens in place with the `popover` attribute, which reaches the top layer from where it is. Hand a library that portals the `<dialog>` you get from `ref` as its container; if a part deep inside needs it, put your own Context in the children. `useToast` inside a dialog opens the toast in that `<dialog>`, and it goes away when the dialog closes.',
            })}
          </Rich>
        </p>
        <CodeBlock
          code={`const [container, setContainer] = useState<HTMLDialogElement | null>(null);

<Dialog isOpen={isOpen} onChange={setIsOpen} ref={setContainer} title="Pick a date">
  <ThirdPartyDatePicker portalContainer={container} />
</Dialog>`}
          lang="tsx"
        />
      </section>
      <Separator color="mute" />

      <section className={page.stack}>
        <Heading level="h2">
          <Rich>{propsTitle()}</Rich>
        </Heading>
        <PropsTable items={propsOf('Dialog')} />
      </section>
    </div>
  );
}
