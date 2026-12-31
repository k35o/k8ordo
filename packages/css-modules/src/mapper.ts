import { CssSyntaxError } from 'postcss';

import { analyzeCss } from './css.ts';
import { virtualModule } from './virtual.ts';

type TransformParams = {
  fileName: string;
  content: string;
};

const EMPTY = { exportNames: [], classes: [], identifiers: [], composes: [] };

const handlers: Record<string, (params: never) => unknown> = {
  initialize: () => ({
    positionEncoding: 'utf-16',
    diagnosticSource: 'css-modules',
  }),

  openProject: () => ({}),

  closeProject: () => null,

  transform: ({ fileName, content }: TransformParams) => {
    let analysis;
    try {
      analysis = analyzeCss(content, fileName);
    } catch (error) {
      if (!(error instanceof CssSyntaxError)) throw error;
      // A diagnostic here would stop TypeScript from reporting any type error in
      // the program; check and the bundlers report the syntax error instead.
      analysis = EMPTY;
    }
    const { text, mappings } = virtualModule(analysis, content);
    return { text, extension: '.ts', mappings };
  },
};

type Request = {
  id?: number | string;
  method: string;
  params: never;
};

async function dispatch({ id, method, params }: Request): Promise<void> {
  if (id === undefined) return;
  const handler = handlers[method];
  if (handler === undefined) {
    send({
      jsonrpc: '2.0',
      id,
      error: { code: -32_601, message: `unknown method ${method}` },
    });
    return;
  }
  try {
    send({ jsonrpc: '2.0', id, result: await handler(params) });
  } catch (error) {
    const message =
      error instanceof Error ? (error.stack ?? error.message) : String(error);
    send({ jsonrpc: '2.0', id, error: { code: -32_603, message } });
  }
}

function send(message: object): void {
  const body = Buffer.from(JSON.stringify(message), 'utf-8');
  process.stdout.write(`Content-Length: ${body.length}\r\n\r\n`);
  process.stdout.write(body);
}

let buffer = Buffer.alloc(0);
process.stdin.on('data', (chunk: Buffer) => {
  buffer = Buffer.concat([buffer, chunk]);
  for (;;) {
    const headerEnd = buffer.indexOf('\r\n\r\n');
    if (headerEnd === -1) return;
    const length = Number(
      /content-length: *(\d+)/i.exec(
        buffer.subarray(0, headerEnd).toString(),
      )?.[1],
    );
    const bodyStart = headerEnd + 4;
    if (buffer.length < bodyStart + length) return;
    // TypeScript だけが話しかけるので、形は確かめない
    const request = JSON.parse(
      buffer.subarray(bodyStart, bodyStart + length).toString('utf-8'),
    ) as Request;
    buffer = buffer.subarray(bodyStart + length);
    void dispatch(request);
  }
});
