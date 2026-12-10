'use client';

import { aiCategories } from '../data/ai-nav';
import { aiPreviews } from './ai-previews';
import { CatalogCard } from './catalog-card';

export function AiCatalogCards() {
  return aiCategories
    .flatMap((category) => category.items)
    .map((item) => (
      <CatalogCard
        item={item}
        key={item.name}
        preview={aiPreviews[item.name]}
      />
    ));
}
