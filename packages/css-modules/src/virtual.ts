import type { CssModuleAnalysis, SourceRange } from './css.ts';

const VERBATIM = 0;
const ALIAS = 2;

export type SpanMapping = [
  virtualStart: number,
  virtualLength: number,
  originalStart: number,
  originalLength: number,
  kind: number,
];

export type VirtualModule = {
  text: string;
  mappings: SpanMapping[];
};

type Analysis = Pick<
  CssModuleAnalysis,
  'exportNames' | 'classes' | 'identifiers' | 'composes'
>;

/** A place the stylesheet writes a name: a selector or @keyframes, or a reference to one. */
type Occurrence = {
  start: number;
  end: number;
  reference: boolean;
};

/**
 * The TypeScript a stylesheet reads as: the type, and after it one expression
 * for each place the stylesheet writes a key.
 *
 * A key maps to one place, its declaration, which is where go-to-definition
 * leads. TypeScript renames what it knows to be the key, so the expressions are
 * what carries a rename to the other places. Declaration emit drops them.
 */
export function virtualModule(
  analysis: Analysis,
  source: string,
): VirtualModule {
  const occurrences = occurrencesOf(analysis, source);
  let text = 'declare const styles: {\n';
  const mappings: SpanMapping[] = [];
  const alias = (written: string, { start, end }: Occurrence) => {
    mappings.push([text.length, written.length, start, end - start, ALIAS]);
    text += written;
  };

  for (const [name, places] of occurrences) {
    text += '  readonly ';
    // As a whole: TypeScript goes to a quoted key with its quotes, and finds
    // nothing when they map to nothing.
    const key = /^[a-zA-Z_$][\w$]*$/.test(name) ? name : JSON.stringify(name);
    const place = places.find(({ reference }) => !reference) ?? places[0];
    if (place) alias(key, place);
    else text += key;
    text += ': string;\n';
  }
  text += '};\nexport default styles;\n';

  for (const [name, places] of occurrences) {
    const literal = JSON.stringify(name);
    for (const place of places) {
      const original = source.slice(place.start, place.end);
      text += 'styles[';
      // TypeScript writes a rename back only through a span whose text is the stylesheet's.
      if (literal === `"${original}"`) {
        mappings.push([
          text.length + 1,
          original.length,
          place.start,
          original.length,
          VERBATIM,
        ]);
        text += literal;
      } else {
        alias(literal, place);
      }
      text += '];\n';
    }
  }
  return { text, mappings };
}

/** Every place the stylesheet writes each name, in source order. */
function occurrencesOf(
  { exportNames, classes, identifiers, composes }: Analysis,
  source: string,
): Map<string, Occurrence[]> {
  const lineStarts = [0];
  for (
    let i = source.indexOf('\n');
    i !== -1;
    i = source.indexOf('\n', i + 1)
  ) {
    lineStarts.push(i + 1);
  }
  const offset = ({ line, column }: SourceRange['start']) =>
    (lineStarts[line - 1] ?? source.length) + column - 1;
  const occurrences = new Map<string, Occurrence[]>(
    exportNames.map((name) => [name, []]),
  );
  const add = (name: string, range: SourceRange, reference: boolean) => {
    const start = offset(range.start);
    const sigil =
      !reference && (source[start] === '.' || source[start] === '#') ? 1 : 0;
    // A composed name is no key when the stylesheet declares no such class.
    occurrences
      .get(name)
      ?.push({ start: start + sigil, end: offset(range.end), reference });
  };
  for (const { name, range } of classes) add(name, range, false);
  for (const { name, kind, range } of identifiers)
    add(name, range, kind === 'animation');
  for (const { names, from } of composes) {
    if (from.kind === 'local')
      for (const { name, range } of names) add(name, range, true);
  }
  for (const places of occurrences.values())
    places.sort((a, b) => a.start - b.start);
  return occurrences;
}
