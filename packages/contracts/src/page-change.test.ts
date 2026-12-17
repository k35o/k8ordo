import { afterEach, expect, it } from 'vite-plus/test';

import {
  pageChangeLoading,
  startPageChange,
  subscribePageChange,
} from './page-change';

const ends: Array<() => void> = [];
const start = (): (() => void) => {
  const end = startPageChange();
  ends.push(end);
  return end;
};

afterEach(() => {
  for (const end of ends.splice(0)) end();
});

it('is loading from the start of a page change until it ends', () => {
  expect(pageChangeLoading()).toBe(false);
  const end = start();
  expect(pageChangeLoading()).toBe(true);
  end();
  expect(pageChangeLoading()).toBe(false);
});

it('stays loading when a page change another one took over ends', () => {
  const endOvertaken = start();
  start();
  endOvertaken();
  expect(pageChangeLoading()).toBe(true);
});

it('tells a subscriber when loading starts and ends, and not when another change takes over', () => {
  const heard: boolean[] = [];
  const stop = subscribePageChange(() => heard.push(pageChangeLoading()));
  try {
    start();
    const end = start();
    end();
  } finally {
    stop();
  }
  expect(heard).toStrictEqual([true, false]);
});
