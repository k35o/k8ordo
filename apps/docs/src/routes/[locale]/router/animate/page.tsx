import { text } from '@k8ordo/i18n';

import { CodeBlock } from '../../../../components/code-block';
import { DocPage, DocSection } from '../../../../components/doc-page';
import { PageLink } from '../../../../components/page-link';
import { Rich } from '../../../../components/rich';

const FADE = `import { Outlet } from '@k8ordo/router';
import { ViewTransition } from 'react';

export function Shell() {
  return (
    <>
      <header>…</header>
      <ViewTransition
        default="none"
        update={{ navigation: 'auto', default: 'none' }}
      >
        <Outlet />
      </ViewTransition>
    </>
  );
}`;

const DIRECTION = `<ViewTransition
  default="none"
  update={{
    'navigation-push': 'slide-forward',
    'navigation-replace': 'slide-forward',
    'navigation-traverse': 'slide-back',
    default: 'none',
  }}
>
  <Outlet />
</ViewTransition>`;

const DIRECTION_CSS = `@keyframes slide-from-right {
  from {
    opacity: 0;
    translate: 32px 0;
  }
}

@keyframes slide-from-left {
  from {
    opacity: 0;
    translate: -32px 0;
  }
}

::view-transition-new(.slide-forward) {
  animation: 200ms ease-out both slide-from-right;
}

::view-transition-new(.slide-back) {
  animation: 200ms ease-out both slide-from-left;
}`;

const REDUCED_MOTION = `@media (prefers-reduced-motion: reduce) {
  ::view-transition-group(*),
  ::view-transition-old(*),
  ::view-transition-new(*) {
    animation: none;
  }
}`;

export default function RouterAnimatePage() {
  return (
    <DocPage
      introduction={text({
        ja: 'Reactの`<ViewTransition>`で、ページの切り替えにクロスフェードやスライドを付けます。ルーターがページの切り替えに付けるトランジションの種類で絞ると、切り替えのときだけアニメーションします。',
        en: 'Add a cross-fade or a slide to page changes with React’s `<ViewTransition>`. Filter on the transition types the router adds to page changes, and only page changes animate.',
      })}
      path="/:locale/router/animate"
    >
      <DocSection
        id="fade"
        title={text({ ja: 'クロスフェード', en: 'Cross-fade' })}
      >
        <CodeBlock
          callouts={{
            10: text({
              ja: '`<ViewTransition>`自体はマウントされたままで中身だけが変わるので、`update`に書く',
              en: 'The `<ViewTransition>` stays mounted and only its content changes, so this goes in `update`',
            }),
          }}
          code={FADE}
          lang="tsx"
          marks={{ 8: 'highlight', 9: 'highlight', 10: 'highlight' }}
          title="src/shell.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: 'ページを描画する`<Outlet />`を`<ViewTransition>`で包みます。`auto`はブラウザ標準のクロスフェードです。',
              en: 'Wrap `<Outlet />`, where pages render, in a `<ViewTransition>`. `auto` is the browser’s own cross-fade.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'このサイトもページを同じ`<ViewTransition>`で包んでいます。サイドバーから別のページを開くと、本文がクロスフェードします。',
              en: 'This site wraps its pages in the same `<ViewTransition>`. Open another page from the sidebar, and the content cross-fades.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: '`@k8ordo/framework`では、レイアウトの`children`を同じ`<ViewTransition>`で包みます。レイアウトの書き方は`@k8ordo/framework`の',
              en: 'Under `@k8ordo/framework`, wrap a layout’s `children` in the same `<ViewTransition>`. Layouts are covered in ',
            })}
          </Rich>
          <PageLink path="/:locale/framework/routing" />
          <Rich>
            {text({ ja: 'を見てください。', en: ' for `@k8ordo/framework`.' })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="types"
        title={text({ ja: 'トランジションの種類', en: 'Transition types' })}
      >
        <p>
          <Rich>
            {text({
              ja: 'ルーターは、ページを切り替える描画に`navigation`というトランジションの種類を付けます。`update`に`navigation`のキーを書き、propの`default`と`update`の`default`を`none`にすると、この種類の描画だけがアニメーションします。',
              en: 'The router gives every render that changes the page the transition type `navigation`. Key `update` on `navigation` and set both the `default` prop and `update`’s `default` to `none`, and only renders of that type animate.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'ページの切り替えのほかに、トランジションも`<ViewTransition>`を動かします。`startTransition`で包んだ更新や、`@k8ordo/ui`の`Button`が実行するアクションと部品の`changeAction`も対象です。種類で絞らないと、ボタンを押すたびにページ全体がクロスフェードします。',
              en: 'Transitions run a `<ViewTransition>` too, not just page changes. That includes any update wrapped in `startTransition`, such as the action `@k8ordo/ui`’s `Button` runs and a component’s `changeAction`. Without the filter, every press cross-fades the whole page.',
            })}
          </Rich>
        </p>
        <p>
          <Rich>
            {text({
              ja: 'クエリだけを変える状態の更新は、ページを切り替えないのでアニメーションしません。',
              en: 'A state update that changes only the query does not change the page, so it does not animate.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="direction"
        title={text({ ja: '戻るときのスライド', en: 'Slide on back' })}
      >
        <CodeBlock
          code={DIRECTION}
          lang="tsx"
          marks={{ 4: 'highlight', 5: 'highlight', 6: 'highlight' }}
          title="src/shell.tsx"
        />
        <p>
          <Rich>
            {text({
              ja: "ルーターは`navigation`に加えて`navigation-push`、`navigation-replace`、`navigation-traverse`のどれかも付けます。別のURLへのリンクのクリックと`navigation.navigate()`は`push`です。`navigation.navigate()`に`{ history: 'replace' }`を渡すと`replace`になります。ブラウザの戻る、進むは`traverse`です。",
              en: "Besides `navigation`, the router adds one of `navigation-push`, `navigation-replace` and `navigation-traverse`. A click on a link to another URL and `navigation.navigate()` are `push`. Passing `{ history: 'replace' }` to `navigation.navigate()` makes it `replace`. The browser’s back and forward are `traverse`.",
            })}
          </Rich>
        </p>
        <CodeBlock code={DIRECTION_CSS} lang="css" title="src/app.css" />
        <p>
          <Rich>
            {text({
              ja: '`update`の値はview transitionのクラス名になります。クラスごとの動きは、`::view-transition-old()`と`::view-transition-new()`で書きます。',
              en: 'Each value in `update` becomes a view transition class. Style each class through `::view-transition-old()` and `::view-transition-new()`.',
            })}
          </Rich>
        </p>
      </DocSection>

      <DocSection
        id="reduced-motion"
        title={text({ ja: '動きを減らす設定', en: 'Reduced motion' })}
      >
        <CodeBlock code={REDUCED_MOTION} lang="css" title="src/app.css" />
        <p>
          <Rich>
            {text({
              ja: '`prefers-reduced-motion`が`reduce`のとき、view transitionのアニメーションを止めます。`@k8ordo/ui`のスタイルシートにはこの規則が入っているので、書くのは`@k8ordo/ui`を使わないアプリだけです。',
              en: 'This turns view transition animations off when `prefers-reduced-motion` is `reduce`. `@k8ordo/ui`’s stylesheet already includes it, so only an app without `@k8ordo/ui` needs this rule.',
            })}
          </Rich>
        </p>
      </DocSection>
    </DocPage>
  );
}
