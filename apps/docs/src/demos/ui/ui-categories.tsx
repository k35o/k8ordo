import generated from '../../../../../packages/ui/docs/props.generated.json';
import { categoryTitles } from '../../data/components-nav';
import type { ComponentCategory } from '../../data/components-nav';
import { UiCategoryCards } from './ui-category-cards';
import type { CategoryRow } from './ui-category-cards';

const ORDER = [
  ...(Object.keys(categoryTitles) as ComponentCategory[]),
  'ai',
] as const;

// props.generated.json は複合コンポーネントを部品ごとに並べるので（Tabs.Root、Tabs.Tab）、名前の前半でまとめる
const namesOf = (category: string): string[] => [
  ...new Set(
    generated.components
      .filter((component) => component.category === category)
      .map((component) => component.name.split('.')[0]),
  ),
];

export const categoryRows: readonly CategoryRow[] = ORDER.map((id) => {
  const names = namesOf(id);
  return { id, count: names.length, names };
});

export function UiCategories() {
  return <UiCategoryCards rows={categoryRows} />;
}
