const START = 'k8ordo:head';
const END = '/k8ordo:head';

/**
 * The scripts the framework puts in `<head>` for the concerns it places, as
 * the HTML carries them: between two comments that mark them as the
 * framework's.
 */
export const markedHead = (markup: string): string =>
  markup === '' ? '' : `<!--${START}-->${markup}<!--${END}-->`;

/**
 * Takes out of `head` the scripts `markedHead` put there, and the marks,
 * once they have run. React hydrates `<head>` by claiming the first
 * `<script>` it meets for each one the root layout renders, so a script it
 * did not render, left ahead of the layout's own, would be claimed in its
 * place and fail hydration. What a script appended to `<head>` as it ran
 * (the colour scheme's theme-color `<meta>`) stays: the parser had not yet
 * read the closing mark, so it sits between the two.
 */
export const removeMarkedHead = (head: HTMLHeadElement): void => {
  let inside = false;
  let node = head.firstChild;
  while (node !== null) {
    const next = node.nextSibling;
    const marker = node.nodeType === Node.COMMENT_NODE ? node.nodeValue : null;
    if (marker === START) inside = true;
    if (inside && (marker !== null || node instanceof HTMLScriptElement)) {
      node.remove();
    }
    if (marker === END) inside = false;
    node = next;
  }
};
