import type { PageProps } from '@k8ordo/framework';

import { ReferencePage } from '../../../../../components/reference-page';

export default function I18nReferenceTopicPage({
  params: { topic },
}: PageProps<'/:locale/i18n/reference/:topic'>) {
  return <ReferencePage name="@k8ordo/i18n" slug={topic} />;
}
