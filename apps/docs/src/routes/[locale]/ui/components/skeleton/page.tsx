import { text } from '@k8ordo/i18n';
import { Skeleton } from '@k8ordo/ui';

import {
  ComponentExample,
  ComponentPage,
  basicUsageTitle,
} from '../../../../../components/component-page';
import { ComponentPreview } from '../../../../../components/component-preview';
import { pages } from '../../../../../data/components-nav';

export default function SkeletonPage() {
  return (
    <ComponentPage
      description={pages.Skeleton.description()}
      importCode="import { Skeleton } from '@k8ordo/ui';"
      name="Skeleton"
      story="components-feedback-skeleton--default"
    >
      <ComponentExample title={basicUsageTitle()}>
        <ComponentPreview code="<Skeleton />">
          <Skeleton />
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '形',
          en: 'Shapes',
        })}
      >
        <ComponentPreview
          code={`<Skeleton shape="rect" />
<Skeleton shape="circle" />`}
        >
          <Skeleton shape="rect" />
          <Skeleton shape="circle" />
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: 'サイズ',
          en: 'Sizes',
        })}
      >
        <ComponentPreview
          code={`<Skeleton size="sm" />
<Skeleton size="md" />
<Skeleton size="lg" />`}
        >
          <Skeleton size="sm" />
          <Skeleton size="md" />
          <Skeleton size="lg" />
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: 'アニメーション',
          en: 'Animation',
        })}
      >
        <ComponentPreview
          code={`<Skeleton animate />
<Skeleton animate={false} />`}
        >
          <Skeleton animate />
          <Skeleton animate={false} />
        </ComponentPreview>
      </ComponentExample>
    </ComponentPage>
  );
}
