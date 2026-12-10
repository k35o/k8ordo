import type { PageProps } from '@k8ordo/framework';

import { ReferencePage } from '../../../../../components/reference-page';

export default function FieldReferenceTopicPage({
  params: { topic },
}: PageProps<'/:locale/field/reference/:topic'>) {
  return <ReferencePage name="@k8ordo/field" slug={topic} />;
}
