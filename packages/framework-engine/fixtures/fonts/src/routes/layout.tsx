import type { ReactNode } from 'react';

export default function Root({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
      </head>
      <body style={{ fontFamily: "'JetBrains Mono'" }}>{children}</body>
    </html>
  );
}
