import {
  mkdir,
  mkdtemp,
  readFile,
  rename,
  rm,
  writeFile,
} from 'node:fs/promises';
import path from 'node:path';

import sharp from 'sharp';
import { createServer } from 'vite';
import {
  afterAll,
  afterEach,
  beforeAll,
  describe,
  expect,
  it,
} from 'vite-plus/test';

import { buildFixture, serveFixture } from '../../fixtures/build';
import type { BuiltFixture } from '../../fixtures/build';
import type { ImportedImage } from '../runtime/route-files';
import { images } from './images';

const attributeOf = (tag: string, name: string): string =>
  new RegExp(` ${name}="(?<value>[^"]*)"`, 'u').exec(tag)?.groups?.value ??
  `no ${name}`;

const imagesIn = (html: string): string[] =>
  [...html.matchAll(/<img[^>]*>/gu)].map(([tag]) => tag);

describe('an image imported with ?img', () => {
  let built: BuiltFixture | undefined;
  let tags: string[] = [];

  beforeAll(async () => {
    built = await buildFixture('images');
    tags = imagesIn(
      await (await built.handler(new Request('https://k8ordo.test/'))).text(),
    );
  }, 120_000);

  afterAll(async () => {
    await built?.dispose();
  });

  it('is the same files for a Server Component and a client component', () => {
    expect(tags).toHaveLength(2);
    const [server = '', client = ''] = tags;
    expect(attributeOf(server, 'srcSet')).toBe(attributeOf(client, 'srcSet'));
    expect(attributeOf(server, 'src')).toBe(attributeOf(client, 'src'));
  });

  it('has the size of the image, and a file for each width worth having', async () => {
    const [tag = ''] = tags;
    expect(attributeOf(tag, 'width')).toBe('1000');
    expect(attributeOf(tag, 'height')).toBe('500');

    const candidates = attributeOf(tag, 'srcSet')
      .split(', ')
      .map((candidate) => candidate.split(' '));
    const files = await Promise.all(
      candidates.map(async ([url = '', width]) => {
        const file = await readFile(
          path.join(String(built?.out), 'client', url),
        );
        const { compression, width: own } = await sharp(file).metadata();
        return { width, own, compression };
      }),
    );
    expect(files).toStrictEqual([
      { width: '640w', own: 640, compression: 'av1' },
      { width: '1000w', own: 1000, compression: 'av1' },
    ]);
  });

  it('is served under vite dev', async () => {
    const served = await serveFixture('images', { mode: 'server' });
    try {
      const page = await (await fetch(`${served.origin}/`)).text();
      const [tag = ''] = imagesIn(page);
      const answered = await fetch(
        new URL(attributeOf(tag, 'src'), served.origin),
      );
      expect(answered.status).toBe(200);
      expect(answered.headers.get('content-type')).toBe('image/avif');
    } finally {
      await served.close();
    }
  }, 60_000);
});

describe('images() by itself', () => {
  const roots: string[] = [];

  afterEach(async () => {
    for (const root of roots.splice(0)) {
      await rm(root, { recursive: true, force: true });
    }
  });

  const application = async (): Promise<string> => {
    const root = await mkdtemp(
      path.join(import.meta.dirname, '../../node_modules/.images-'),
    );
    roots.push(root);
    await mkdir(path.join(root, 'src'));
    return root;
  };

  const importedFrom = async (
    root: string,
    file: string,
  ): Promise<ImportedImage> => {
    const server = await createServer({
      root,
      configFile: false,
      logLevel: 'silent',
      plugins: [images()],
      server: { middlewareMode: true, watch: null },
    });
    try {
      const { default: image } = (await server.ssrLoadModule(
        `/${file}?img`,
      )) as { default: ImportedImage };
      return image;
    } finally {
      await server.close();
    }
  };

  const importing = async (
    name: string,
    content: Buffer | string,
  ): Promise<ImportedImage> => {
    const root = await application();
    await writeFile(path.join(root, 'src', name), content);
    return importedFrom(root, `src/${name}`);
  };

  // 縮めるほど軽くなるよう、一様でない絵にする
  const drawn = (width: number, height: number) =>
    sharp({
      create: {
        width,
        height,
        channels: 3,
        background: 'white',
        noise: { type: 'gaussian', mean: 128, sigma: 30 },
      },
    });

  it('serves an AVIF as it is, beside narrower copies of it', async () => {
    const image = await importing(
      'photo.avif',
      await drawn(700, 70).avif({ quality: 90 }).toBuffer(),
    );
    expect(image.src).toBe('/src/photo.avif?no-inline');
    expect(image.srcSet).toMatch(
      /photo-640w\.avif\?no-inline 640w, \/src\/photo\.avif\?no-inline 700w$/u,
    );
  }, 30_000);

  it('serves a small AVIF as it is, with no copy to make', async () => {
    const image = await importing(
      'small.avif',
      await drawn(64, 32).avif().toBuffer(),
    );
    expect(image).toMatchObject({
      src: '/src/small.avif?no-inline',
      srcSet: undefined,
      width: 64,
      height: 32,
    });
  });

  it('serves an AVIF from where it is now, after it is moved', async () => {
    const root = await application();
    await writeFile(
      path.join(root, 'src/photo.avif'),
      await drawn(700, 70).avif({ quality: 90 }).toBuffer(),
    );
    await importedFrom(root, 'src/photo.avif');

    await mkdir(path.join(root, 'src/moved'));
    await rename(
      path.join(root, 'src/photo.avif'),
      path.join(root, 'src/moved/photo.avif'),
    );
    const image = await importedFrom(root, 'src/moved/photo.avif');
    expect(image.src).toBe('/src/moved/photo.avif?no-inline');
    expect(image.srcSet).toMatch(
      /photo-640w\.avif\?no-inline 640w, \/src\/moved\/photo\.avif\?no-inline 700w$/u,
    );
  }, 30_000);

  it('serves each of two AVIFs with the same content from its own place', async () => {
    const root = await application();
    const content = await drawn(64, 32).avif().toBuffer();
    await mkdir(path.join(root, 'src/other'));
    await writeFile(path.join(root, 'src/photo.avif'), content);
    await writeFile(path.join(root, 'src/other/photo.avif'), content);

    const one = await importedFrom(root, 'src/photo.avif');
    const other = await importedFrom(root, 'src/other/photo.avif');
    expect(one.src).toBe('/src/photo.avif?no-inline');
    expect(other.src).toBe('/src/other/photo.avif?no-inline');
  });

  it('gives a small image no srcset', async () => {
    const image = await importing(
      'icon.png',
      await drawn(64, 32).png().toBuffer(),
    );
    expect(image).toMatchObject({ srcSet: undefined, width: 64, height: 32 });
  });

  it('turns a photo the way its camera says, and gives the size it is then', async () => {
    const image = await importing(
      'photo.jpg',
      await drawn(100, 50).withMetadata({ orientation: 6 }).jpeg().toBuffer(),
    );
    expect(image).toMatchObject({ width: 50, height: 100 });
  });

  it.each([
    [
      'an SVG',
      'logo.svg',
      '<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/>',
      'framework: src/logo.svg?img is an SVG, which is drawn sharp at any width — import it without ?img',
    ],
    [
      'a file that is not an image',
      'photo.png',
      'not an image',
      'framework: src/photo.png?img is not an image sharp can read',
    ],
  ])('refuses %s', async (_, name, content, message) => {
    await expect(importing(name, content)).rejects.toThrow(message);
  });

  it('refuses an animated image', async () => {
    const frames = await Promise.all([
      drawn(8, 8).png().toBuffer(),
      drawn(8, 8).negate().png().toBuffer(),
    ]);
    const animated = await sharp(frames, { join: { animated: true } })
      .webp()
      .toBuffer();
    await expect(importing('moving.webp', animated)).rejects.toThrow(
      'framework: src/moving.webp?img is animated, and a resized copy would be a still — import it without ?img',
    );
  });
});
