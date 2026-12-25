import { catalog, parseCatalogProps } from '@k8ordo/ui/catalog';
import type { CatalogName, ParsedCatalogProps } from '@k8ordo/ui/catalog';
import { createContext, useContext, useEffect, useId } from 'react';
import type { FC } from 'react';

import { withoutNulls } from './catalog-checks';

/**
 * Turns the props a format resolved for one component into the props its
 * renderer takes: drops every `null` key, nested ones included, then checks
 * the rest with `parseCatalogProps`. A format validates with JSON Schema,
 * which says nothing of props against each other, or with less (OpenUI does
 * not check `pattern`), so what it lets through may still not fit.
 *
 * A prop the entry does not have is left out rather than refused: it is an
 * issue to send back to the model while the UI is being written, and no
 * reason to drop an element from one that is already stored.
 *
 * `bound` names a prop the format's state fills (a field's value bound to
 * state). It is left out of the parse: the state holds it, first as the model
 * wrote it and then as the user enters it, and the renderer takes it as
 * `value`. Check what the state holds with `heldValueIssues`.
 */
export const drawableProps = (
  name: CatalogName,
  props: Readonly<Record<string, unknown>>,
  bound?: string,
): ParsedCatalogProps => {
  const { fields } = catalog[name].props;
  return parseCatalogProps(
    name,
    withoutNulls(
      Object.fromEntries(
        Object.entries(props).filter(
          ([key]) => key !== bound && Object.hasOwn(fields, key),
        ),
      ),
    ),
    { unresolved: bound === undefined ? [] : [bound] },
  );
};

/** Hears an element a glue draws nothing for: its issues, or `null` once it is gone. */
export type UnparsedListener = (
  key: string,
  issues: readonly string[] | null,
) => void;

/**
 * Where `Unparsed` reports. Provide it around a format's renderer to show
 * which elements were left out, and why, as the playground does.
 */
export const UnparsedContext = createContext<UnparsedListener | null>(null);

/**
 * What a glue draws for an element whose props do not parse: nothing. The
 * issues go to `UnparsedContext`, if one is provided. While a spec streams in,
 * the element is drawn once its props parse.
 */
export const Unparsed: FC<{ issues: readonly string[] }> = ({ issues }) => {
  const listen = useContext(UnparsedContext);
  const key = useId();
  // issues は描くたびに作り直されるので、同じ中身を 2 度伝えても聞き手が無視する
  useEffect(() => {
    listen?.(key, issues);
  }, [listen, key, issues]);
  useEffect(
    () => () => {
      listen?.(key, null);
    },
    [listen, key],
  );
  return null;
};
