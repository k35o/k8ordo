import { text } from '@k8ordo/i18n';
import { Avatar } from '@k8ordo/ui';

import {
  ComponentExample,
  ComponentPage,
  basicUsageTitle,
} from '../../../../../components/component-page';
import { ComponentPreview } from '../../../../../components/component-preview';
import { pages } from '../../../../../data/components-nav';

export default function AvatarPage() {
  return (
    <ComponentPage
      description={pages.Avatar.description()}
      importCode="import { Avatar } from '@k8ordo/ui';"
      name="Avatar"
      story="components-data-display-avatar--default"
    >
      <ComponentExample title={basicUsageTitle()}>
        <ComponentPreview code='<Avatar name="Ada Lovelace" />'>
          <Avatar name="Ada Lovelace" />
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '画像あり',
          en: 'With an image',
        })}
      >
        <ComponentPreview code='<Avatar alt="k8o" src="/k8o.jpg" />'>
          <Avatar alt="k8o" src="/k8o.jpg" />
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: 'サイズ',
          en: 'Sizes',
        })}
      >
        <ComponentPreview
          code={`<Avatar name="Small" size="sm" />
<Avatar name="Medium" size="md" />
<Avatar name="Large" size="lg" />`}
        >
          <Avatar name="Small" size="sm" />
          <Avatar name="Medium" size="md" />
          <Avatar name="Large" size="lg" />
        </ComponentPreview>
      </ComponentExample>
    </ComponentPage>
  );
}
