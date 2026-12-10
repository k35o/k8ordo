import type { PageProps } from '@k8ordo/framework';

import { ReferencePage } from '../../../../../components/reference-page';

export default function FormReferenceTopicPage({
  params: { topic },
}: PageProps<'/:locale/form/reference/:topic'>) {
  return <ReferencePage name="@k8ordo/form" slug={topic} />;
}
