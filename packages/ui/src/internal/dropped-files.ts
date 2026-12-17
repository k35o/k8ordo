import type { Offered } from './sort-files';

type DroppedItem = Pick<DataTransferItem, 'kind' | 'getAsFile'> & {
  webkitGetAsEntry: () => Pick<FileSystemEntry, 'isDirectory' | 'name'> | null;
};

// フォルダーは中身を辿らないとファイルにならないので受けない。getAsFile() は
// フォルダーにも File を返し、size と type では空のファイルと見分けられない
// （macOS の Chromium では size がディレクトリの大きさになる）ので、
// Entries API の isDirectory で見分ける
export const droppedFiles = (items: Iterable<DroppedItem>): Offered => {
  const files: File[] = [];
  const folders: string[] = [];
  for (const item of items) {
    if (item.kind !== 'file') {
      continue;
    }
    const entry = item.webkitGetAsEntry();
    if (entry?.isDirectory === true) {
      folders.push(entry.name);
      continue;
    }
    const file = item.getAsFile();
    if (file !== null) {
      files.push(file);
    }
  }
  return { files, folders };
};

if (import.meta.vitest) {
  const { describe, expect, it } = import.meta.vitest;

  const fileItem = (file: File, isDirectory: boolean): DroppedItem => ({
    kind: 'file',
    getAsFile: () => file,
    webkitGetAsEntry: () => ({ isDirectory, name: file.name }),
  });
  const textItem: DroppedItem = {
    kind: 'string',
    getAsFile: () => null,
    webkitGetAsEntry: () => null,
  };

  describe('droppedFiles', () => {
    it('フォルダーの項目は File にせず、名前だけを返す', () => {
      const note = new File(['note'], 'note.txt', { type: 'text/plain' });
      const folder = new File([new Uint8Array(96)], 'photos');

      const { files, folders } = droppedFiles([
        fileItem(folder, true),
        fileItem(note, false),
      ]);

      expect(files).toEqual([note]);
      expect(folders).toEqual(['photos']);
    });

    it('エントリを返さない項目は、ファイルとして読む', () => {
      const note = new File(['note'], 'note.txt', { type: 'text/plain' });

      const { files, folders } = droppedFiles([
        { kind: 'file', getAsFile: () => note, webkitGetAsEntry: () => null },
      ]);

      expect(files).toEqual([note]);
      expect(folders).toEqual([]);
    });

    it('ファイルでない項目は読まない', () => {
      expect(droppedFiles([textItem])).toEqual({ files: [], folders: [] });
    });
  });
}
