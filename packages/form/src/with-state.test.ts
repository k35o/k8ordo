import { field } from '@k8ordo/field';
import { definePageState } from '@k8ordo/state';
import { describe, expect, it } from 'vite-plus/test';

import { prepareForm } from './derive/prepare-form';
import { parseForm } from './parse/parse-form';
import { defineForm } from './rules/define-form';

const listState = definePageState('product-list', {
  url: {
    q: field.string(),
    page: field.integer({ min: 1, default: 1 }),
    inStock: field.boolean(),
  },
  entry: {
    expanded: field.list(field.string()),
  },
});

const searchForm = defineForm({ fields: listState.url });

/** What a GET form puts in the URL: every entry, as a query string. */
const submitted = (query: string): FormData => {
  const formData = new FormData();
  for (const [key, value] of new URLSearchParams(query)) {
    formData.append(key, value);
  }
  return formData;
};

describe('a GET form over a @k8ordo/state url declaration', () => {
  it('derives a form from the url declaration, a boolean included', () => {
    const { fields } = prepareForm(searchForm);

    expect(fields.inStock.input).toStrictEqual({
      name: 'inStock',
      type: 'checkbox',
      value: 'true',
    });
    expect(fields.page.input).toStrictEqual({
      name: 'page',
      type: 'number',
      min: 1,
      step: 1,
    });
  });

  it('submits a checked box as the string state writes for true', () => {
    expect(listState.href('', { inStock: true })).toBe(
      `?inStock=${prepareForm(searchForm).fields.inStock.input.value}`,
    );
  });

  it('reads a submission the way state reads the URL the form wrote', () => {
    // 数値欄は空のまま送ると `page=` になる。どちらも未入力として既定値に落とす
    for (const query of ['q=shoes&page=&inStock=true', 'q=&page=2']) {
      expect(parseForm(searchForm, submitted(query)).data).toStrictEqual(
        listState.parseUrl(new URLSearchParams(query)),
      );
    }
  });
});

describe('a url declaration’s own words', () => {
  it('are the words the GET form shows for a refusal', () => {
    const pagedState = definePageState('paged-list', {
      url: {
        page: field.integer({
          min: 1,
          default: 1,
          messages: { rangeUnderflow: 'Page 1 or later' },
        }),
      },
    });
    const { fields } = prepareForm(defineForm({ fields: pagedState.url }));
    expect(fields.page.messages.rangeUnderflow).toBe('Page 1 or later');
  });

  it('refuse a boolean that defaults to true, by type and by name', () => {
    const openState = definePageState('open-list', {
      url: { open: field.boolean({ default: true }) },
    });
    // @ts-expect-error an unchecked box reads as the default, so a true one could never be false
    expect(() => defineForm({ fields: openState.url })).toThrow(
      /^defineForm: field "open" is a boolean that defaults to true/u,
    );
  });
});
