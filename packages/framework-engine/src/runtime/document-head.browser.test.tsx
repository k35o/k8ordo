import { afterEach, describe, expect, it } from 'vite-plus/test';

import { markedHead, removeMarkedHead } from './document-head';

const head = (): HTMLHeadElement => {
  const element = document.createElement('head');
  document.documentElement.append(element);
  return element;
};

const made: HTMLElement[] = [];

afterEach(() => {
  for (const element of made.splice(0)) element.remove();
});

describe('removeMarkedHead', () => {
  it('takes out what the framework put in <head>, and leaves what the layout wrote', () => {
    const element = head();
    made.push(element);
    element.innerHTML = `<meta charset="utf-8">${markedHead(
      '<script>window.scheme = 1</script>',
    )}<script>window.density = 1</script><title>t</title>`;

    removeMarkedHead(element);

    expect(element.innerHTML).toBe(
      '<meta charset="utf-8"><script>window.density = 1</script><title>t</title>',
    );
  });

  it('leaves what the scripts it put in <head> wrote there while the parser was still between the marks', () => {
    const element = head();
    made.push(element);
    element.innerHTML = markedHead(
      '<script>window.scheme = 1</script><meta name="theme-color" content="#000000">',
    );

    removeMarkedHead(element);

    expect(element.innerHTML).toBe(
      '<meta name="theme-color" content="#000000">',
    );
  });

  it('leaves a <head> the framework put nothing in as it is', () => {
    const element = head();
    made.push(element);
    element.innerHTML = '<title>t</title>';

    removeMarkedHead(element);

    expect(element.innerHTML).toBe('<title>t</title>');
  });

  it('marks nothing when there is nothing to put in <head>', () => {
    expect(markedHead('')).toBe('');
  });
});
