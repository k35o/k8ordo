import { defineFonts } from '../../../src/runtime/fonts';

export default defineFonts([
  {
    family: 'JetBrains Mono',
    source:
      '@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2',
    weight: [400, 700],
    cuts: [
      { range: 'U+80-FF', characters: 'é', charactersIn: ['src/**/*.tsx'] },
      {
        range: 'U+0-7F',
        charactersIn: ['src/**/*.tsx', '!src/routes/not-found.tsx'],
        preload: true,
      },
    ],
  },
]);
