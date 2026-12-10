import type { PageProps } from '@k8ordo/framework';

import { ReferencePage } from '../../../../../components/reference-page';

export default function StateReferenceTopicPage({
  params: { topic },
}: PageProps<'/:locale/state/reference/:topic'>) {
  return <ReferencePage name="@k8ordo/state" slug={topic} />;
}
