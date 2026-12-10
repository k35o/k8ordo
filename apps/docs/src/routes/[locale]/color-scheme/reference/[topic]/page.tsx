import type { PageProps } from '@k8ordo/framework';

import { ReferencePage } from '../../../../../components/reference-page';

export default function ColorSchemeReferenceTopicPage({
  params: { topic },
}: PageProps<'/:locale/color-scheme/reference/:topic'>) {
  return <ReferencePage name="@k8ordo/color-scheme" slug={topic} />;
}
