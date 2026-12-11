# Page state

State that belongs to the page: the URL's search params, the current history entry, and the fragment.

## `definePageState`

```ts
function definePageState<
  const Url extends UrlFields | undefined = undefined,
  const Entry extends StoredFields | undefined = undefined,
  const Hash extends HashField | undefined = undefined,
>(
  key: string,
  config: { url?: Url; entry?: Entry; hash?: Hash },
): PageState<Url, Entry, Hash>;
```

Declares a page state. Its value is one object holding the `url` fields, the `entry` fields and, with a `hash` field, the key `hash`.

### Parameters

| Name           | Type           | Description                                                                                               |
| -------------- | -------------- | --------------------------------------------------------------------------------------------------------- |
| `key`          | `string`       | The name of the state's store and of its slot in the history entry. Give each page state its own key.     |
| `config.url`   | `UrlFields`    | Fields held in the search params, one param each. A list is a repeated param.                             |
| `config.entry` | `StoredFields` | Fields held in the current history entry. They never show in the URL and come back with Back and Forward. |
| `config.hash`  | `HashField`    | One field held in the fragment. Its value is the state's `hash`.                                          |

Declare at least one of `url`, `entry` and `hash`.

### Returns

A `PageState`: the declarations as given (`url`, `entry`, `hash`), and the functions `parseUrl` and `href` below. The `url` declaration can be handed on as it is, to `defineForm({ fields })` for a GET form. Under `@k8ordo/framework`, a page exports the definition itself as `search`.

### Behavior

- Each field is read through its declaration. An absent param reads as the field's default, and so does a param the field refuses, such as a word for an integer or a value outside `min` and `max`. A refused field never resets the others. Params the state does not name are ignored.
- A write that changes a url field or the hash is a navigation (`navigation.navigate`). The state rewrites its own params, leaves every other param in place, and leaves out a value equal to its default. It replaces the current history entry unless the update passes `{ history: 'push' }`.
- A write that changes only entry fields calls `navigation.updateCurrentEntry`: there is no navigation, and no router is needed.
- A fragment the hash field refuses, such as an anchor like `#main`, reads as the default and stays in the URL. Writing the default removes the fragment.
- Updates made in the same task are written as one navigation. A replacing write that changes the URL within 100 ms of the previous one waits and joins one later navigation, because WebKit refuses more than 200 same-document navigations in 10 seconds. A pushing write is never held back.
- A URL write needs something that intercepts the navigation: `@k8ordo/framework`, `@k8ordo/router`'s `<Router>`, or `mountPageUrl` in a test. Without one the browser loads a new document.
- An update still waiting when the pathname changes is not written, and its handle rejects with an `AbortError`.
- On the server and while hydrating, every field is its default, except the url fields when the request's search is seeded (see [Server rendering](server-rendering.md)). Entry and hash values never reach a server and appear in the render after hydration.
- A history entry that an older version of the state wrote reads field by field, like a stale URL.

### Errors

Each is a `TypeError` thrown when the definition is created.

- `definePageState: "<key>" declares neither url, entry nor hash`
- `definePageState: "<key>" declares in both url and entry: <names>`
- `definePageState: "<key>" declares hash beside a url or entry field named hash — the hash value takes that name in the state`
- A field the place cannot hold, such as an object in `url`: see [Fields](fields.md#errors).

TypeScript reports the same mistakes, except a url list with a `default`, which only the run-time check catches.

### Example

```ts title="src/state.ts"
import { field } from '@k8ordo/field';
import { definePageState } from '@k8ordo/state';

export const listState = definePageState('list', {
  url: {
    q: field.string(),
    page: field.integer({ min: 1, default: 1 }),
    tags: field.list(field.string()),
  },
  entry: { expanded: field.boolean() },
});
```

## `parseUrl`

```ts
parseUrl(input: UrlInput): UrlValues;
```

Reads the url fields out of a search the way `useAppState` does. It touches no browser API, so a server can call it.

### Parameters

| Name    | Type       | Description                                                                                      |
| ------- | ---------- | ------------------------------------------------------------------------------------------------ |
| `input` | `UrlInput` | A `URLSearchParams`, or an object of strings and string arrays such as Next.js's `searchParams`. |

### Returns

The url fields' values. A state without url fields returns `{}`.

### Behavior

- An absent or refused param reads as its default, and the other fields keep their values.
- Repeated params make a list, and a list drops the items it refuses. A single field reads the first of repeated params.
- A boolean reads only `true` and `false`; anything else is its default.

### Example

```ts
const { q, page } = listState.parseUrl(new URLSearchParams('q=react&page=2'));
// q: 'react', page: 2
```

## `href`

```ts
href<U extends string>(
  url: U,
  values?: Partial<UrlValues & HashValue>,
): string;
```

Builds a link to `url` with the state's values in it.

### Parameters

| Name     | Type     | Description                                                                                                       |
| -------- | -------- | ----------------------------------------------------------------------------------------------------------------- |
| `url`    | `string` | The destination as the router built it, a Next.js route, an absolute URL, or `''` for a link to the current page. |
| `values` | `object` | Values of url fields, and `hash` when the state has a hash field. A field left out takes its default.             |

### Returns

The URL with the state's params replaced. The type keeps the literal `url`, so a typed route checks the result.

### Behavior

- It removes the state's own params from `url`, keeps every other param in the spelling and order it was given, and appends the state's params. A value equal to its default is left out, and a list is a repeated param.
- With a hash field, the fragment is the `hash` value, and none for the default. Without one, the fragment of `url` stays.
- It adds nothing to the path. The base path is the router's to add.

### Errors

- `href: url field "<key>" holds <value>, which field.<kind>() cannot write to a URL` (`TypeError`), for a value of a JavaScript type the field cannot write, such as an object for a string field.
- `href: hash holds <value>, which field.<kind>() cannot write to a fragment` (`TypeError`), for the same mistake in the hash.

### Example

```ts
listState.href('/products', { page: 2 }); // '/products?page=2'
listState.href('/products?sort=new', { q: 'react' }); // '/products?sort=new&q=react'
```

## Types

| Type                          | What it is                                                                                  |
| ----------------------------- | ------------------------------------------------------------------------------------------- |
| `PageState<Url, Entry, Hash>` | What `definePageState` returns.                                                             |
| `UrlInput`                    | `URLSearchParams`, or `Readonly<Record<string, string \| readonly string[] \| undefined>>`. |
| `SlotOf<Fields>`              | The values of one slot's fields.                                                            |
| `HashOf<Hash>`                | `{ hash: value }` for a hash field, nothing without one.                                    |
