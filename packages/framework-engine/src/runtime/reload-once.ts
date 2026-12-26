import { reloadDocument } from './reload';

const STORAGE_KEY = '@k8ordo/framework:reloaded';

/**
 * Loads the document again for a client component that would not load, and
 * says whether it did. HTML from before a deploy — a tab the browser
 * restores, a page it goes back to — names scripts the host no longer has,
 * and the document asked for again names today's.
 *
 * Once per `client`, the script the HTML names: a deploy whose own file will
 * not load brings the same HTML back, and would be asked for without end.
 * Without a store to remember that in, not at all. Nor offline, where the
 * browser's error page would replace HTML that can still be read.
 */
export const reloadOnce = (client: string): boolean => {
  if (!navigator.onLine) return false;
  const key = `${STORAGE_KEY}:${client}`;
  try {
    if (sessionStorage.getItem(key) !== null) return false;
    sessionStorage.setItem(key, '');
  } catch {
    return false;
  }
  reloadDocument();
  return true;
};
