import { text } from '@k8ordo/i18n';

import { CodeCard } from '../../../../components/code-card';
import { LearnPage, LearnSection } from '../../../../components/learn-page';
import { Rich } from '../../../../components/rich';

const EDIT = `import { useForm } from '@k8ordo/form';
import { useConfirmLeave } from '@k8ordo/router';

export function EditProfile({ prepared, state }: EditProfileProps) {
  const form = useForm(prepared, { state });
  useConfirmLeave(
    form.isDirty ? 'Leave without saving your changes?' : null,
  );
  // …
}`;

export default function RouterLeavingPage() {
  const useConfirmLeaveText = text({
    ja: '`useConfirmLeave`',
    en: '`useConfirmLeave`',
  });
  const whenAsked = text({ ja: '確認を出すとき', en: 'When it asks' });
  const whenNotAsked = text({
    ja: '確認を出さないとき',
    en: 'When it does not ask',
  });
  return (
    <LearnPage
      introduction={text({
        ja: '保存していない入力が残っているページを離れようとしたユーザーに、離れてよいかを確認します。',
        en: 'Ask the visitor before they leave a page with changes they have not saved.',
      })}
      path="/:locale/router/leaving"
    >
      <LearnSection id="ask" title={useConfirmLeaveText}>
        <CodeCard
          code={EDIT}
          lang="tsx"
          marks={[6, 7, 8]}
          title="src/components/edit-profile.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '`useConfirmLeave`には、確認に使う文を渡します。失うものが無いあいだは`null`を渡します。',
              en: 'Pass `useConfirmLeave` the question to ask, or `null` while there is nothing to lose.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'ユーザーが離れないと答えると、ナビゲーションを取り消します。URLも入力した内容もそのまま残ります。',
              en: 'When the visitor stays, the navigation is cancelled, and the URL and what they typed stay as they were.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '入力が失われるページの中で呼んでください。レイアウトで呼ぶと、レイアウト自体は残るのに、その下でページを切り替えるたびに確認します。',
              en: 'Call it in the page whose content would be lost. In a layout it asks at every page change below, though the layout itself stays.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="when" title={whenAsked}>
        <p>
          <Rich>
            {text({
              ja: 'リンクと、戻るボタンや進むボタンでページを切り替えるときは、渡した文で確認します。',
              en: 'A page change by a link, or by back and forward, asks with your message.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'タブを閉じるとき、再読み込みするとき、ほかのサイトへ移るときは、ブラウザが確認します。このときの文はブラウザが決めていて、変えられません。iOSのSafariにはこの仕組みが無く、確認せずに離れます。',
              en: 'Closing the tab, reloading and moving to another site ask in the browser’s own words, which no page can change. Safari on iOS has no such question, and leaves without asking.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '戻るボタンは、いつも止められるわけではありません。確認の後、ページに触れずにもう一度押すと、ブラウザはそのまま前のページへ戻ります。',
              en: 'Going back cannot always be stopped: press back again without touching the page, and the browser lets the visitor go.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="skip" title={whenNotAsked}>
        <ul>
          {[
            () =>
              text({
                ja: '`navigation.navigate()`や、Server Actionの後の`redirect()`のように、コードからページを切り替えるとき',
                en: 'The code changes the page, with `navigation.navigate()` or a `redirect()` after a Server Action',
              }),
            () =>
              text({
                ja: 'フォームを送信するとき',
                en: 'A form is submitted',
              }),
            () =>
              text({
                ja: '`/products?q=pen`から`/products?q=cup`のように、パスが変わらないとき',
                en: 'The path stays, as from `/products?q=pen` to `/products?q=cup`',
              }),
          ].map((item) => (
            <li key={item()}>
              <Rich>{item()}</Rich>
            </li>
          ))}
        </ul>
        <p>
          <Rich>
            {text({
              ja: '保存してから次のページへ移る処理では、フォームがまだ変更ありのままでも確認は出ません。',
              en: 'So saving and then moving on asks nothing, even while the form still counts as edited.',
            })}
          </Rich>
        </p>
      </LearnSection>
    </LearnPage>
  );
}
