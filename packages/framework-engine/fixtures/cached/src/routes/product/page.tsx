import { productOf } from '../../lib/catalog';

export default async function Product() {
  return <h1>{await productOf(1)}</h1>;
}
