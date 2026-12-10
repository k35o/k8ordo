import { text } from '@k8ordo/i18n';
import { Badge } from '@k8ordo/ui';

import {
  ComponentExample,
  ComponentPage,
  basicUsageTitle,
} from '../../../../../components/component-page';
import { ComponentPreview } from '../../../../../components/component-preview';
import { pages } from '../../../../../data/components-nav';

export default function BadgePage() {
  return (
    <ComponentPage
      description={pages.Badge.description()}
      importCode="import { Badge } from '@k8ordo/ui';"
      name="Badge"
      story="components-data-display-badge--default"
    >
      <ComponentExample title={basicUsageTitle()}>
        <ComponentPreview code='<Badge label="New" />'>
          <Badge label="New" />
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: 'トーン',
          en: 'Tones',
        })}
      >
        <ComponentPreview
          code={`<Badge label="Neutral" />
<Badge label="Info" tone="info" />
<Badge label="Success" tone="success" />
<Badge label="Warning" tone="warning" />
<Badge label="Error" tone="error" />`}
        >
          <Badge label="Neutral" />
          <Badge label="Info" tone="info" />
          <Badge label="Success" tone="success" />
          <Badge label="Warning" tone="warning" />
          <Badge label="Error" tone="error" />
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: 'バリアント',
          en: 'Variants',
        })}
      >
        <ComponentPreview
          code={`<Badge label="Solid" tone="success" />
<Badge label="Outline" tone="success" variant="outline" />`}
        >
          <Badge label="Solid" tone="success" />
          <Badge label="Outline" tone="success" variant="outline" />
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: 'インタラクティブ',
          en: 'Interactive',
        })}
      >
        <ComponentPreview
          code={`<Badge interactive label="Neutral Solid" />
<Badge interactive label="Neutral Outline" variant="outline" />
<Badge interactive label="Info Solid" tone="info" />
<Badge interactive label="Info Outline" tone="info" variant="outline" />
<Badge interactive label="Success Solid" tone="success" />
<Badge interactive label="Success Outline" tone="success" variant="outline" />
<Badge interactive label="Warning Solid" tone="warning" />
<Badge interactive label="Warning Outline" tone="warning" variant="outline" />
<Badge interactive label="Error Solid" tone="error" />
<Badge interactive label="Error Outline" tone="error" variant="outline" />`}
        >
          <Badge interactive label="Neutral Solid" />
          <Badge interactive label="Neutral Outline" variant="outline" />
          <Badge interactive label="Info Solid" tone="info" />
          <Badge
            interactive
            label="Info Outline"
            tone="info"
            variant="outline"
          />
          <Badge interactive label="Success Solid" tone="success" />
          <Badge
            interactive
            label="Success Outline"
            tone="success"
            variant="outline"
          />
          <Badge interactive label="Warning Solid" tone="warning" />
          <Badge
            interactive
            label="Warning Outline"
            tone="warning"
            variant="outline"
          />
          <Badge interactive label="Error Solid" tone="error" />
          <Badge
            interactive
            label="Error Outline"
            tone="error"
            variant="outline"
          />
        </ComponentPreview>
      </ComponentExample>
    </ComponentPage>
  );
}
