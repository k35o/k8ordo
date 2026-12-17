import { spyOn } from 'storybook/test';

/**
 * 合成の DataTransfer にはフォルダーを載せられないので、名前で選んだ項目を
 * フォルダーの項目に見せて `run` を流す。項目のオブジェクトは読むたびに
 * 作り直されるので、プロトタイプの側で差し替え、終わったら戻す。
 */
export const asFolders = async (
  names: readonly string[],
  run: () => void | Promise<void>,
): Promise<void> => {
  const entry = spyOn(
    DataTransferItem.prototype,
    'webkitGetAsEntry',
  ).mockImplementation(function webkitGetAsEntry(this: DataTransferItem) {
    const file = this.getAsFile();
    return file !== null && names.includes(file.name)
      ? ({ isDirectory: true, name: file.name } as FileSystemEntry)
      : null;
  });
  try {
    await run();
  } finally {
    entry.mockRestore();
  }
};
