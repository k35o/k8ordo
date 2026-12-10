import type { PageProps } from '@k8ordo/framework';

import { ReferencePage } from '../../../../../components/reference-page';

export default function EffectsReferenceTopicPage({
  params: { topic },
}: PageProps<'/:locale/effects/reference/:topic'>) {
  return <ReferencePage name="@k8ordo/effects" slug={topic} />;
}
