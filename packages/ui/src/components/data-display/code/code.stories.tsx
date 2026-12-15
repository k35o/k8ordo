import { expect } from 'storybook/test';

import preview from '../../../../.storybook/preview';
import { Code } from './code';

const meta = preview.meta({
  title: 'components/data-display/code',
  component: Code,
  parameters: {
    layout: 'centered',
  },
});

export const Default = meta.story({
  args: {
    children: 'const example = "Hello World";',
  },
});

export const ColorsWithoutPreview = meta.story({
  args: {
    children: 'color: #ff0080; background: red;',
  },
  play: async ({ canvas }) => {
    await expect(canvas.queryAllByRole('img')).toHaveLength(0);
  },
});

export const HSLColor = meta.story({
  args: {
    children: 'hsl(280, 70%, 50%)',
    previewColors: true,
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('img', { name: '色: hsl(280, 70%, 50%)' }),
    ).toBeVisible();
  },
});

export const RGBColor = meta.story({
  args: {
    children: 'rgb(255, 0, 128)',
    previewColors: true,
  },
});

export const HexColor = meta.story({
  args: {
    children: '#ff0080',
    previewColors: true,
  },
});

export const NamedColor = meta.story({
  args: {
    children: 'background-color: red',
    previewColors: true,
  },
});

export const CSSColor4 = meta.story({
  args: {
    children:
      'oklch(70% 0.15 200) lab(60% 40 -30) color(display-p3 1 0 0.5) #ff008080',
    previewColors: true,
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getAllByRole('img').map((swatch) => swatch.ariaLabel),
    ).toEqual([
      '色: oklch(70% 0.15 200)',
      '色: lab(60% 40 -30)',
      '色: color(display-p3 1 0 0.5)',
      '色: #ff008080',
    ]);
  },
});

export const ComplexCSS = meta.story({
  args: {
    children:
      'background-color: hsl(calc(sign(var(--x)) * 80 + 200), 70%, 50%)',
    previewColors: true,
  },
});

export const MultipleColors = meta.story({
  args: {
    children:
      'border: 1px solid #ff0080; background: hsl(280, 70%, 50%); color: rgb(255, 255, 255);',
    previewColors: true,
  },
});

export const GradientWithMultipleColors = meta.story({
  args: {
    children:
      'background: linear-gradient(45deg, #ff0080, hsl(280, 70%, 50%), rgba(255, 0, 128, 0.5))',
    previewColors: true,
  },
});
