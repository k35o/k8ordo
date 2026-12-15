import { text } from '@k8ordo/i18n';
import { Code } from '@k8ordo/ui';

import {
  ComponentExample,
  ComponentPage,
  basicUsageTitle,
} from '../../../../../components/component-page';
import { ComponentPreview } from '../../../../../components/component-preview';
import { Rich } from '../../../../../components/rich';
import { pages } from '../../../../../data/components-nav';

export default function CodePage() {
  return (
    <ComponentPage
      description={pages.Code.description()}
      importCode="import { Code } from '@k8ordo/ui';"
      name="Code"
      story="components-data-display-code--default"
    >
      <ComponentExample title={basicUsageTitle()}>
        <ComponentPreview
          code={`<p>
  Use the <Code>console.log()</Code> function
  to output values.
</p>`}
        >
          <p>
            Use the <Code>console.log()</Code> function to output values.
          </p>
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '色の値の見本',
          en: 'Color values',
        })}
      >
        <p>
          <Rich>
            {text({
              ja: '`previewColors`を渡すと、文字の中の色の値の前に見本を描きます。`oklch()`などのCSS Color 4の関数、3・4・6・8桁のHEX、よく使う色の名前を拾います。',
              en: 'With `previewColors`, a swatch is drawn before each color value in the text. It finds the CSS Color 4 functions such as `oklch()`, hex colors of 3, 4, 6, or 8 digits, and the common color names.',
            })}
          </Rich>
        </p>
        <ComponentPreview
          code={`<Code previewColors>#ff6347</Code>
<Code previewColors>oklch(70% 0.15 200)</Code>
<Code previewColors>background: #22c55e</Code>`}
        >
          <Code previewColors>#ff6347</Code>
          <Code previewColors>oklch(70% 0.15 200)</Code>
          <Code previewColors>background: #22c55e</Code>
        </ComponentPreview>
      </ComponentExample>
    </ComponentPage>
  );
}
