import { field } from '@k8ordo/field';
import { definePageState } from '@k8ordo/state';

import { wait } from '../../lib/wait';

export const search = definePageState('search', {
  url: { q: field.string() },
});

// search を読む、loading.tsx の無いページ。q が slow で始まると待つ
export default async function SearchPage({
  search: { q },
}: {
  search: { q: string };
}) {
  if (q.startsWith('slow')) await wait(1500);
  return <h1>{`results for ${q}`}</h1>;
}
