import { text } from '@k8ordo/i18n';
import { IconButton } from '@k8ordo/ui';
import { XIcon } from '@k8ordo/ui/icons';

import {
  ComponentExample,
  ComponentPage,
  basicUsageTitle,
} from '../../../../../components/component-page';
import { ComponentPreview } from '../../../../../components/component-preview';
import { pages } from '../../../../../data/components-nav';

export default function IconButtonPage() {
  return (
    <ComponentPage
      description={pages.IconButton.description()}
      importCode="import { IconButton } from '@k8ordo/ui';"
      name="IconButton"
      story="components-buttons-icon-button--large"
    >
      <ComponentExample title={basicUsageTitle()}>
        <ComponentPreview
          code={`import { XIcon } from '@k8ordo/ui/icons';

<IconButton label="Close">
  <XIcon size="sm" />
</IconButton>`}
        >
          <IconButton label="Close">
            <XIcon size="sm" />
          </IconButton>
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: 'サイズ',
          en: 'Sizes',
        })}
      >
        <ComponentPreview
          code={`<IconButton label="Close" size="sm">
  <XIcon size="sm" />
</IconButton>
<IconButton label="Close" size="md">
  <XIcon size="sm" />
</IconButton>
<IconButton label="Close" size="lg">
  <XIcon size="sm" />
</IconButton>`}
        >
          <IconButton label="Close" size="sm">
            <XIcon size="sm" />
          </IconButton>
          <IconButton label="Close" size="md">
            <XIcon size="sm" />
          </IconButton>
          <IconButton label="Close" size="lg">
            <XIcon size="sm" />
          </IconButton>
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: 'バリアントと色',
          en: 'Variants and colors',
        })}
      >
        <ComponentPreview
          code={`<IconButton label="Close">
  <XIcon size="sm" />
</IconButton>
<IconButton color="base" label="Close" variant="solid">
  <XIcon size="sm" />
</IconButton>
<IconButton color="primary" label="Close" variant="solid">
  <XIcon size="sm" />
</IconButton>
<IconButton color="secondary" label="Close" variant="solid">
  <XIcon size="sm" />
</IconButton>`}
        >
          <IconButton label="Close">
            <XIcon size="sm" />
          </IconButton>
          <IconButton color="base" label="Close" variant="solid">
            <XIcon size="sm" />
          </IconButton>
          <IconButton color="primary" label="Close" variant="solid">
            <XIcon size="sm" />
          </IconButton>
          <IconButton color="secondary" label="Close" variant="solid">
            <XIcon size="sm" />
          </IconButton>
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '無効',
          en: 'Disabled',
        })}
      >
        <ComponentPreview
          code={`<IconButton disabled label="Close">
  <XIcon size="sm" />
</IconButton>`}
        >
          <IconButton disabled label="Close">
            <XIcon size="sm" />
          </IconButton>
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: 'リンク',
          en: 'As a link',
        })}
      >
        <ComponentPreview
          code={`<IconButton href="https://example.com" label="Close">
  <XIcon size="sm" />
</IconButton>`}
        >
          <IconButton href="https://example.com" label="Close">
            <XIcon size="sm" />
          </IconButton>
        </ComponentPreview>
      </ComponentExample>
    </ComponentPage>
  );
}
