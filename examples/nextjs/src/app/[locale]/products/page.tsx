import { prepareForm } from '@k8ordo/form/server';
import { text } from '@k8ordo/i18n';
import { accept } from '@k8ordo/i18n/next';
import { StateSeed } from '@k8ordo/state';
import { Heading, Stack } from '@k8ordo/ui';
import Link from 'next/link';

import { ProductFilter } from '../../../components/product-filter';
import { locales } from '../../../i18n';
import { PRODUCTS } from '../../../lib/products';
import { productsForm, productsState } from '../../../state';

export default async function ProductsPage({
  searchParams,
}: PageProps<'/[locale]/products'>) {
  await accept();
  const search = await searchParams;
  const url = productsState.parseUrl(search);
  const locale = locales.getLocale();
  const products = PRODUCTS.filter(
    (product) =>
      product.name.includes(url.q) && (!url.inStock || product.inStock),
  );
  return (
    <StateSeed search={search}>
      <Stack direction="column" gap="lg">
        <Heading level="h1">{text({ ja: '商品', en: 'Products' })}</Heading>
        <ProductFilter prepared={prepareForm(productsForm, { values: url })} />
        <ul data-testid="products">
          {products.map((product) => (
            <li key={product.id}>{product.name}</li>
          ))}
        </ul>
        <nav className="flex gap-4">
          <Link
            href={productsState.href(`/${locale}/products`, { inStock: true })}
          >
            {text({ ja: '在庫ありを見る', en: 'See what is in stock' })}
          </Link>
          <Link href={productsState.href(`/${locale}/products`, {})}>
            {text({ ja: 'すべて見る', en: 'See everything' })}
          </Link>
        </nav>
      </Stack>
    </StateSeed>
  );
}
