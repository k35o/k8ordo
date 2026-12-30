import {
  createFromReadableStream,
  getClientEntryUrl,
} from '@vitejs/plugin-rsc/ssr';
import { use } from 'react';
import type { ReactNode } from 'react';
import { preinit, preloadModule } from 'react-dom';
import {
  renderToReadableStream,
  renderToStaticMarkup,
} from 'react-dom/server.edge';
import { injectRSCPayload } from 'rsc-html-stream/server';
// RSC とは別のモジュールのグラフなので、client コンポーネントが HTML の
// ために走る前に、ここでも locale の集合を評価させる
import { DocumentProviders, headElements } from 'virtual:k8ordo/document';
import 'virtual:k8ordo/locales';
import assetsManifest from 'virtual:vite-rsc/assets-manifest';

import { AppRouter } from './app-router';
import { noticeCancel } from './cancel';
import { whenClientReady } from './client-ready';
import { markedHead } from './document-head';
import { DocumentRoot } from './document-root';
import { scriptsBeforeStylesheetsStream } from './head-scripts';
import { joinedTextStream } from './joined-text';
import { PageShownContext } from './page-shown';
import type { ClientDeps, Payload } from './payload';
import { CLIENT_STYLESHEETS, SERVER_STYLESHEETS } from './stylesheets';

type SsrOptions = NonNullable<Parameters<typeof renderToReadableStream>[1]>;

/**
 * The script every page's HTML loads, and so the client every payload is
 * rendered for. Exported for the RSC entry, which renders the payloads:
 * the RSC plugin names the client entry to this environment only.
 */
export const clientEntry = getClientEntryUrl();

const entryScripts = new Set(assetsManifest.clientEntryDeps?.js);

/**
 * Asks React to link what each client component needs as the RSC plugin
 * asks when the HTML render reads one — its scripts preloaded as modules,
 * the client entry's own at the default priority and the rest low, its
 * stylesheets under the plugin's precedence — so a file is written the same
 * whichever of the two asked first: React writes it as first asked for.
 */
const linkClientDeps = (named: readonly ClientDeps[]): void => {
  // プラグインは頼み方（preloadDeps）を export しないので、同じ形を写す
  for (const { js, css } of named) {
    for (const href of js) {
      // react-dom は fetchPriority を渡すが、型には無い
      const options = {
        as: 'script',
        crossOrigin: '',
        ...(entryScripts.has(href) ? {} : { fetchPriority: 'low' }),
      } as const;
      preloadModule(href, options);
    }
    for (const href of css) {
      preinit(href, {
        as: 'style',
        crossOrigin: 'anonymous',
        precedence: CLIENT_STYLESHEETS,
      });
    }
  }
};

/**
 * The payload turned into HTML, with the payload itself written into that
 * HTML. Hydration then reads what this render read, rather than asking the
 * server to render the page a second time: one render, one source of truth,
 * one round trip. It is also what lets a prerendered `404.html` come alive —
 * there is no payload file at a URL the application does not have.
 */
export async function renderHtml(
  rscStream: ReadableStream<Uint8Array>,
  {
    nonce,
    showsPage,
    carriesFormState,
    named = [],
    linked,
    failed,
    left,
  }: {
    /**
     * The request's: every script written here carries it. What else does,
     * the application signed, and the policy that names it is the
     * application's.
     */
    readonly nonce: string;
    /** Whether the payload holds the page, followed by `PageShown`. */
    readonly showsPage: boolean;
    /**
     * Whether the payload carries a `formState`: a form was posted without
     * JavaScript, and `useActionState` finds its result in the HTML it comes
     * back to.
     */
    readonly carriesFormState: boolean;
    /**
     * Under mode: 'static', every client component the payload names, read
     * to its end: the HTML links each, rendered or not.
     */
    readonly named?: readonly ClientDeps[];
    /**
     * Under mode: 'static', handed each stylesheet a Server Component of the
     * payload links, as the walk meets it: every one before the HTML is read.
     */
    readonly linked?: (href: string) => void;
    /** Under mode: 'server', handed what a component threw in this render. */
    readonly failed?: (error: unknown) => void;
    /**
     * Under mode: 'server', told once the visitor gave up on the HTML: the
     * render the payload comes from has nobody left to render for.
     */
    readonly left?: () => void;
  },
): Promise<ReadableStream> {
  const [forRender, forHydration] = rscStream.tee();
  let forHtml = forRender;
  let formState: unknown;
  if (carriesFormState) {
    // Fizz は formState を描き始めるときに受け取るので、描画の中では読めない。
    // RSC の環境の値をそのまま渡すと、結果の中の client コンポーネントが
    // 参照のプロキシのままで、SSR で描けない。このときだけ別の枝を先に読む
    const [forState, rest] = forRender.tee();
    forHtml = rest;
    ({ formState } = await createFromReadableStream<Payload>(forState, {
      nonce,
    }));
  }
  let reading: Promise<Payload> | undefined;
  let ready: Promise<boolean> | undefined;
  // 描く前に読むと、client 参照の preinit と preloadModule が Fizz の要求の外で
  // 出て捨てられる。描画の中で読み始めれば、その続きが要求の
  // AsyncLocalStorage を引き継ぐ。描く前に歩くのは、props で渡すだけで描かない
  // 要素の参照も読ませるため。server では、client コンポーネントが描く
  // Suspense が歩きに見えず、待つと殻がその中身を待つので、届いていない行は
  // 届いたときに続きで歩く。static は名指された部品を、読む前に自分で link する
  function Root(): ReactNode {
    linkClientDeps(named);
    reading ??= createFromReadableStream<Payload>(forHtml, { nonce });
    const payload = use(reading);
    ready ??= whenClientReady([payload.tree, payload.notFound], {
      rows: import.meta.env.K8ORDO_MODE === 'static' ? 'wait' : 'follow',
      element:
        linked === undefined
          ? undefined
          : ({ type, props }) => {
              if (
                type === 'link' &&
                props.precedence === SERVER_STYLESHEETS &&
                typeof props.href === 'string'
              ) {
                linked(props.href);
              }
            },
    });
    use(ready);
    return <AppRouter arrived={payload} />;
  }
  const shown = Promise.withResolvers<undefined>();
  let readerLeft = false;
  // React は style の nonce を渡されると、同じ nonce を持たない
  // <style precedence> を書かない。アプリは static では nonce を持てないので、
  // static では渡さず、ビルドがハッシュで名指す
  const styleNonce =
    import.meta.env.K8ORDO_MODE === 'static' ? undefined : nonce;
  // 署名して <head> の先頭に置き、ファイルではビルドがハッシュで名指す。
  // ツリーには入れない。アプリの root layout が書く <head> に、要素を足す口が無い
  const head = markedHead(renderToStaticMarkup(<>{headElements(nonce)}</>));
  const htmlStream = await renderToReadableStream(
    <PageShownContext value={() => shown.resolve(undefined)}>
      <DocumentRoot providers={DocumentProviders} styleNonce={styleNonce}>
        <Root />
      </DocumentRoot>
    </PageShownContext>,
    {
      bootstrapModules: [clientEntry],
      nonce:
        styleNonce === undefined ? nonce : { script: nonce, style: styleNonce },
      formState: formState as SsrOptions['formState'],
      // React outlines a large boundary even once it is complete — a hidden
      // copy plus a script that moves it in, so a stream can paint what came
      // before it. Without JavaScript nothing moves it in, and with it the
      // move is deferred to an animation frame, which hydration can beat: a
      // context that changes as it hydrates then renders the boundary again
      // beside the hidden copy, with a second `<title>`. A boundary complete
      // when the HTML is first read is written in place.
      progressiveChunkSize: Number.POSITIVE_INFINITY,
      // A visitor who left cancels the render, which then reports whatever it
      // was still rendering as failed. That is not a failure.
      onError: (error: unknown) => {
        if (readerLeft) return;
        console.error(error);
        failed?.(error);
      },
    },
  );
  // Reading only once a boundary has completed writes it in place; one still
  // pending when the shell is read is outlined, and shows its fallback to a
  // visitor without JavaScript. A file waits for every boundary. A document
  // waits for the page's own content — a `loading.tsx` above it is a
  // boundary, and the handler already waited for the page's data — but not
  // for what the page put under a `<Suspense>` of its own, which streams.
  if (import.meta.env.K8ORDO_MODE === 'static') await htmlStream.allReady;
  else if (showsPage) {
    // A page that threw never shows; its error.tsx is in place once all is.
    await Promise.race([
      shown.promise,
      htmlStream.allReady.catch(() => undefined),
    ]);
  }
  return noticeCancel(
    htmlStream
      // React は head に、持ち上げた stylesheet を先に、レイアウトの子を後ろに
      // 書く。stylesheet の後ろのインラインスクリプトはその読み込みを待ち、
      // その間にブラウザが描くことがあるので、レイアウトが head に書いたものを
      // 前へ移す
      .pipeThrough(scriptsBeforeStylesheetsStream(head))
      // 塊ごとに 1 本の <script> になる。ファイルのポリシーは 1 本ずつハッシュで
      // 名指し、ハッシュは圧縮で縮まない。static は全部そろってから書くので、
      // 分けておく理由が無い
      .pipeThrough(
        injectRSCPayload(
          import.meta.env.K8ORDO_MODE === 'static'
            ? forHydration.pipeThrough(joinedTextStream())
            : forHydration,
          { nonce },
        ),
      ),
    () => {
      readerLeft = true;
      left?.();
    },
  );
}
