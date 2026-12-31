import path from 'node:path';

export const displayPath = (file: string): string =>
  path.relative(process.cwd(), file).split(path.sep).join('/') || '.';

export const isInside = (directory: string, file: string): boolean => {
  const relative = path.relative(directory, file);
  return (
    relative !== '..' &&
    !relative.startsWith(`..${path.sep}`) &&
    !path.isAbsolute(relative)
  );
};
