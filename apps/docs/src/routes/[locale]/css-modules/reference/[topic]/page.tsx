import type { PageProps } from '@k8ordo/framework';

import { ReferencePage } from '../../../../../components/reference-page';

export default function CssModulesReferenceTopicPage({
  params: { topic },
}: PageProps<'/:locale/css-modules/reference/:topic'>) {
  return <ReferencePage name="@k8ordo/css-modules" slug={topic} />;
}
