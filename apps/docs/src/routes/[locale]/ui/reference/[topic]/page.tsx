import type { PageProps } from '@k8ordo/framework';

import { ReferencePage } from '../../../../../components/reference-page';

export default function UiReferenceTopicPage({
  params: { topic },
}: PageProps<'/:locale/ui/reference/:topic'>) {
  return <ReferencePage name="@k8ordo/ui" slug={topic} />;
}
