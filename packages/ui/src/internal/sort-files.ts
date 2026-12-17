import { acceptsFile } from './accepts-file';

export type Offered = {
  files: readonly File[];
  folders: readonly string[];
};

export type RefusedFiles = {
  /** ドロップされたフォルダーの名前 */
  folder: readonly string[];
  /** accept に当たらなかったファイル */
  type: readonly File[];
  /** 上限を超えたファイル */
  limit: readonly File[];
};

export const noRefusedFiles: RefusedFiles = { folder: [], type: [], limit: [] };

export const sortFiles = (
  { files, folders }: Offered,
  { accept, room }: { accept: string | undefined; room: number },
): { taken: File[]; refused: RefusedFiles } => {
  const matching =
    accept === undefined
      ? files
      : files.filter((file) => acceptsFile(file, accept));
  const kept = Math.max(room, 0);
  return {
    taken: matching.slice(0, kept),
    refused: {
      folder: folders,
      type: files.filter((file) => !matching.includes(file)),
      limit: matching.slice(kept),
    },
  };
};

if (import.meta.vitest) {
  const { describe, expect, it } = import.meta.vitest;

  const png = new File([], 'photo.png', { type: 'image/png' });
  const pdf = new File([], 'report.pdf', { type: 'application/pdf' });
  const map = new File([], 'map.png', { type: 'image/png' });
  const names = (files: readonly File[]) => files.map((file) => file.name);

  describe('sortFiles', () => {
    it('accept に当たらないファイルを種類で外す', () => {
      const { taken, refused } = sortFiles(
        { files: [png, pdf, map], folders: [] },
        { accept: 'image/*', room: Number.POSITIVE_INFINITY },
      );

      expect(names(taken)).toEqual(['photo.png', 'map.png']);
      expect(names(refused.type)).toEqual(['report.pdf']);
      expect(refused.limit).toEqual([]);
    });

    it('当たったファイルを room 件まで取り、残りを上限で外す', () => {
      const { taken, refused } = sortFiles(
        { files: [png, pdf, map], folders: [] },
        { accept: 'image/*', room: 1 },
      );

      expect(names(taken)).toEqual(['photo.png']);
      expect(names(refused.type)).toEqual(['report.pdf']);
      expect(names(refused.limit)).toEqual(['map.png']);
    });

    it('accept が無ければ種類では外さない', () => {
      const { taken, refused } = sortFiles(
        { files: [png, pdf], folders: [] },
        { accept: undefined, room: Number.POSITIVE_INFINITY },
      );

      expect(names(taken)).toEqual(['photo.png', 'report.pdf']);
      expect(refused).toEqual({ folder: [], type: [], limit: [] });
    });

    it('room が 0 以下なら、当たったファイルをすべて上限で外す', () => {
      const { taken, refused } = sortFiles(
        { files: [png, map], folders: [] },
        { accept: undefined, room: -1 },
      );

      expect(taken).toEqual([]);
      expect(names(refused.limit)).toEqual(['photo.png', 'map.png']);
    });

    it('フォルダーは accept を問わずすべて外し、上限の枠を使わない', () => {
      const { taken, refused } = sortFiles(
        { files: [png], folders: ['photos', 'drafts'] },
        { accept: undefined, room: 1 },
      );

      expect(names(taken)).toEqual(['photo.png']);
      expect(refused).toEqual({
        folder: ['photos', 'drafts'],
        type: [],
        limit: [],
      });
    });
  });
}
