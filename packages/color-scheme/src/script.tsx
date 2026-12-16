'use client';

// state も effect も持たないが client の部品にする。Server Component だと
// 描いた本文が Flight のペイロードに入り、全ページの .rsc と HTML の中の
// flight data に同じ数百バイトが載る。遷移で届く script は動かないので本文は
// HTML にだけあればよく、client の部品ならペイロードには props だけが載って、
// SSR と hydrate がそれぞれ scriptFor から同じ本文を作る

import type { ReactNode } from 'react';

import { scriptFor } from './scheme';
import type { ColorSchemeDefinition } from './scheme';

export type ColorSchemeScriptProps = {
  /** The definition `ColorSchemeProvider` is given too. */
  readonly scheme: ColorSchemeDefinition;
  /**
   * The nonce the page's `Content-Security-Policy` lets inline scripts run
   * with. A policy that allows the script by its hash instead names
   * `colorSchemeScriptHash()`. Under `@k8ordo/framework` the framework
   * renders the script, with the answer's nonce.
   */
  readonly nonce?: string;
};

/**
 * The inline script that pins the stored choice, or a default that is not
 * `system`, on `<html>` before the first paint, and writes the theme-color
 * `<meta>` in `<head>` when it is given the colours. Goes in the root
 * layout's `<head>`, which `@k8ordo/framework` writes ahead of every
 * stylesheet: a script after a stylesheet waits for it to load, and the
 * browser may paint the page in the meantime.
 */
export function ColorSchemeScript({
  scheme,
  nonce,
}: ColorSchemeScriptProps): ReactNode {
  return <script nonce={nonce}>{scriptFor(scheme)}</script>;
}
