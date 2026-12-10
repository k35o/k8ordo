import type { PageProps } from '@k8ordo/framework';

import { ReferencePage } from '../../../../../components/reference-page';

export default function RouterReferenceTopicPage({
  params: { topic },
}: PageProps<'/:locale/router/reference/:topic'>) {
  return <ReferencePage name="@k8ordo/router" slug={topic} />;
}
