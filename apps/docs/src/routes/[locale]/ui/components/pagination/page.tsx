import { text } from '@k8ordo/i18n';

import {
  ComponentExample,
  ComponentPage,
  basicUsageTitle,
} from '../../../../../components/component-page';
import { ComponentPreview } from '../../../../../components/component-preview';
import { pages } from '../../../../../data/components-nav';
import {
  PaginationDisabledPreview,
  PaginationPreview,
} from '../../../../../demos/ui/components/pagination-previews';

export default function PaginationPage() {
  return (
    <ComponentPage
      description={pages.Pagination.description()}
      importCode="import { Pagination } from '@k8ordo/ui';"
      name="Pagination"
      story="components-navigation-pagination--default"
    >
      <ComponentExample title={basicUsageTitle()}>
        <ComponentPreview
          code={`const [page, setPage] = useState(1);

<Pagination
  changeAction={setPage}
  totalPages={10}
  value={page}
/>`}
        >
          <PaginationPreview />
        </ComponentPreview>
      </ComponentExample>

      <ComponentExample
        title={text({
          ja: '無効',
          en: 'Disabled',
        })}
      >
        <ComponentPreview
          code={`<Pagination
  defaultValue={3}
  disabled
  totalPages={10}
/>`}
        >
          <PaginationDisabledPreview />
        </ComponentPreview>
      </ComponentExample>
    </ComponentPage>
  );
}
