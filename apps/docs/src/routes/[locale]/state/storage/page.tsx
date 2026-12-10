import { text } from '@k8ordo/i18n';

import { Caution, TryIt } from '../../../../components/aside';
import { CodeCard } from '../../../../components/code-card';
import { LearnPage, LearnSection } from '../../../../components/learn-page';
import { PageLink } from '../../../../components/page-link';
import { Rich } from '../../../../components/rich';
import { NoticeDemo } from '../../../../demos/state/notice-demo';

const LOCAL_STATE = `import { field } from '@k8ordo/field';
import { defineLocalState } from '@k8ordo/state';

export const noticeState = defineLocalState('notice', {
  fields: { dismissed: field.boolean() },
});`;

const NOTICE = `'use client';

import { useAppState } from '@k8ordo/state';

import { noticeState } from '../state';

export function Notice() {
  const [{ dismissed }, update] = useAppState(noticeState);
  if (dismissed) return null;
  return (
    <p>
      The new docs are out.
      <button onClick={() => update({ dismissed: true })}>
        Close
      </button>
    </p>
  );
}`;

const SESSION = `export const draftState = defineSessionState('draft', {
  fields: { body: field.string() },
});`;

const COOKIE = `export const sidebarState = defineCookieState('sidebar', {
  fields: { collapsed: field.boolean() },
});`;

const VERSION = `export const noticeState = defineLocalState('notice', {
  fields: { dismissedId: field.string() },
  version: 1,
  migrate: (old) => ({
    dismissedId: old.dismissed === true ? 'welcome' : '',
  }),
});`;

export default function StateStoragePage() {
  const savingInLocalstorage = text({
    ja: 'localStorageに保存する値',
    en: 'Saving in localStorage',
  });
  const savingInACookie = text({
    ja: 'Cookieに保存する値',
    en: 'Saving in a cookie',
  });
  const changingTheSavedShape = text({
    ja: '保存する形の変更',
    en: 'Changing the saved shape',
  });
  return (
    <LearnPage
      introduction={text({
        ja: '閉じたお知らせのように、次に来たときも覚えておきたい値を、ブラウザに保存します。',
        en: 'Save values a visitor expects to find next time, such as a dismissed notice, in the browser.',
      })}
      path="/:locale/state/storage"
    >
      <LearnSection id="local" title={savingInLocalstorage}>
        <CodeCard
          code={LOCAL_STATE}
          lang="ts"
          marks={[4]}
          title="src/state.ts"
        />
        <CodeCard
          code={NOTICE}
          lang="tsx"
          marks={[8, 13]}
          title="src/components/notice.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: '`defineLocalState`で定義したstateも、`useAppState`で読み書きします。`update`で書いた値は、localStorageのキー`k8ordo-state:notice`に保存されます。',
              en: 'A state defined with `defineLocalState` is read and written with `useAppState` too. What `update` writes is saved in localStorage under the key `k8ordo-state:notice`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'ほかのタブで値が変わると、このタブの表示も変わります。保存された値が宣言に合わないときは、合わない項目だけがデフォルト値になります。',
              en: 'When another tab changes the value, this tab shows the change too. A saved field that does not fit its declaration reads as its default, and the other fields keep their values.',
            })}
          </Rich>
        </p>
        <Caution>
          <p>
            <Rich>
              {text({
                ja: 'サーバーはlocalStorageを読めないので、サーバーがレンダーする最初の画面はデフォルト値になります。保存した値が出るのは、ハイドレーションの後です。最初の画面から保存した値で表示したいときは、Cookieに保存します。',
                en: 'A server cannot read localStorage, so the first screen it draws shows the defaults. The saved value appears after hydration. To draw the saved value from the first screen, save it in a cookie.',
              })}
            </Rich>
          </p>
        </Caution>
      </LearnSection>
      <TryIt
        steps={[
          text({
            ja: 'お知らせを閉じます。',
            en: 'Dismiss the notice.',
          }),
          text({
            ja: 'ページを再読み込みしても、お知らせは閉じたままです。',
            en: 'Reload the page. The notice stays dismissed.',
          }),
          text({
            ja: 'このページを別のタブでも開いて、お知らせを戻すと、こちらのタブにも戻ります。',
            en: 'Open this page in another tab and bring the notice back there. It comes back here too.',
          }),
        ]}
        title={text({
          ja: 'localStorageに保存した値',
          en: 'A value saved in localStorage',
        })}
      >
        <NoticeDemo />
      </TryIt>
      <LearnSection
        id="session"
        title={text({
          ja: 'タブを閉じたら消える値',
          en: 'Values that end with the tab',
        })}
      >
        <CodeCard code={SESSION} lang="ts" title="src/state.ts" />
        <p>
          <Rich>
            {text({
              ja: '`defineSessionState`はsessionStorageに保存します。再読み込みしても残り、タブを閉じると消え、ほかのタブとは共有しません。',
              en: '`defineSessionState` saves in sessionStorage. The value survives a reload, ends when the tab closes, and is not shared with other tabs.',
            })}
          </Rich>
        </p>
      </LearnSection>
      <LearnSection id="cookie" title={savingInACookie}>
        <CodeCard code={COOKIE} lang="ts" title="src/state.ts" />
        <p>
          <Rich>
            {text({
              ja: '`defineCookieState`はCookieに保存します。読み書きは`defineLocalState`と同じです。有効期限は400日で、書き込むたびに延びます。',
              en: '`defineCookieState` saves in a cookie. Reading and writing work as with `defineLocalState`. The cookie lasts 400 days, counted again from every write.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'Cookieはリクエストと一緒にサーバーへ届くので、サーバーが最初の画面をユーザーの値でレンダーできます。やり方は、',
              en: 'A cookie travels to the server with each request, so the server can draw the first screen with the visitor’s value, as ',
            })}
          </Rich>
          <PageLink path="/:locale/state/server" />
          <Rich>
            {text({
              ja: 'にあります。',
              en: ' shows.',
            })}
          </Rich>
        </p>
        <Caution>
          <p>
            <Rich>
              {text({
                ja: 'Cookieはブラウザが書くので、`HttpOnly`にはできません。秘密の値は置かないでください。',
                en: 'The browser writes the cookie, so it cannot be `HttpOnly`. Keep secrets out of it.',
              })}
            </Rich>
          </p>
        </Caution>
      </LearnSection>
      <LearnSection id="version" title={changingTheSavedShape}>
        <CodeCard
          code={VERSION}
          lang="ts"
          marks={[3, 4]}
          title="src/state.ts"
        />
        <p>
          <Rich>
            {text({
              ja: '保存した値は、コードを変えた後もブラウザに残ります。項目の名前や値の種類を変えるときは、`version`を上げ、古い値を新しい形に読み替える`migrate`を渡します。例では、閉じたかどうかの真偽値を、閉じたお知らせのIDに読み替えます。',
              en: 'Saved values stay in the browser after the code changes. When a field’s name or values change, raise `version` and pass `migrate`, which turns an old value into the new shape. Here, whether the notice was dismissed becomes the ID of the dismissed notice.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '古い値は`migrate`を通して読まれ、新しい形で書き戻されます。`migrate`の2つ目の引数には、その値を保存したときの`version`が入ります。`version`の無い定義が保存した値では0です。',
              en: 'An old value is read through `migrate` and written back in the new shape. The second argument of `migrate` is the `version` the value was saved with, or 0 for a value saved by a definition with no `version`.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '新しいコードが保存した値を古いコードのタブで読んだときは、書き戻しません。',
              en: 'A tab still running older code reads a value that newer code saved, and never writes it back.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`defineCookieState`も同じように`version`と`migrate`を受け取り、`defineSessionState`は受け取りません。',
              en: '`defineCookieState` takes `version` and `migrate` the same way. `defineSessionState` takes neither.',
            })}
          </Rich>
        </p>
      </LearnSection>
    </LearnPage>
  );
}
