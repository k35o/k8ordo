export const FRAMEWORK_CODES = {
  static: `framework({ mode: 'static', site: 'https://shop.example' })
const paths: Paths<'/products/:id'> = () => [1, 2, 3];`,
  server: `framework({ mode: 'server' })
export const params = field.object({ id: field.integer({ min: 1 }) });`,
};
