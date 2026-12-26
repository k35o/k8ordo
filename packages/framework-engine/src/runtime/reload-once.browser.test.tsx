import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import { reloadDocument } from './reload';
import { reloadOnce } from './reload-once';

vi.mock('./reload', () => ({ reloadDocument: vi.fn<() => void>() }));

const BEFORE = '/assets/index-before.js';
const TODAY = '/assets/index-today.js';

beforeEach(() => {
  sessionStorage.clear();
  vi.mocked(reloadDocument).mockClear();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('reloadOnce', () => {
  describe('正常系', () => {
    it('loads the document again', () => {
      expect(reloadOnce(BEFORE)).toBe(true);
      expect(reloadDocument).toHaveBeenCalledTimes(1);
    });

    it('loads it again for the HTML of another deploy', () => {
      reloadOnce(BEFORE);

      expect(reloadOnce(TODAY)).toBe(true);
      expect(reloadDocument).toHaveBeenCalledTimes(2);
    });
  });

  describe('異常系', () => {
    it('does not ask twice for the HTML of one deploy, another’s in between included', () => {
      reloadOnce(BEFORE);
      reloadOnce(TODAY);

      expect(reloadOnce(BEFORE)).toBe(false);
      expect(reloadDocument).toHaveBeenCalledTimes(2);
    });

    it('leaves the HTML on screen while offline', () => {
      vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);

      expect(reloadOnce(BEFORE)).toBe(false);
      expect(reloadDocument).not.toHaveBeenCalled();
    });

    it('does not reload when it cannot remember having done so', () => {
      vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
        throw new DOMException('full', 'QuotaExceededError');
      });

      expect(reloadOnce(BEFORE)).toBe(false);
      expect(reloadDocument).not.toHaveBeenCalled();
    });
  });
});
