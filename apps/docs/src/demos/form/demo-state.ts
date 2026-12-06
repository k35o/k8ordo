import { field } from '@k8ordo/field';
import { defineForm } from '@k8ordo/form';
import { definePageState } from '@k8ordo/state';

// ディレクティブ無し: Server Component（page.tsx が prepareForm に渡す）と
// client component（フォームと読み出し）の両方から import される。
export const demoState = definePageState('form-demo', {
  url: {
    q: field.string(),
    min: field.integer({ min: 0, default: 0 }),
    inStock: field.boolean(),
  },
});

export const searchForm = defineForm({ fields: demoState.url });
