/** The scripts of a document that carry its payload, as their text, in order. */
export const payloadScriptsIn = (html: string): string[] =>
  [
    ...html.matchAll(
      /<script\b[^>]*>(\(self\.__FLIGHT_DATA[\s\S]*?)<\/script>/gu,
    ),
  ].map(([, source = '']) => source);

/**
 * The payload a document carries, byte for byte: its scripts run, and what
 * they hand over read as `rsc-html-stream/client` reads it in the browser.
 */
export const payloadIn = (html: string): Uint8Array => {
  const self: { __FLIGHT_DATA?: Array<string | Uint8Array> } = {};
  for (const source of payloadScriptsIn(html)) {
    // oxlint-disable-next-line no-new-func, no-implied-eval -- the scripts are generated source; running them is how a browser reads the payload
    const run = new Function('self', source) as (scope: typeof self) => void;
    run(self);
  }
  return new Uint8Array(
    Buffer.concat(
      (self.__FLIGHT_DATA ?? []).map((chunk) =>
        typeof chunk === 'string' ? Buffer.from(chunk) : chunk,
      ),
    ),
  );
};
