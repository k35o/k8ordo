import { kindOf } from './params';

export type SearchDefinition = {
  readonly parseUrl: (input: URLSearchParams) => unknown;
};

// 生成した表の型検査は search の export を見るが、型エラーのままでも
// dev は動くので、読む前に確かめる
export const searchDefinitionOf = (definition: unknown): SearchDefinition => {
  if (
    typeof definition !== 'object' ||
    definition === null ||
    !('kind' in definition) ||
    definition.kind !== 'page' ||
    !('parseUrl' in definition) ||
    typeof definition.parseUrl !== 'function'
  ) {
    throw new TypeError(
      `search: a page exports ${kindOf(definition)} as search, which takes the page state itself, as definePageState from @k8ordo/state returns it`,
    );
  }
  if (!('url' in definition) || definition.url === undefined) {
    throw new TypeError(
      'search: a page exports a page state with no url fields as search, which has nothing of the search to read',
    );
  }
  return definition as SearchDefinition;
};
