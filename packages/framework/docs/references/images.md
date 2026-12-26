# Images

An image imported with `?img` is served as AVIF, at its own width and at narrower ones, for the browser to choose from.

## `?img`

```tsx title="src/routes/page.tsx"
import harbour from '../images/harbour.png?img';

export default function Home() {
  return (
    <img
      {...harbour}
      alt="The harbour at dusk"
      loading="lazy"
      sizes="(width >= 60rem) 50rem, 100vw"
    />
  );
}
```

It needs `sharp` in the devDependencies. `import.meta.glob` takes it too, as `{ query: '?img', import: 'default' }`.

The import is an `ImportedImage`, whose names are the attributes of an `<img>`:

| Name     | Type                  | Description                                                                    |
| -------- | --------------------- | ------------------------------------------------------------------------------ |
| `src`    | `string`              | The image at its own width.                                                    |
| `srcSet` | `string \| undefined` | Every width, narrowest first. `undefined` when the image has no narrower copy. |
| `width`  | `number`              | The image's own width, so the browser keeps its place before it arrives.       |
| `height` | `number`              | The image's own height.                                                        |

### Behavior

- Write `sizes` beside it: the width the image is drawn at. Without it the browser takes the image to be as wide as the window.
- The narrower copies are 640, 960, 1280, 1920, 2560 and 3840 pixels wide, below the image's own width. A copy that is not at least a tenth lighter than the image is left out.
- An AVIF is served as it is, beside its narrower copies. Every other format is converted.
- A photo is turned the way its camera recorded. What else a camera records, such as the location, is left out of a converted file.
- The files are made into `.k8ordo/images/`, once for each image.
- An image in `public/`, or one imported without `?img`, is served as it is.

### Errors

- `framework: <file>?img is resized by sharp, and it is not installed — add sharp to the devDependencies`
- `framework: <file>?img is an SVG, which is drawn sharp at any width — import it without ?img`
- `framework: <file>?img is animated, and a resized copy would be a still — import it without ?img`
- `framework: <file>?img is not an image sharp can read`

## `images`

The same import where the framework does not run, such as a Storybook or a component test. `framework()` holds the plugin already.

```ts title=".storybook/vite.config.ts"
import { images } from '@k8ordo/framework/vite';
import { defineConfig } from 'vite';

export default defineConfig({ plugins: [images()] });
```
