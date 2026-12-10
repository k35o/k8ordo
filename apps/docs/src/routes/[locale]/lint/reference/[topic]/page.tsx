import type { PageProps } from '@k8ordo/framework';

import { ReferencePage } from '../../../../../components/reference-page';

export default function LintReferenceTopicPage({
  params: { topic },
}: PageProps<'/:locale/lint/reference/:topic'>) {
  return <ReferencePage name="@k8ordo/lint" slug={topic} />;
}
