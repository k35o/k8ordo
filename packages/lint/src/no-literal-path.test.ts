import { RuleTester } from 'vite-plus/lint/plugins-dev';
import { describe, it } from 'vite-plus/test';

import { noLiteralPath } from './no-literal-path';

RuleTester.describe = describe;
RuleTester.it = it;

const tester = new RuleTester({
  languageOptions: { sourceType: 'module', parserOptions: { lang: 'tsx' } },
});

const literalPath = [{ messageId: 'literalPath' }];

tester.run('no-literal-path', noLiteralPath, {
  valid: [
    {
      name: 'leaves a URL built with href()',
      code: "<a href={href('/products/:id', { id })}>Product</a>",
    },
    {
      name: 'leaves a path wrapped in withBase()',
      code: "<link href={withBase('/favicon.ico')} rel='icon' />",
    },
    {
      name: 'leaves a URL with a scheme',
      code: `
        <>
          <a href="https://example.com/a">a</a>
          <a href="mailto:me@example.com">b</a>
          <a href="tel:0120">c</a>
        </>
      `,
    },
    {
      name: 'leaves a URL on another origin written without its scheme',
      code: '<a href="//cdn.example.com/a.pdf">a</a>',
    },
    {
      name: 'leaves a fragment and a search of the current page',
      code: '<><a href="#top">a</a><a href="?page=2">b</a></>',
    },
    {
      name: 'leaves an empty string',
      code: '<form action="">x</form>',
    },
    {
      name: 'leaves a template literal that starts with a value',
      code: `<a href={\`\${href('/search')}?q=\${q}\`}>a</a>`,
    },
    {
      name: 'leaves a value it cannot see the spelling of',
      code: 'const to = "/products"; <a href={to}>a</a>',
    },
    {
      name: 'leaves a Server Action',
      code: '<form action={save}>x</form>',
    },
    {
      name: 'leaves attributes that do not name a URL to go to',
      code: '<img src="/logo.png" alt="" data-href="/products" />',
    },
    {
      name: 'leaves navigate() on an object that is not the global navigation',
      code: "const navigation = useNavigation(); navigation.navigate('/products');",
    },
    {
      name: 'leaves a redirect() that is not the framework’s',
      code: "import { redirect } from 'somewhere'; redirect('/login');",
    },
    {
      name: 'leaves the framework’s redirect() shadowed by a local binding',
      code: `
        import { redirect } from '@k8ordo/framework/server';
        const go = (redirect: (to: string) => void) => redirect('/login');
      `,
    },
  ],
  invalid: [
    {
      name: 'reports a path written as a string in an href',
      code: '<a href="/products">Products</a>',
      errors: [{ messageId: 'literalPath', line: 1, column: 8 }],
    },
    {
      name: 'reports a path in the href of a component',
      code: '<Anchor href="/blog/feed">Feed</Anchor>',
      errors: literalPath,
    },
    {
      name: 'reports a path in the href of a link element',
      code: '<link href="/favicon.ico" rel="icon" />',
      errors: literalPath,
    },
    {
      name: 'reports a path in a form’s action and a button’s formAction',
      code: '<form action="/search"><button formAction="/search">Go</button></form>',
      errors: [{ messageId: 'literalPath' }, { messageId: 'literalPath' }],
    },
    {
      name: 'reports a path written as a string in an expression container',
      code: "<a href={'/products'}>Products</a>",
      errors: literalPath,
    },
    {
      name: 'reports a template literal that starts with a path',
      code: `<a href={\`/products/\${id}\`}>Product</a>`,
      errors: literalPath,
    },
    {
      name: 'reports a relative path',
      code: '<><a href="products/1">a</a><a href="./b">b</a><a href="../c">c</a></>',
      errors: [
        { messageId: 'literalPath' },
        { messageId: 'literalPath' },
        { messageId: 'literalPath' },
      ],
    },
    {
      name: 'reports each branch of a condition that is a path',
      code: "<a href={open ? '/inbox' : href('/')}>a</a>; <a href={next ?? '/'}>b</a>; <a href={admin && '/admin'}>c</a>",
      errors: [
        { messageId: 'literalPath' },
        { messageId: 'literalPath' },
        { messageId: 'literalPath' },
      ],
    },
    {
      name: 'reports a path behind a type assertion',
      code: "<a href={'/products' as string}>a</a>; <a href={'/a' satisfies string}>b</a>; <a href={'/b'!}>c</a>",
      errors: [
        { messageId: 'literalPath' },
        { messageId: 'literalPath' },
        { messageId: 'literalPath' },
      ],
    },
    {
      name: 'reports a path handed to navigation.navigate()',
      code: "navigation.navigate('/products');",
      errors: literalPath,
    },
    {
      name: 'reports a path handed to navigation.navigate() whether or not the browser globals are declared',
      code: "navigation.navigate('/products');",
      languageOptions: {
        sourceType: 'module',
        parserOptions: { lang: 'tsx' },
        env: { browser: true },
      },
      errors: literalPath,
    },
    {
      name: 'reports a path handed to navigate() through window and globalThis',
      code: `window.navigation.navigate('/a'); globalThis.navigation.navigate(\`/b/\${id}\`);`,
      errors: [{ messageId: 'literalPath' }, { messageId: 'literalPath' }],
    },
    {
      name: 'reports a path handed to the framework’s redirect(), under any local name',
      code: `
        import { redirect, redirect as go } from '@k8ordo/framework/server';
        redirect('/login');
        go('/login');
      `,
      errors: [{ messageId: 'literalPath' }, { messageId: 'literalPath' }],
    },
  ],
});
