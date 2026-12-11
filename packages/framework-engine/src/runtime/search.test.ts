import { field } from '@k8ordo/field';
import { definePageState } from '@k8ordo/state';
import { describe, expect, it } from 'vite-plus/test';

import { searchDefinitionOf } from './search';

const listState = definePageState('list', {
  url: { q: field.string(), page: field.integer({ min: 1, default: 1 }) },
});

describe('searchDefinitionOf', () => {
  it('reads the search through the page state a page exports', () => {
    expect(
      searchDefinitionOf(listState).parseUrl(
        new URLSearchParams('q=shoes&page=zero'),
      ),
    ).toStrictEqual({ q: 'shoes', page: 1 });
  });

  it('refuses the url fields alone, naming what to export instead', () => {
    expect(() => searchDefinitionOf(listState.url)).toThrow(
      new TypeError(
        'search: a page exports an object as search, which takes the page state itself, as definePageState from @k8ordo/state returns it',
      ),
    );
  });

  it('refuses a page state that declares no url fields', () => {
    const tabState = definePageState('tab', {
      entry: { open: field.boolean() },
    });
    expect(() => searchDefinitionOf(tabState)).toThrow(
      new TypeError(
        'search: a page exports a page state with no url fields as search, which has nothing of the search to read',
      ),
    );
  });
});
