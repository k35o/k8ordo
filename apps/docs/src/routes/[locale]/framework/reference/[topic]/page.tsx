import type { PageProps } from '@k8ordo/framework';

import { ReferencePage } from '../../../../../components/reference-page';

export default function FrameworkReferenceTopicPage({
  params: { topic },
}: PageProps<'/:locale/framework/reference/:topic'>) {
  return <ReferencePage name="@k8ordo/framework" slug={topic} />;
}
