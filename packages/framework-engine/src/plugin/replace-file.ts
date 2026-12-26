import { randomUUID } from 'node:crypto';
import { rename, writeFile } from 'node:fs/promises';

/**
 * dev と Storybook のように 2 つのプロセスが同じファイルを作ることがあるので、
 * 書きかけを配らせないよう、別の名前で書き終えてから置き換える。
 */
export const replaceFile = async (
  file: string,
  content: Uint8Array | string,
): Promise<void> => {
  const written = `${file}.${randomUUID()}.tmp`;
  await writeFile(written, content);
  await rename(written, file);
};
