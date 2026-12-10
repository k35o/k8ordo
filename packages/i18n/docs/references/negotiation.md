# Negotiation

Choosing the locale for a visitor who has not named one, such as on `/`.

## `negotiate`

```ts
locales.negotiate(requested: Iterable<string | null | undefined>): L;
```

Picks the best locale for a list of preferred tags, such as `navigator.languages`.

### Behavior

- It follows RFC 4647 lookup, tag by tag, in order. For each tag: an exact match, ignoring case, gives the set's spelling (`en-gb` gives `en-GB`); then the first locale with the same language (`en` against `en-US` and `en-GB` gives `en-US`).
- An earlier tag's language match beats a later tag's exact match: `['en-US', 'ja']` gives `en`.
- `null` and `undefined` are skipped, so an earlier choice that may be missing goes in front as it is: `negotiate([saved, ...navigator.languages])`.
- A tag that is not BCP 47 is skipped, since the list is the visitor's input.
- When nothing matches, it gives the default.

## `negotiateRequest`

```ts
locales.negotiateRequest(
  request: { headers: Headers },
  options?: { chosen?: string | null },
): L;
```

`negotiate` over `[chosen, ...Accept-Language]`.

### Behavior

- `Accept-Language` is read by its `q` weights, highest first; ties keep their order. `*` and `q=0` are dropped.
- `chosen` is the visitor's earlier choice as the application read it, such as a cookie's value. One the set no longer has falls through to the header.
- It reads only `request.headers`, so a `Request`, a framework guard's request, `{ headers: requestHeaders() }` and a Next.js `NextRequest` all work.
- It reads no cookie. Where the choice is stored is the application's.

### Example

```ts
export function localeFor(request: Request, saved: string | undefined) {
  return locales.negotiateRequest(request, { chosen: saved });
}
```

In the browser, put the saved choice in front of the browser's preferences:

```ts
const locale = locales.negotiate([saved, ...navigator.languages]);
```

## Types

| Type                      | What it is     |
| ------------------------- | -------------- |
| `NegotiateRequestOptions` | `{ chosen? }`. |
