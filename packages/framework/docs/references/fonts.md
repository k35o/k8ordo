# Fonts

The fonts an application serves itself, named once in `src/fonts.ts`. The framework cuts each one down to the characters the site shows, writes the `@font-face` rules and preloads the files that ask.

## `src/fonts.ts`

```ts title="src/fonts.ts"
import { defineFonts } from '@k8ordo/framework/fonts';

const charactersIn = ['src/**/*.{ts,tsx,mdx}'];

export default defineFonts([
  {
    family: 'Noto Sans JP',
    source: './styles/fonts/noto-sans-jp.ttf',
    weight: [400, 700],
    cuts: [
      { range: 'U+0-2FFF', charactersIn, preload: true },
      { range: 'U+3000-FFEF', charactersIn },
    ],
  },
]);
```

```css
body {
  font-family: 'Noto Sans JP', sans-serif;
}
```

It needs `subset-font` in the devDependencies. Write no `@font-face` and no preload of your own.

## `defineFonts`

```ts
import { defineFonts } from '@k8ordo/framework/fonts';

function defineFonts(fonts: readonly Font[]): readonly Font[];
```

### `Font`

| Name       | Type                         | Description                                                                                                    |
| ---------- | ---------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `family`   | `string`                     | The name a `font-family` uses.                                                                                 |
| `source`   | `string`                     | The whole font: a path relative to `src/fonts.ts`, or a file of an installed package.                          |
| `weight`   | `number \| [number, number]` | The weight the family has from this font, or the lightest and the heaviest. A variable font is cut down to it. |
| `features` | `string[]`                   | The OpenType features the files keep. All of the font's by default. A feature left out does nothing in CSS.    |
| `cuts`     | `FontCut[]`                  | The files to make of it, at least one.                                                                         |

### `FontCut`

| Name           | Type       | Description                                                                                                                  |
| -------------- | ---------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `range`        | `string`   | The `unicode-range` the file is read for, like `U+0-2FFF`. Without it, every page using the family reads the file.           |
| `characters`   | `string`   | Characters the file holds.                                                                                                   |
| `charactersIn` | `string[]` | Files whose every character the file holds: glob patterns from the application's root, where one starting with `!` excludes. |
| `preload`      | `boolean`  | Whether every page's HTML asks for the file at once. Defaults to `false`.                                                    |

### Behavior

- A cut needs `characters`, `charactersIn` or both, and keeps the characters inside its `range`.
- A character two cuts of a font name goes into the later one only, which is where a browser looks first.
- A pair of weights keeps the font variable: one file, for every weight between. Where the site draws only the two, a font for each weight, `[400, 700].map((weight) => ({ family, source, weight, cuts }))`, is lighter: 1,200 characters of a Japanese font are 271 KB as two files and 328 KB as one variable file.
- A character no cut holds is drawn in the next family of the `font-family`. Name in `characters` what no file spells: what `Intl` writes, what a visitor may type.
- `font-display` is `swap`.
- The font's licence stays in the files.
- The files are cut into `.k8ordo/fonts/`, and again only when the characters or the font changed. A character new to the site is cut in when `vite dev` starts again.
- `vite dev` restarts when `src/fonts.ts` changes.

### Errors

- `defineFonts() cannot take fonts[0]: it has the weight "bold", and a weight is a number from 1 to 1000, or a pair of them, the lighter first`, and one like it for every other value it refuses. A `TypeError`.
- `framework: src/fonts.ts asks for fonts to be cut, which subset-font does, and it is not installed — add subset-font to the devDependencies`
- `framework: src/fonts.ts cuts '<family>' out of <source>, and there is no such file`
- `framework: src/fonts.ts cuts '<family>' to the characters in <patterns>, and no file under <root> is one of them`
- `framework: src/fonts.ts cuts '<family>' to no character: cuts[0] holds none in U+3000-FFEF`
- `framework: src/fonts.ts cuts '<family>' to a file no page would read: the cuts after cuts[0] hold all of its characters`
- `framework: src/fonts.ts gives '<family>' the weight 900, and its source has 400-700`

## `fonts`

The same fonts where the framework does not run, such as a Storybook.

```ts title=".storybook/vite.config.ts"
import { fonts } from '@k8ordo/framework/vite';
import { defineConfig } from 'vite';

export default defineConfig({ plugins: [fonts()] });
```

```ts title=".storybook/preview.ts"
import 'virtual:k8ordo/fonts.css';
```

`framework()` holds the plugin already.
