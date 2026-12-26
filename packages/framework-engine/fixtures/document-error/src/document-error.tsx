import type { ErrorProps } from '@k8ordo/router';

import './document-error.css';

export default function DocumentError({ error, reset }: ErrorProps) {
  return (
    <html lang="en">
      <head>
        <title>failed</title>
      </head>
      <body>
        <p data-message>{error instanceof Error ? error.message : null}</p>
        <button onClick={reset} type="button">
          load again
        </button>
      </body>
    </html>
  );
}
